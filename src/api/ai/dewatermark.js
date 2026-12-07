// @arvo-endpoint {"category":"ai","slug":"dewatermark","name":"Dewatermark","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Hapus watermark dari gambar. Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'ai', slug: 'dewatermark', name: 'Dewatermark',
    description: 'Hapus watermark dari gambar.',
    upstream: (link) => `https://api.nexray.eu.cc/tools/v1/dewatermark?url=${link}`,
    output: 'image',
})

export const dewatermarkRoute = route
export const dewatermarkHandler = handler
