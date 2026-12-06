// @arvo-endpoint {"category":"ai","slug":"upscale2","name":"Upscale 2","mode":"full"}
import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from '../../utils/upstream.js'

const AUTHOR = 'Arvo - Endpoint'
const UPSTREAM = 'https://api.dinz.biz.id/ai-image/hd2'

const QuerySchema = z.object({
    url: z.string().url().openapi({
        example: 'https://example.com/foto.jpg',
        description: 'URL gambar yang ingin di-upscale.',
    }),
})

export const upscale2Route = createRoute({
    method: 'get',
    path: '/api/ai/upscale2',
    summary: 'Upscale 2',
    tags: ['ai'],
    description: 'Perjelas/perbesar kualitas gambar (HD) dan dapatkan link hasilnya. Link hasil bersifat sementara.',
    'x-status': 'ONLINE',
    'x-premium': false,
    'x-access': 'free',
    request: { query: QuerySchema },
    responses: {
        200: {
            content: {
                'application/json': {
                    schema: z.object({
                        status: z.boolean(),
                        author: z.string(),
                        result: z.object({ url: z.string().url() }),
                        timestamp: z.string(),
                        response_time: z.string(),
                    }),
                },
            },
            description: 'Berhasil meng-upscale gambar.',
        },
        400: { description: 'Parameter url tidak valid.' },
        502: { description: 'Gagal meng-upscale gambar.' },
    },
})

const fail = (c, status, message, extra = {}) => c.json({ status: false, author: AUTHOR, message, ...extra }, status)

export const upscale2Handler = async (c) => {
    const { url } = c.req.valid('query')
    const startTime = Date.now()
    const apiKey = c.env?.DINZ_API || (typeof process !== 'undefined' ? process.env?.DINZ_API : '')

    if (!/^https?:\/\//i.test(url || '')) return fail(c, 400, 'Parameter "url" harus berupa link http/https.')
    if (!apiKey) return fail(c, 500, 'Server belum dikonfigurasi (DINZ_API kosong).')

    try {
        const response = await upstreamFetch(`${UPSTREAM}?url=${encodeURIComponent(url)}&apikey=${encodeURIComponent(apiKey)}`, {
            method: 'GET',
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(90000),
        })

        const raw = await response.text()
        let data
        try {
            data = JSON.parse(raw)
        } catch {
            console.error('[ARVO UPSCALE2] INVALID JSON:', { status: response.status, body: raw.slice(0, 1500) })
            return fail(c, 502, 'Respons upstream bukan JSON valid.', { upstream_status: response.status })
        }

        const out = data?.data?.url
        if (!response.ok || !data?.status || typeof out !== 'string' || !out) {
            console.error('[ARVO UPSCALE2] UPSTREAM ERROR:', { status: response.status, body: data })
            return fail(c, 502, 'Gagal meng-upscale gambar.', { upstream_status: response.status, upstream_message: data?.message })
        }

        return c.json({
            status: true,
            author: AUTHOR,
            result: { url: out },
            timestamp: new Date().toISOString(),
            response_time: `${Date.now() - startTime}ms`,
        }, 200)
    } catch (error) {
        console.error('[ARVO UPSCALE2]', error)
        return fail(c, 502, error?.name === 'TimeoutError' ? 'Upscale timeout.' : 'Terjadi kesalahan saat memproses permintaan.')
    }
}
