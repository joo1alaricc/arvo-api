import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from './upstream.js'
import { store } from './session.js'
import { saveFile, limitsOf, mimeExt } from '../api/uploader.js'

/* Pabrik endpoint "Uploader" yang meneruskan file ke host pihak ketiga lewat Dinz API (api.dinz.biz.id/upload/<host>).
 * Alur: file dari pengguna (multipart "file" / body mentah) -> disimpan SEMENTARA di CDN Arvo (kedaluwarsa 1 menit, dipakai
 * hanya supaya Dinz API punya URL untuk diambil) -> Dinz API mengunggah ke host tujuan -> link host tujuan dikembalikan,
 * salinan sementara dihapus. Format respons sama untuk semua host. Dipakai: aceimg, aisense, nekohime, picsurf, quax, top4top, videy. */
const AUTHOR = 'Arvo - Endpoint'
const TEMP_TTL = 60   /* detik; batas minimal KV */

export const createUploadProxy = ({ slug, label, upstream }) => {
    const FormSchema = z.object({
        file: z.any().openapi({ type: 'string', format: 'binary', description: 'File yang diunggah (maks 25 MB).' }),
    })

    const route = createRoute({
        method: 'post',
        path: `/api/uploader/${slug}`,
        summary: `CDN ${label}`,
        tags: ['uploader'],
        description: `Unggah file (gambar, video, audio, PDF, dokumen, zip, teks, maks 25 MB) ke ${label} via Dinz API. Kirim multipart/form-data (field "file") atau body mentah (?name=foto.jpg). File disimpan sementara (1 menit) di CDN Arvo lalu diteruskan ke ${label}.`,
        'x-status': 'ONLINE',
        'x-premium': false,
        'x-access': 'free',
        'x-form': [
            { name: 'file', type: 'file', required: true, description: 'File yang diunggah (maks 25 MB).' },
        ],
        request: {
            body: {
                required: false,
                content: {
                    'multipart/form-data': { schema: FormSchema },
                    'application/octet-stream': {
                        schema: z.any().openapi({ type: 'string', format: 'binary', description: 'Body mentah file (sertakan ?name=foto.jpg).' }),
                    },
                },
            },
        },
        responses: {
            200: {
                content: {
                    'application/json': {
                        schema: z.object({
                            status: z.boolean(),
                            author: z.string(),
                            result: z.object({ url: z.string().url(), filename: z.string(), size: z.number(), creator: z.string() }),
                            timestamp: z.string(),
                            response_time: z.string(),
                        }),
                    },
                },
                description: `File berhasil diunggah ke ${label}.`,
            },
            400: { description: 'Input tidak valid.' },
            413: { description: 'File terlalu besar.' },
            415: { description: 'Tipe file tidak didukung.' },
            502: { description: `Gagal mengunggah ke ${label}.` },
        },
    })

    const handler = async (c) => {
        const start = Date.now()
        const fail = (status, message, extra = {}) => c.json({ status: false, author: AUTHOR, message, ...extra }, status)
        const { max } = limitsOf(c)
        const q = c.req.query()
        const ct = (c.req.header('content-type') || '').toLowerCase()
        const apiKey = c.env?.DINZ_API || (typeof process !== 'undefined' ? process.env?.DINZ_API : '')

        if (!apiKey) return fail(500, 'Server belum dikonfigurasi (DINZ_API kosong).')

        // 1) Baca file dari body (multipart / raw), format sama dengan CDN Arvo
        let name = q.name, buf = null, mimeHint = ''
        try {
            if (ct.includes('multipart/form-data')) {
                if (parseInt(c.req.header('content-length') || '0', 10) > max + 65536) return fail(413, `File terlalu besar (maks ${max / 1048576} MB).`)
                const f = await c.req.formData()
                const file = f.get('file')
                if (!file || typeof file === 'string') return fail(400, 'Field "file" wajib berisi file.')
                name = String(f.get('name') || file.name || name || '')
                buf = await file.arrayBuffer()
                mimeHint = file.type
            } else if (ct.includes('application/json')) {
                return fail(400, 'Endpoint ini hanya menerima upload file (multipart "file" atau body mentah).')
            } else {
                if (parseInt(c.req.header('content-length') || '0', 10) > max) return fail(413, `File terlalu besar (maks ${max / 1048576} MB).`)
                buf = await c.req.arrayBuffer()
                if (!buf || buf.byteLength === 0) return fail(400, 'Body kosong. Kirim file multipart atau body mentah dengan ?name=foto.jpg.')
            }
        } catch {
            return fail(400, 'Body permintaan tidak bisa dibaca.')
        }
        if (!buf || buf.byteLength === 0) return fail(400, 'File kosong.')

        // 2) Nama + ekstensi
        if (!/\.[A-Za-z0-9]{1,5}$/.test(String(name || ''))) {
            const e = mimeExt(mimeHint || ct)
            if (e) name = String(name || 'file').replace(/\.+$/, '') + '.' + e
        }
        if (!name) return fail(400, 'Nama file wajib diisi (parameter name) supaya ekstensinya diketahui.')

        // 3) Simpan sementara ke CDN Arvo (1 menit) untuk dapat URL publik
        const key = (c.req.header('x-api-key') || c.req.query('apikey') || '').trim()
        const uid = key ? await store(c).uidByKey(key).catch(() => 0) : 0
        const saved = await saveFile(c, uid, name, buf, TEMP_TTL)
        if (!saved.ok) return fail(saved.status, saved.message)

        /* hapus salinan sementara begitu selesai (tidak menunggu 1 menit) supaya kuota user tidak terpakai */
        const cleanup = () => {
            const job = (async () => {
                try { await c.env.UPLOADS.delete(saved.data.key) } catch {}
                try { await store(c).delUpload(saved.data.id) } catch {}
            })()
            try { c.executionCtx.waitUntil(job) } catch {}
        }

        // 4) Kirim URL sementara ke Dinz API
        try {
            const r = await upstreamFetch(`${upstream}?url=${encodeURIComponent(saved.data.url)}&apikey=${encodeURIComponent(apiKey)}`, {
                method: 'GET',
                headers: { accept: 'application/json' },
                signal: AbortSignal.timeout(45000),
            })
            const raw = await r.text()
            let data
            try { data = JSON.parse(raw) } catch {
                console.error(`[ARVO ${slug.toUpperCase()}] INVALID JSON:`, { status: r.status, body: raw.slice(0, 1500) })
                return fail(502, 'Respons upstream bukan JSON valid.', { upstream_status: r.status })
            }
            if (!r.ok || !data?.status || !data?.data?.url) {
                console.error(`[ARVO ${slug.toUpperCase()}] UPSTREAM ERROR:`, { status: r.status, body: data })
                return fail(502, `Gagal mengunggah ke ${label}.`, { upstream_status: r.status, upstream_message: data?.message })
            }
            const d = data.data
            return c.json({
                status: true,
                author: AUTHOR,
                result: { url: d.url, filename: d.filename ?? name, size: Number(d.size) || buf.byteLength, creator: data.creator ?? 'Dinz Store' },
                timestamp: new Date().toISOString(),
                response_time: `${Date.now() - start}ms`,
            }, 200)
        } catch (error) {
            console.error(`[ARVO ${slug.toUpperCase()}]`, error)
            return fail(502, error?.name === 'TimeoutError' ? `${label} timeout.` : 'Terjadi kesalahan saat memproses permintaan.')
        } finally {
            cleanup()
        }
    }

    return { route, handler }
}
