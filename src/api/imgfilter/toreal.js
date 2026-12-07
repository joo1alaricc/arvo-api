// @arvo-endpoint {"category":"imgfilter","slug":"toreal","name":"To Real","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Real". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toreal', name: 'To Real',
    description: 'Ubah gambar dengan filter AI To Real.',
    upstream: (link) => `https://api-faa.my.id/faa/toreal?url=${link}`,
    output: 'image',
})

export const imgfilterTorealRoute = route
export const imgfilterTorealHandler = handler
