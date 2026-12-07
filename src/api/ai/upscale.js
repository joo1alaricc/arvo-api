// @arvo-endpoint {"category":"ai","slug":"upscale","name":"Upscale","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Perbesar & perjelas gambar (skala 2, 4, atau 6). Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'ai', slug: 'upscale', name: 'Upscale',
    description: 'Perbesar & perjelas gambar (skala 2, 4, atau 6).',
    upstream: (link, { scale, key }) => `https://api.dinz.biz.id/ai-image/hd?url=${link}&scale=${scale}&apikey=${key}`,
    output: 'image',
    dinz: true, scale: ['2', '4', '6'],
})

export const upscaleRoute = route
export const upscaleHandler = handler
