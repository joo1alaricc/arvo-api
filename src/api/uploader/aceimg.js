// @arvo-endpoint {"category":"uploader","slug":"aceimg","name":"CDN AceImg","mode":"full"}
import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from '../../utils/upstream.js'
import { saveFile, ttlOf, limitsOf, mimeExt } from '../uploader.js'

const AUTHOR = 'Arvo - Endpoint'
const UPSTREAM = 'https://api.dinz.biz.id/upload/aceimg'
const DEFAULT_TTL = 30 * 86400   /* 30 hari default, expired=0 = permanen */

const UploadBodySchema = z.object({
    name: z.string().optional().openapi({ example: 'foto.jpg', description: 'Nama file (menentukan ekstensi).' }),
    expired: z.union([z.string(), z.number()]).optional().openapi({ example: '3600', description: 'Masa berlaku file sementara: detik atau 30m, 12h, 7d, 2w, 1y. 0 = permanen. Default 30d.' }),
})

const FormSchema = z.object({
    file: z.any().openapi({ type: 'string', format: 'binary', description: 'File yang diunggah (maks 25 MB).' }),
    expired: z.union([z.string(), z.number()]).optional().openapi({ example: '3600', description: 'Masa berlaku file sementara.' }),
})

export const uploaderAceimgRoute = createRoute({
    method: 'post',
    path: '/api/uploader/aceimg',
    summary: "CDN AceImg",
    tags: ['uploader'],
    description: 'Unggah file (gambar, video, audio, PDF, dokumen, zip, teks, maks 25 MB) ke AceImg via Dinz API. Kirim multipart/form-data (field "file") atau body mentah (?name=foto.jpg). File disimpan sementara di storage Arvo lalu diteruskan ke AceImg.',
    'x-status': 'ONLINE',
    'x-premium': false,
    'x-access': 'free',
    'x-form': [
        { name: 'file', type: 'file', required: true, description: 'File yang diunggah (maks 25 MB).' },
        { name: 'expired', required: false, example: '7d', description: 'Masa berlaku file sementara: detik atau 30m, 12h, 7d, 2w, 1y. 0 = permanen. Kosong = 30 hari.' },
    ],
    request: {
        body: {
            required: false,
            content: {
                'multipart/form-data': { schema: FormSchema },
                'application/octet-stream': {
                    schema: z.any().openapi({
                        type: 'string',
                        format: 'binary',
                        description: 'Body mentah file (sertakan ?name=foto.jpg).',
                    }),
                },
                'application/json': { schema: UploadBodySchema },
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
                        result: z.object({
                            url: z.string().url(),
                            filename: z.string(),
                            size: z.number(),
                            creator: z.string(),
                        }),
                        timestamp: z.string(),
                        response_time: z.string(),
                    }),
                },
            },
            description: 'File berhasil diunggah ke AceImg.',
        },
        400: { description: 'Input tidak valid.' },
        413: { description: 'File terlalu besar.' },
        415: { description: 'Tipe file tidak didukung.' },
        502: { description: 'Gagal mengunggah ke AceImg.' },
    },
})

const fail = (c, status, message, extra = {}) => c.json({
    status: false,
    author: AUTHOR,
    message,
    ...extra,
}, status)

