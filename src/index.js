import { setUpstreamUA } from './utils/upstream.js'
import { parseMime } from './utils/mime.js'
import { mailDomain } from './api/tempmail/mail.js'   /* harus paling atas: memasang User-Agent browser untuk semua fetch keluar */
import { OpenAPIHono } from '@hono/zod-openapi'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { shield, limitBody, CSP, PRIVATE_RE } from './utils/shield.js'
import { cachedCatalog } from './utils/catalogCache.js'
import { serveStatic, errorPage } from './utils/assets.js'
import { PTERO_WS_RE, pteroWs } from './api/pteroWs.js'
import { sweep as pteroSweep } from './utils/pterodactyl.js'

import { setupRoutes } from './api/index.js'
import { logApiRequest } from './utils/logApiRequest.js'
import { rateLimiter } from './utils/rateLimit.js'
import { billing, paymentWebhook, btzCallback } from './api/billing.js'
import { auth } from './api/auth.js'
import { admin } from './api/admin.js'
import { tools } from './api/tools.js'
import { serveFile } from './api/uploader.js'
import { prettyPrint } from './utils/pretty.js'
import { dynamicHandler, mergeSpec } from './api/dynamic.js'
import { BUILTIN_PATHS, builtinInfo } from './api/index.js'
import { store, currentUser } from './utils/session.js'
import { getOverrides } from './utils/overrides.js'
import { services, uiCfg } from './utils/services.js'

const openCors = cors()
/* Endpoint internal situs (cookie sesi / data akun): tanpa CORS terbuka. */
const INTERNAL_RE = /^\/api\/(catalog|dashboard|site-content|services|ui|pv)\/?$/

