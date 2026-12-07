// @arvo-endpoint {"category":"ai","slug":"upscale3","name":"Upscale 3","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Perbesar & perjelas gambar. Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'ai', slug: 'upscale3', name: 'Upscale 3',
    description: 'Perbesar & perjelas gambar.',
    upstream: (link) => `https://api.nexray.eu.cc/tools/v1/upscale?url=${link}`,
    output: 'image',
})

export const upscale3Route = route
export const upscale3Handler = handler
