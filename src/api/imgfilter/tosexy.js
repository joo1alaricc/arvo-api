// @arvo-endpoint {"category":"imgfilter","slug":"tosexy","name":"To Sexy","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Sexy". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tosexy', name: 'To Sexy',
    description: 'Ubah gambar dengan filter AI To Sexy.',
    upstream: (link) => `https://api-faa.my.id/faa/tosexy?url=${link}`,
    output: 'image',
})

export const imgfilterTosexyRoute = route
export const imgfilterTosexyHandler = handler