const createApp = () => {
    const app = new OpenAPIHono()

    /* File Uploader (KV): dijawab PALING AWAL, sebelum header CSP/shield, supaya PDF & media tampil normal.
     * Dua jalur: host CDN_BASE (mis. cloud.arvo-api.my.id/<kode>.<ext>) dan /f/<kode>.<ext> di domain utama. */
    app.use('*', async (c, next) => {
        let cdnHost = ''; try { cdnHost = c.env.CDN_BASE ? new URL(c.env.CDN_BASE).host : '' } catch {}
        const onCdn = !!cdnHost && new URL(c.req.url).host === cdnHost
        const m = (onCdn ? /^\/([A-Za-z0-9]{4,16}\.[a-z0-9]{1,5})$/ : /^\/f\/([A-Za-z0-9]{4,16}\.[a-z0-9]{1,5})$/).exec(c.req.path)
        if (m && c.req.method === 'GET') return serveFile(c, m[1])
        if (onCdn) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
        await next()
    })

    /* COOP default Hono = same-origin; itu memutus komunikasi popup Google Sign-In. allow-popups tetap aman. */
    app.use('*', secureHeaders({
        crossOriginOpenerPolicy: 'same-origin-allow-popups',
        contentSecurityPolicy: { ...CSP, upgradeInsecureRequests: [] },
        strictTransportSecurity: 'max-age=31536000',
        referrerPolicy: 'strict-origin-when-cross-origin',
        permissionsPolicy: { camera: [], microphone: [], geolocation: [], payment: [] },
    }))
    /* Shield paling awal: flood / scanner / CSRF / body raksasa ditolak sebelum menyentuh DB. */
    app.use('*', shield())
    app.use('/api/*', limitBody())
    /* CORS terbuka hanya untuk API publik. Rute akun/admin/billing/tools memakai cookie sesi, jadi tidak boleh dibaca lintas-origin. */
    app.use('*', (c, next) => (PRIVATE_RE.test(c.req.path) || INTERNAL_RE.test(c.req.path) ? next() : openCors(c, next)))
    /* Respons mesin (JSON API, webhook, health) tidak boleh masuk indeks Google. Halaman web diatur lewat <meta robots> di public/*.html. */
    app.use('*', async (c, next) => {
        const p = c.req.path
        if (p.startsWith('/api/') || p === '/docs' || p === '/health' || p === '/callback' || p === '/webhook') c.header('X-Robots-Tag', 'noindex, nofollow')
        await next()
    })
    app.use('*', logApiRequest)
    app.use('*', rateLimiter())
    app.use('*', prettyPrint)

    app.route('/api/billing', billing)
    app.route('/api/auth', auth)
    app.route('/api/admin', admin)
    app.route('/api/tools', tools)
    /* Status layanan (publik) untuk menyembunyikan menu layanan yang dimatikan admin. */
    /* Skala tampilan (publik): diatur admin di Dashboard Admin > Tampilan. */
    app.get('/api/ui', async (c) => { c.header('Cache-Control', 'no-store'); return c.json({ ok: true, ...(await uiCfg(c)) }) })
    app.get('/api/services', async (c) => { c.header('Cache-Control', 'no-store'); return c.json(await services(c)) })

    /* Halaman /smm, /otp, /am, /pterodactyl: kalau layanannya dinonaktifkan admin, tampil 404. (wrangler.toml: run_worker_first memastikan Worker yang menjawab, bukan aset statis.) */
    for (const [key, base] of [['smm', '/smm'], ['otp', '/otp'], ['am', '/am'], ['netflix', '/netflix'], ['ptero', '/pterodactyl']]) {
        for (const p of [base, base + '/', base + '.html']) {
            app.get(p, async (c) => {
                if (key === 'netflix' || (await services(c))[key]) return c.env.ASSETS.fetch(c.req.raw)
                return errorPage(c, 404, '404 Not Found')
            })
        }
    }

    /* Halaman /callback dan /webhook untuk kebutuhan API (payment gateway & pembaca notifikasi pembayaran).
     *  POST /callback?t=BTZPAY_CALLBACK_TOKEN   : callback BTZPay (sama dengan /api/billing/btzpay/callback)
     *  POST /webhook  + Bearer PAYMENT_WEBHOOK_SECRET {amount} : konfirmasi pembayaran (sama dengan /api/billing/webhook)
     *  GET/HEAD: balasan 200 berisi info singkat, supaya validasi URL dari penyedia pembayaran lolos. */
    const hook = (name, method, handler) => app.all(name, (c) => {
        const m = c.req.method
        if (m === 'POST') return handler(c)
        if (m === 'GET' || m === 'HEAD') { c.header('Cache-Control', 'no-store'); return c.json({ status: 200, endpoint: name, accepts: method, message: `Endpoint ${name} aktif.` }) }
        c.header('Allow', 'GET, HEAD, POST')
        return c.json({ error: 'Method Not Allowed', message: `Gunakan ${method} untuk ${name}.`, status: 405 }, 405)
    })
    hook('/callback', 'POST', btzCallback)
    hook('/webhook', 'POST', paymentWebhook)

    setupRoutes(app)

    /* Katalog untuk Playground: hanya info yang perlu untuk memanggil endpoint (path, method, input, akses). Tidak ada skema respons,
     * kode, atau URL upstream. Endpoint di atas tier si peminta (free/premium/vip) tidak ditampilkan sama sekali. Tidak mengurangi limit.
     * Dokumen per tingkat akses (free/premium/vip) di-cache singkat per isolate (utils/catalogCache.js); owner/admin selalu segar. */
    const RANK = { free: 0, premium: 1, vip: 2, owner: 3 }
    /* Tiap sumber dipisah: kalau database/override bermasalah, endpoint bawaan TETAP tampil (tidak pernah kosong gara-gara satu error). */
    const buildCatalog = async (c, rank, warn) => {
        let ov = {}
        try { ov = (await getOverrides(c)) || {} } catch (e) { warn.push('override: ' + (e.message || e)) }
        const list = builtinInfo().map((e) => {
            const o = ov[e.path]
            return o ? { ...e, name: o.name || e.name, description: o.description ?? e.description, access: o.access || e.access, status: o.status || e.status } : e
        })
        try { const r = await store(c).listEndpoints(); if (r && r.ok !== false) list.push(...(r.endpoints || [])) } catch (e) { warn.push('endpoint: ' + (e.message || e)) }
        const doc = { paths: {} }
        for (const e of list) {
            if ((RANK[e.access] ?? 9) > rank) continue
            try { mergeSpec(doc, [e], rank === 3) } catch (e2) { warn.push(`${e.path}: ${e2.message || e2}`) }
        }
        return doc
    }
    app.get('/api/catalog', async (c) => {
        /* 1. Siapa yang meminta? (murah: tanpa cookie/key = free, tanpa menyentuh database) */
        const warn = []
        let rank = c.get('isOwner') ? 3 : 0
        const ak = c.req.header('x-access-key') || c.req.query('accesskey') || c.req.header('x-api-key')
        if (!rank && ak) { try { if ((await store(c).verifyAccess(ak)).ok !== false) rank = 3 } catch {} }
        if (!rank) {
            try {
                const u = await currentUser(c)
                if (u) rank = (await store(c).adminLevel(u.id)) ? 3 : RANK[u.role === 'member' ? 'free' : u.role] ?? 0
            } catch (e) { warn.push('sesi: ' + (e.message || e)) }
        }
        c.header('Cache-Control', 'no-store')
        /* 2. Owner/admin: selalu disusun segar (+ peringatan). */
        if (rank === 3) {
            const doc = await buildCatalog(c, rank, warn)
            if (warn.length) console.error('[catalog]', warn.join(' | '))
            return c.json(warn.length ? { ...doc, warnings: warn } : doc)
        }
        if (warn.length) console.error('[catalog]', warn.join(' | '))
        /* 3. Pengguna biasa: pakai dokumen cache untuk tingkatnya. */
        return c.json(await cachedCatalog(c, rank, (w) => buildCatalog(c, rank, w)))
    })

    /* Cek API key / Access key (publik, tidak mengurangi limit). Body: { type: 'apikey' | 'accesskey', key } */
    app.post('/api/checkkey', async (c) => {
        const b = await c.req.json().catch(() => ({}))
        const r = await store(c).checkKey(b.type === 'accesskey' ? 'accesskey' : 'apikey', b.key, c.get('ip'), Date.now())
        c.header('Cache-Control', 'no-store')
        return c.json(r.ok === false ? { status: r.status, error: r.error, message: r.message } : { status: r.status, result: r.result }, r.ok === false ? r.status : 200)
    })

    /* Penghitung kunjungan halaman (beacon dari browser, sekali per sesi tab). */
    app.post('/api/pv', async (c) => { await store(c).pageHit().catch(() => {}); return c.body(null, 204) })

    /* Statistik publik untuk halaman Dashboard. Hanya angka agregat; tidak mengurangi limit. */
    app.get('/api/dashboard', async (c) => {
        const now = Date.now()
        let ov = {}
        try { ov = (await getOverrides(c)) || {} } catch {}
        const list = builtinInfo().map((e) => { const o = ov[e.path]; return o ? { ...e, access: o.access || e.access, status: o.status || e.status } : e })
        try { const r = await store(c).listEndpoints(); if (r && r.ok !== false) list.push(...(r.endpoints || [])) } catch {}
        const s = await store(c).publicStats(now)
        /* uptime = waktu sejak versi Worker terakhir di-deploy; kalau metadata tidak ada, sejak Durable Object terakhir hidup */
        const deployed = Date.parse(c.env.CF_VERSION_METADATA?.timestamp || '')
        const since = Number.isFinite(deployed) ? deployed : s.boot_at
        c.header('Cache-Control', 'public, max-age=20')
        return c.json({
            requests: s.requests, users: s.users, page_views: s.page_views, blocked: s.blocked,
            endpoints: list.length,   /* semua endpoint dihitung: owner, offline, dan online */
            uptime_ms: Math.max(0, now - since), days: s.days,
        })
    })

    /* Konten Dashboard yang dikelola admin: Contributor, Syarat & Ketentuan, Thanks To. */
    app.get('/api/site-content', async (c) => {
        c.header('Cache-Control', 'no-store')
        return c.json({ ok: true, ...(await store(c).siteContent()) })
    })

    /* Endpoint buatan admin (harus paling akhir supaya tidak menimpa route bawaan). */
    app.all('/api/*', dynamicHandler(BUILTIN_PATHS))

    app.get('/health', (c) => c.json({ status: 'ok', runtime: 'cloudflare-workers' }))

    app.notFound(async (c) => {
        if (c.req.path.startsWith('/api/') || c.req.path === '/docs') {
            return c.json({
                error: 'Not Found',
                message: 'The requested API endpoint does not exist.',
                path: c.req.path,
                status: 404,
            }, 404)
        }

        /* Path TIDAK ditulis ulang ('/' tetap '/'): lihat utils/assets.js (menulis ulang ke /index.html menyebabkan loop redirect). */
        return (await serveStatic(c)) || errorPage(c, 404, '404 Not Found')
    })

    app.onError(async (err, c) => {
        console.error('[Worker Error]', err)
        if (c.req.path.startsWith('/api/')) {
            return c.json({
                error: 'Internal Server Error',
                message: 'An unexpected error occurred.',
                /* penyebab asli hanya terlihat oleh owner (IP di OWNER_IPS) */
                ...(c.get('isOwner') ? { detail: String(err?.stack || err?.message || err).slice(0, 600) } : {}),
                status: 500,
            }, 500)
        }

        return errorPage(c, 500, 'Internal Server Error')
    })

    return app
}