export const uploaderAceimgHandler = async (c) => {
    const start = Date.now()
    const { max } = limitsOf(c)
    const q = c.req.query()
    const ct = (c.req.header('content-type') || '').toLowerCase()
    const apiKey = process.env.DINZ_API

    if (!apiKey) return fail(c, 500, 'Server belum dikonfigurasi (DINZ_API kosong).')

    // 1) Baca file dari body (multipart / raw), format persis CDN Arvo
    let name = q.name, ttlRaw = q.expired ?? q.ttl, buf = null, mimeHint = ''

    try {
        if (ct.includes('multipart/form-data')) {
            if (parseInt(c.req.header('content-length') || '0', 10) > max + 65536) {
                return fail(c, 413, `File terlalu besar (maks ${max / 1048576} MB).`)
            }
            const f = await c.req.formData()
            const file = f.get('file')
            if (!file || typeof file === 'string') return fail(c, 400, 'Field "file" wajib berisi file.')
            name = String(f.get('name') || file.name || name || '')
            ttlRaw = f.get('ttl') ?? f.get('expired') ?? ttlRaw
            buf = await file.arrayBuffer()
            mimeHint = file.type
        } else if (ct.includes('application/json')) {
            const b = await c.req.json().catch(() => ({}))
            name = b.name ?? name
            ttlRaw = b.expired ?? b.ttl ?? ttlRaw
            // JSON tanpa file = tidak valid untuk endpoint ini
            return fail(c, 400, 'Endpoint ini hanya menerima upload file (multipart "file" atau body mentah).')
        } else {
            // body mentah
            if (parseInt(c.req.header('content-length') || '0', 10) > max) {
                return fail(c, 413, `File terlalu besar (maks ${max / 1048576} MB).`)
            }
            buf = await c.req.arrayBuffer()
            if (!buf || buf.byteLength === 0) {
                return fail(c, 400, 'Body kosong. Kirim file multipart atau body mentah dengan ?name=foto.jpg.')
            }
        }
    } catch {
        return fail(c, 400, 'Body permintaan tidak bisa dibaca.')
    }

    if (!buf || buf.byteLength === 0) return fail(c, 400, 'File kosong.')

    // 2) Tentukan nama + ekstensi (logika sama persis CDN Arvo)
    if (!/\.[A-Za-z0-9]{1,5}$/.test(String(name || ''))) {
        const e = mimeExt(mimeHint || ct)
        if (e) name = String(name || 'file').replace(/\.+$/, '') + '.' + e
    }
    if (!name) return fail(c, 400, 'Nama file wajib diisi (parameter name) supaya ekstensinya diketahui.')

    // 3) TTL
    const ttl = ttlRaw == null || ttlRaw === '' ? DEFAULT_TTL : ttlOf(ttlRaw)
    if (ttl < 0) {
        return fail(c, 400, 'expired harus antara 1 menit dan 365 hari (contoh: 30m, 12h, 7d, 1y), atau 0 untuk permanen.')
    }

    // 4) Simpan sementara ke storage Arvo, dapat URL publik
    const key = (c.req.header('x-api-key') || c.req.query('apikey') || '').trim()
    const uid = key ? await store(c).uidByKey(key).catch(() => 0) : 0
    const saved = await saveFile(c, uid, name, buf, ttl)
    if (!saved.ok) return fail(c, saved.status, saved.message)

    const tempUrl = saved.data.url

    // 5) Kirim URL file sementara ke Dinz AceImg
    try {
        const upstreamUrl = `${UPSTREAM}?url=${encodeURIComponent(tempUrl)}&apikey=${encodeURIComponent(apiKey)}`
        const r = await upstreamFetch(upstreamUrl, {
            method: 'GET',
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(45000),
        })

        const raw = await r.text()
        let data
        try {
            data = JSON.parse(raw)
        } catch {
            console.error('[ARVO ACEIMG] INVALID JSON:', { status: r.status, body: raw.slice(0, 1500) })
            return fail(c, 502, 'Respons upstream bukan JSON valid.', { upstream_status: r.status })
        }

        if (!r.ok || !data?.status || !data?.data?.url) {
            console.error('[ARVO ACEIMG] UPSTREAM ERROR:', { status: r.status, body: data })
            return fail(c, 502, 'Gagal mengunggah ke AceImg.', {
                upstream_status: r.status,
                upstream_message: data?.message,
            })
        }

        const d = data.data
        return c.json({
            status: true,
            author: AUTHOR,
            result: {
                url: d.url,
                filename: d.filename ?? name,
                size: Number(d.size) || buf.byteLength,
                creator: data.creator ?? 'Dinz Store',
            },
            timestamp: new Date().toISOString(),
            response_time: `${Date.now() - start}ms`,
        }, 200)

    } catch (error) {
        console.error('[ARVO ACEIMG]', error)
        return fail(
            c,
            502,
            error?.name === 'TimeoutError'
                ? 'AceImg timeout.'
                : 'Terjadi kesalahan saat memproses permintaan.'
        )
    }
}
