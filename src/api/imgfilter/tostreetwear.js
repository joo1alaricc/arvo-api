// @arvo-endpoint {"category":"imgfilter","slug":"tostreetwear","name":"To Streetwear","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Streetwear". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tostreetwear', name: 'To Streetwear',
    description: 'Ubah gambar dengan filter AI To Streetwear.',
    upstream: (link) => `https://api-faa.my.id/faa/tostreetwear?url=${link}`,
    output: 'image',
})

export const imgfilterTostreetwearRoute = route
export const imgfilterTostreetwearHandler = handler