const app = createApp()

export default {
    fetch(request, env, ctx) {
        setUpstreamUA(env.UPSTREAM_UA)
        /* Konsol live Pterodactyl (WebSocket) dijawab sebelum Hono: respons 101 tidak boleh dibungkus middleware. Auth & kepemilikan dicek di dalamnya. */
        if (request.headers.get('upgrade') === 'websocket' && PTERO_WS_RE.test(new URL(request.url).pathname)) return pteroWs(request, env)
        return app.fetch(request, env, ctx)
    },
    /* Temp Mail: Email Routing (catch-all > Worker ini) memanggil handler ini untuk setiap email masuk ke @MAIL_DOMAIN. Hanya menerima; tidak mengirim. */
    async email(message, env, ctx) {
        const MAX = 1024 * 1024   /* email > 1 MB ditolak (lampiran besar tidak disimpan) */
        const dom = mailDomain(env), to = String(message.to || '').toLowerCase().replace(/\+[^@]*@/, '@')
        console.log('[mail] masuk', to, 'dari', message.from, 'MAIL_DOMAIN', dom)
        if (!to.endsWith('@' + dom)) { console.log('[mail] ditolak: domain tidak cocok dengan MAIL_DOMAIN'); message.setReject('550 5.1.1 Address not found'); return }
        const s = env.STORE.get(env.STORE.idFromName('main'))
        const acc = await s.mailAccountByAddress(to)
        if (!acc) { console.log('[mail] ditolak: alamat belum dibuat', to); message.setReject('550 5.1.1 Address not found'); return }
        if (message.rawSize > MAX) { message.setReject('552 5.3.4 Message too large'); return }
        const raw = await new Response(message.raw).arrayBuffer()
        let p; try { p = parseMime(raw) } catch { p = { from: '', subject: '', text: '', html: '', attachments: [], snippet: '' } }
        const cut = (v, n) => (v && v.length > n ? v.slice(0, n) : v || '')
        await s.mailAdd(acc.id, { fromAddr: String(message.from || '').toLowerCase().slice(0, 200), fromHdr: cut(p.from, 300), subject: cut(p.subject, 300) || '(tanpa subjek)', snippet: p.snippet,
            text: cut(p.text, 200000), html: cut(p.html, 400000), attachments: p.attachments.slice(0, 20), size: raw.byteLength }, parseInt(env.MAIL_KEEP, 10) || 50)
    },
    /* Cron (wrangler.toml > triggers): suspend server yang habis masa aktif, hapus setelah masa tenggang, ulangi pembuatan yang gagal. */
    async scheduled(event, env, ctx) {
        ctx.waitUntil(env.STORE.get(env.STORE.idFromName('main')).purgeUploads(Date.now()).catch((e) => console.error('[uploads] purge gagal', e)))   /* bersihkan metadata upload yang sudah kedaluwarsa (file di KV terhapus otomatis) */
        ctx.waitUntil(env.STORE.get(env.STORE.idFromName('main')).mailPurge(Date.now() - (parseInt(env.MAIL_TTL_HOURS, 10) || 72) * 3600000).catch((e) => console.error('[mail] purge gagal', e)))   /* hapus pesan temp mail yang kedaluwarsa */
        ctx.waitUntil(pteroSweep(env).then((r) => console.log('[ptero] sweep', JSON.stringify(r))).catch((e) => console.error('[ptero] sweep gagal', e)))
    },
}

export { RateLimitDO } from './utils/rateLimit.js'
export { StoreDO } from './utils/store.js'
