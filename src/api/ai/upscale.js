// @arvo-endpoint {"category":"ai","slug":"upscale","name":"Upscale","mode":"full"}
import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from '../../utils/upstream.js'

const AUTHOR = 'Arvo - Endpoint'
const UPSTREAM = 'https://api.dinz.biz.id/ai-image/hd'

const QuerySchema = z.object({
    url: z.string().url().openapi({
        example: 'https://example.com/foto.jpg',
        description: 'URL gambar yang ingin di-upscale.',
    }),
    scale: z.enum(['2', '4', '6']).optional().openapi({
        example: '2',
        description: 'Skala pembesaran: 2, 4, atau 6. Default 2.',
    }),
})

export const upscaleRoute = createRoute({
    method: 'get',
    path: '/api/ai/upscale',
    summary: 'Upscale',
    tags: ['ai'],
    description: 'Perbesar & perjelas gambar (skala 2, 4, atau 6). Hasilnya langsung berupa gambar.',
    'x-status': 'ONLINE',
    'x-premium': false,
    'x-access': 'free',
    request: { query: QuerySchema },
    responses: {
        200: {
            content: { 'image/*': { schema: z.any() } },
            description: 'Gambar hasil upscale.',
        },
        400: { description: 'Parameter tidak valid.' },
        502: { description: 'Gagal meng-upscale gambar.' },
    },
})

const fail = (c, status, message, extra = {}) => c.json({ status: false, author: AUTHOR, message, ...extra }, status)

const sendImage = (c, response, startTime) => c.body(response.body, 200, {
    'Content-Type': response.headers.get('content-type') || 'image/jpeg',
    'Cache-Control': 'public, max-age=3600',
    'X-Response-Time': `${Date.now() - startTime}ms`,
    'X-Author': AUTHOR,
})

export const upscaleHandler = async (c) => {
    const { url, scale } = c.req.valid('query')
    const startTime = Date.now()
    const apiKey = c.env?.DINZ_API || (typeof process !== 'undefined' ? process.env?.DINZ_API : '')

    if (!/^https?:\/\//i.test(url || '')) return fail(c, 400, 'Parameter "url" harus berupa link http/https.')
    if (!apiKey) return fail(c, 500, 'Server belum dikonfigurasi (DINZ_API kosong).')

    try {
        const response = await upstreamFetch(`${UPSTREAM}?url=${encodeURIComponent(url)}&scale=${scale || '2'}&apikey=${encodeURIComponent(apiKey)}`, {
            method: 'GET',
            signal: AbortSignal.timeout(90000),
        })
        const type = response.headers.get('content-type') || ''

        // Upstream langsung mengirim gambar
        if (response.ok && type.startsWith('image/')) return sendImage(c, response, startTime)

        const raw = await response.text()
        let data
        try { data = JSON.parse(raw) } catch {
            console.error('[ARVO UPSCALE] NON-IMAGE RESPONSE:', { status: response.status, type, body: raw.slice(0, 1500) })
            return fail(c, 502, 'Respons upstream bukan gambar.', { upstream_status: response.status })
        }

        // Upstream mengirim JSON berisi link gambar: ambil gambarnya lalu kirim sebagai gambar
        const link = [data?.data?.url, data?.result?.url, data?.url, typeof data?.result === 'string' ? data.result : null, typeof data?.data === 'string' ? data.data : null]
            .find((v) => typeof v === 'string' && /^https?:\/\//i.test(v))
        if (!response.ok || !data?.status || !link) {
            console.error('[ARVO UPSCALE] UPSTREAM ERROR:', { status: response.status, body: data })
            return fail(c, 502, 'Gagal meng-upscale gambar.', { upstream_status: response.status, upstream_message: data?.message })
        }
        const img = await upstreamFetch(link, { signal: AbortSignal.timeout(60000) })
        if (!img.ok || !(img.headers.get('content-type') || '').startsWith('image/')) {
            return fail(c, 502, 'Gagal mengambil gambar hasil upscale.', { upstream_status: img.status })
        }
        return sendImage(c, img, startTime)
    } catch (error) {
        console.error('[ARVO UPSCALE]', error)
        return fail(c, 502, error?.name === 'TimeoutError' ? 'Upscale timeout.' : 'Terjadi kesalahan saat memproses permintaan.')
    }
}
