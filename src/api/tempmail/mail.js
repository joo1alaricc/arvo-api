import { Hono } from 'hono'
import { store } from '../../utils/session.js'

/* Tools › Temp Mail: alamat email sungguhan @<MAIL_DOMAIN> yang MENERIMA email dari luar (Cloudflare Email Routing > catch-all > Worker).
 * Bukan endpoint API publik: dipakai halaman /tempmail lewat sesi login (dipasang di tools.js pada /api/tools/tempmail).
 * Pesan masuk diproses handler email() di src/index.js dan disimpan di StoreDO. Tidak ada fitur kirim email. */
export const tempmail = new Hono()

const RESERVED = new Set(['admin', 'administrator', 'root', 'postmaster', 'abuse', 'hostmaster', 'webmaster', 'support', 'noreply', 'no-reply', 'security', 'info', 'mail', 'arvo', 'staff', 'billing'])
const NAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,28})[a-z0-9]$/
export const mailDomain = (env) => String(env.MAIL_DOMAIN || 'cloud.arvo-api.my.id').toLowerCase()
const maxFor = (env, tier) => Math.max(1, parseInt(tier === 'vip' ? env.MAIL_MAX_VIP : tier === 'premium' ? env.MAIL_MAX_PREMIUM : env.MAIL_MAX_FREE, 10) || (tier === 'vip' ? 30 : tier === 'premium' ? 10 : 3))
const rnd = (n) => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(n))].map((x) => a[x % a.length]).join('') }
const out = (c, status, error, message) => c.json({ ok: false, error, message, status }, status)
const iso = (t) => new Date(t).toISOString()

/* Alamat harus milik user yang sedang login. */
const owned = async (c, address) => {
    const a = String(address || '').trim().toLowerCase()
    if (!a) return { err: out(c, 400, 'bad_request', 'Alamat email wajib diisi.') }
    const row = await store(c).mailOwned(c.get('user').id, a)
    return row ? { row } : { err: out(c, 404, 'not_found', 'Alamat email tidak ditemukan di akunmu.') }
}

/* Daftar alamat + batas pembuatan */
tempmail.get('/accounts', async (c) => {
    const s = store(c), uid = c.get('user').id
    const rows = await s.mailAccounts(uid), tier = await s.mailTier(uid)
    return c.json({ ok: true, domain: mailDomain(c.env), limit: maxFor(c.env, tier), used: rows.length,
        ttl_hours: parseInt(c.env.MAIL_TTL_HOURS, 10) || 72,
        accounts: rows.map((r) => ({ id: r.id, address: r.address, messages: r.messages, unread: r.unread, created_at: iso(r.created_at) })) })
})

/* Buat alamat. name kosong = acak. */
tempmail.post('/create', async (c) => {
    const b = await c.req.json().catch(() => ({}))
    const local = String(b.name || '').trim().toLowerCase() || rnd(10)
    if (!NAME_RE.test(local) || /[._-]{2}/.test(local)) return out(c, 400, 'bad_name', 'Nama harus 3-30 karakter: huruf kecil, angka, titik, strip, atau underscore (tidak boleh di awal/akhir atau berurutan).')
    if (RESERVED.has(local)) return out(c, 400, 'reserved', 'Nama itu dicadangkan, pilih nama lain.')
    const s = store(c), uid = c.get('user').id
    const max = maxFor(c.env, await s.mailTier(uid))
    const r = await s.mailCreate(uid, `${local}@${mailDomain(c.env)}`, max)
    if (!r.ok) return out(c, r.status, 'create_failed', r.message)
    return c.json({ ok: true, id: r.id, address: r.address, created_at: iso(r.created_at), limit: max })
})

/* Pesan masuk (terbaru dulu) */
tempmail.get('/inbox', async (c) => {
    const o = await owned(c, c.req.query('address')); if (o.err) return o.err
    const limit = Math.min(50, Math.max(1, parseInt(c.req.query('limit'), 10) || 20)), offset = Math.max(0, parseInt(c.req.query('offset'), 10) || 0)
    const msgs = await store(c).mailInbox(o.row.id, limit, offset)
    return c.json({ ok: true, address: o.row.address, count: msgs.length, messages: msgs.map((m) => ({ ...m, received_at: iso(m.received_at) })) })
})

/* Baca satu pesan (otomatis ditandai terbaca). HTML berasal dari pengirim: ditampilkan di iframe sandbox oleh halaman. */
tempmail.get('/read', async (c) => {
    const o = await owned(c, c.req.query('address')); if (o.err) return o.err
    const m = await store(c).mailRead(o.row.id, parseInt(c.req.query('id'), 10) || 0)
    if (!m) return out(c, 404, 'not_found', 'Pesan tidak ditemukan.')
    return c.json({ ok: true, address: o.row.address, ...m, received_at: iso(m.received_at) })
})

/* Hapus pesan / alamat */
tempmail.delete('/message', async (c) => {
    const o = await owned(c, c.req.query('address')); if (o.err) return o.err
    const ok = await store(c).mailDelMessage(o.row.id, parseInt(c.req.query('id'), 10) || 0)
    return ok ? c.json({ ok: true }) : out(c, 404, 'not_found', 'Pesan tidak ditemukan.')
})
tempmail.delete('/account', async (c) => {
    const o = await owned(c, c.req.query('address')); if (o.err) return o.err
    await store(c).mailDelAccount(o.row.id)
    return c.json({ ok: true, address: o.row.address })
})
