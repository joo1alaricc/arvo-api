import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from './upstream.js'
import { store } from './session.js'
import { saveFile, limitsOf, mimeExt } from '../api/uploader.js'

/* Pabrik endpoint "alat gambar" (upscale, dewatermark, filter AI, dll).
 * Pengguna mengirim FILE (multipart "file" atau body mentah ?name=foto.jpg), bukan URL. Alurnya:
 * file disimpan sementara di CDN Arvo (kedaluwarsa 1 menit) -> link sementara itu dikirim ke API pihak ketiga ->
 * hasilnya dikirim balik (output 'image': langsung berupa gambar; output 'url': JSON berisi link) -> salinan sementara dihapus. */
const AUTHOR = 'Arvo - Endpoint'
const TEMP_TTL = 60   /* detik; batas minimal KV */
const IMG_EXT = /\.(jpe?g|png|webp|bmp|gif)$/i

/* cari link http(s) pertama di dalam JSON upstream (data.url, result.url, url, dst.) */
const findLink = (v, depth = 0) => {
    if (typeof v === 'string') return /^https?:\/\//i.test(v) ? v : null
    if (!v || typeof v !== 'object' || depth > 4) return null
    for (const k of ['url', 'image', 'output', 'link', 'result', 'data']) { const r = findLink(v[k], depth + 1); if (r) return r }
    for (const x of Object.values(v)) { const r = findLink(x, depth + 1); if (r) return r }
    return null
}

/* opts:
 *  category, slug, name, description
 *  upstream(link, { scale, key }) -> URL upstream (GET)
 *  output: 'image' (default) | 'url'
 *  dinz: true bila butuh secret DINZ_API (diteruskan sebagai key)
 *  scale: ['2','4','6'] bila endpoint punya parameter skala (default = elemen pertama) */
