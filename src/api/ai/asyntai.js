// @arvo-endpoint {"category":"ai","slug":"asyntai","name":"Asyntai AI","mode":"full"}
import { createRoute, z } from '@hono/zod-openapi'
import { upstreamFetch } from '../../utils/upstream.js'

const AUTHOR = 'Arvo - Endpoint'
const UPSTREAM = 'https://api.dinz.biz.id/ai/asyntai'

const QuerySchema = z.object({
    prompt: z.string().min(1).openapi({
        example: 'halo apa kabar',
        description: 'Pertanyaan/prompt yang ingin dikirim ke Asyntai.',
    }),
})

export const asyntaiRoute = createRoute({
    method: 'get',
    path: '/api/ai/asyntai',
    summary: 'Asyntai AI',
    tags: ['ai'],
    description: 'Chat dengan Asyntai AI melalui Arvo API.',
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
                        result: z.string(),
                        timestamp: z.string(),
                        response_time: z.string(),
                    }),
                },
            },
            description: 'Berhasil mendapatkan jawaban dari Asyntai AI.',
        },
        400: { description: 'Parameter prompt tidak valid.' },
        502: { description: 'Gagal mengambil respons dari Asyntai AI.' },
    },
})

const fail = (c, status, message, extra = {}) => c.json({ status: false, author: AUTHOR, message, ...extra }, status)

export const asyntaiHandler = async (c) => {
    const { prompt } = c.req.valid('query')
    const startTime = Date.now()
    const apiKey = c.env?.DINZ_API || (typeof process !== 'undefined' ? process.env?.DINZ_API : '')

    if (!prompt || !prompt.trim()) return fail(c, 400, 'Parameter "prompt" tidak boleh kosong.')
    if (!apiKey) return fail(c, 500, 'Server belum dikonfigurasi (DINZ_API kosong).')

    try {
        const response = await upstreamFetch(`${UPSTREAM}?prompt=${encodeURIComponent(prompt)}&apikey=${encodeURIComponent(apiKey)}`, {
            method: 'GET',
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(60000),
        })

        const raw = await response.text()
        let data
        try {
            data = JSON.parse(raw)
        } catch {
            console.error('[ARVO asyntai] INVALID JSON:', { status: response.status, body: raw.slice(0, 1500) })
            return fail(c, 502, 'Respons upstream bukan JSON valid.', { upstream_status: response.status })
        }

        const answer = data?.data?.response
        if (!response.ok || !data?.status || typeof answer !== 'string' || !answer.trim()) {
            console.error('[ARVO asyntai] UPSTREAM ERROR:', { status: response.status, body: data })
            return fail(c, 502, 'Gagal mendapatkan jawaban dari Asyntai AI.', { upstream_status: response.status, upstream_message: data?.message })
        }

        return c.json({
            status: true,
            author: AUTHOR,
            result: answer,
            timestamp: new Date().toISOString(),
            response_time: `${Date.now() - startTime}ms`,
        }, 200)
    } catch (error) {
        console.error('[ARVO asyntai]', error)
        return fail(c, 502, error?.name === 'TimeoutError' ? 'Asyntai AI timeout.' : 'Terjadi kesalahan saat memproses permintaan.')
    }
}
