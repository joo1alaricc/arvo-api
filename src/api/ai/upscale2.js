// @arvo-endpoint {"category":"ai","slug":"upscale2","name":"Upscale 2","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Perjelas kualitas gambar (HD) dan dapatkan link hasilnya (link sementara). Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'ai', slug: 'upscale2', name: 'Upscale 2',
    description: 'Perjelas kualitas gambar (HD) dan dapatkan link hasilnya (link sementara).',
    upstream: (link, { key }) => `https://api.dinz.biz.id/ai-image/hd2?url=${link}&apikey=${key}`,
    output: 'url',
    dinz: true,
})

export const upscale2Route = route
export const upscale2Handler = handler