export const createImageTool = ({ category, slug, name, description, upstream, output = 'image', dinz = false, scale = null, timeout = 90000 }) => {
    const TAG = `[ARVO ${category}/${slug}]`.toUpperCase()
    const FormSchema = z.object({
        file: z.any().openapi({ type: 'string', format: 'binary', description: 'Gambar yang diproses (jpg, png, webp; maks 25 MB).' }),
    })

    const form = [{ name: 'file', type: 'file', required: true, description: 'Gambar yang diproses (jpg, png, webp; maks 25 MB).' }]
    if (scale) form.push({ name: 'scale', required: false, example: scale[0], description: `Skala pembesaran: ${scale.join(', ')}. Kosong = ${scale[0]}. Bisa lewat form atau query.` })

    const route = createRoute({
        method: 'post',
        path: `/api/${category}/${slug}`,
        summary: name,
        tags: [category],
        description: `${description} Kirim gambar sebagai multipart/form-data (field "file") atau body mentah (?name=foto.jpg), tidak perlu URL.${output === 'image' ? ' Hasilnya langsung berupa gambar.' : ''}`,
        'x-status': 'ONLINE',
        'x-premium': false,
        'x-access': 'free',
        'x-form': form,
        request: {
            body: {
                required: false,
                content: {
                    'multipart/form-data': { schema: FormSchema },
                    'application/octet-stream': {
                        schema: z.any().openapi({ type: 'string', format: 'binary', description: 'Body mentah gambar (sertakan ?name=foto.jpg).' }),
                    },
                },
            },
        },
        responses: {
            200: output === 'image'
                ? { content: { 'image/*': { schema: z.any() } }, description: 'Gambar hasil proses.' }
                : { content: { 'application/json': { schema: z.object({ status: z.boolean(), author: z.string(), result: z.object({ url: z.string().url() }), timestamp: z.string(), response_time: z.string() }) } }, description: 'Berhasil. Link hasil bersifat sementara.' },
            400: { description: 'Input tidak valid.' },
            413: { description: 'File terlalu besar.' },
            415: { description: 'Hanya file gambar yang didukung.' },
            502: { description: 'Gagal memproses gambar.' },
        },
    })

    const handler = async (c) => {
        const start = Date.now()
        const fail = (status, message, extra = {}) => c.json({ status: false, author: AUTHOR, message, ...extra }, status)
        const { max } = limitsOf(c)
        const q = c.req.query()
        const ct = (c.req.header('content-type') || '').toLowerCase()
        const key = dinz ? (c.env?.DINZ_API || (typeof process !== 'undefined' ? process.env?.DINZ_API : '')) : ''
        if (dinz && !key) return fail(500, 'Server belum dikonfigurasi (DINZ_API kosong).')

        // 1) Baca file dari body (multipart / raw)
        let fname = q.name, buf = null, mimeHint = '', sc = q.scale
        try {
            if (ct.includes('multipart/form-data')) {
                if (parseInt(c.req.header('content-length') || '0', 10) > max + 65536) return fail(413, `File terlalu besar (maks ${max / 1048576} MB).`)
                const f = await c.req.formData()
                const file = f.get('file')
                if (!file || typeof file === 'string') return fail(400, 'Field "file" wajib berisi gambar.')
                fname = String(f.get('name') || file.name || fname || '')
                sc = f.get('scale') || sc
                buf = await file.arrayBuffer()
                mimeHint = file.type
            } else if (ct.includes('application/json')) {
                return fail(400, 'Endpoint ini hanya menerima upload gambar (multipart "file" atau body mentah).')
            } else {
                if (parseInt(c.req.header('content-length') || '0', 10) > max) return fail(413, `File terlalu besar (maks ${max / 1048576} MB).`)
                buf = await c.req.arrayBuffer()
            }
        } catch {
            return fail(400, 'Body permintaan tidak bisa dibaca.')
        }
        if (!buf || buf.byteLength === 0) return fail(400, 'File kosong. Kirim gambar multipart (field "file") atau body mentah dengan ?name=foto.jpg.')

        // 2) Skala (opsional)
        let scaleVal = ''
        if (scale) {
            scaleVal = String(sc || scale[0]).trim()
            if (!scale.includes(scaleVal)) return fail(400, `Parameter "scale" harus salah satu dari: ${scale.join(', ')}.`)
        }

        // 3) Nama + ekstensi, wajib gambar
        if (!/\.[A-Za-z0-9]{1,5}$/.test(String(fname || ''))) {
            const e = mimeExt(mimeHint || ct)
            if (e) fname = String(fname || 'file').replace(/\.+$/, '') + '.' + e
        }
        if (!fname) return fail(400, 'Nama file wajib diisi (parameter name) supaya ekstensinya diketahui.')
        if (!IMG_EXT.test(fname)) return fail(415, 'Hanya file gambar (jpg, png, webp) yang didukung.')

        // 4) Simpan sementara ke CDN Arvo (1 menit) untuk dapat link publik
        const apiKey = (c.req.header('x-api-key') || c.req.query('apikey') || '').trim()
        const uid = apiKey ? await store(c).uidByKey(apiKey).catch(() => 0) : 0
        const saved = await saveFile(c, uid, fname, buf, TEMP_TTL)
        if (!saved.ok) return fail(saved.status, saved.message)

        const cleanup = () => {
            const job = (async () => {
                try { await c.env.UPLOADS.delete(saved.data.key) } catch {}
                try { await store(c).delUpload(saved.data.id) } catch {}
            })()
            try { c.executionCtx.waitUntil(job) } catch {}
        }

        const sendImage = async (res) => {
            let type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
            if (type === 'application/octet-stream' || type === 'binary/octet-stream') type = 'image/jpeg'
            if (!type.startsWith('image/')) return null
            const data = await res.arrayBuffer()
            if (!data.byteLength) return null
            return c.body(data, 200, {
                'Content-Type': type,
                'Content-Length': String(data.byteLength),
                'Cache-Control': 'public, max-age=3600',
                'X-Response-Time': `${Date.now() - start}ms`,
                'X-Author': AUTHOR,
            })
        }

        // 5) Kirim link sementara ke API pihak ketiga
        try {
            const response = await upstreamFetch(upstream(encodeURIComponent(saved.data.url), { scale: scaleVal, key: encodeURIComponent(key) }), {
                method: 'GET',
                signal: AbortSignal.timeout(timeout),
            })
            const type = response.headers.get('content-type') || ''

            // upstream langsung mengirim gambar
            if (response.ok && output === 'image' && /^(image\/|application\/octet-stream)/i.test(type)) {
                const r = await sendImage(response)
                if (r) return r
                return fail(502, 'Gambar hasil dari upstream kosong.')
            }

            const raw = await response.text()
            let data
            try { data = JSON.parse(raw) } catch {
                console.error(TAG, 'NON-JSON RESPONSE:', { status: response.status, type, body: raw.slice(0, 1500) })
                return fail(502, 'Respons upstream tidak dikenali.', { upstream_status: response.status })
            }
            const link = findLink(data)
            if (!response.ok || data?.status === false || !link) {
                console.error(TAG, 'UPSTREAM ERROR:', { status: response.status, body: data })
                return fail(502, 'Gagal memproses gambar.', { upstream_status: response.status, upstream_message: data?.message })
            }

            if (output === 'url') {
                return c.json({
                    status: true,
                    author: AUTHOR,
                    result: { url: link },
                    timestamp: new Date().toISOString(),
                    response_time: `${Date.now() - start}ms`,
                }, 200)
            }

            // upstream mengirim JSON berisi link gambar: ambil gambarnya lalu kirim sebagai gambar
            const img = await upstreamFetch(link, { signal: AbortSignal.timeout(60000) })
            if (img.ok) { const r = await sendImage(img); if (r) return r }
            return fail(502, 'Gagal mengambil gambar hasil proses.', { upstream_status: img.status })
        } catch (error) {
            console.error(TAG, error)
            return fail(502, error?.name === 'TimeoutError' ? 'Proses timeout.' : 'Terjadi kesalahan saat memproses permintaan.')
        } finally {
            cleanup()
        }
    }

    return { route, handler }
}
