// @arvo-endpoint {"category":"imgfilter","slug":"tomirror","name":"To Mirror","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Mirror". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomirror', name: 'To Mirror',
    description: 'Ubah gambar dengan filter AI To Mirror.',
    upstream: (link) => `https://api-faa.my.id/faa/tomirror?url=${link}`,
    output: 'image',
})

export const imgfilterTomirrorRoute = route
export const imgfilterTomirrorHandler = handler
