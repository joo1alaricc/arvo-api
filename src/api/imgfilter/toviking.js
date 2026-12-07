// @arvo-endpoint {"category":"imgfilter","slug":"toviking","name":"To Viking","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Viking". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toviking', name: 'To Viking',
    description: 'Ubah gambar dengan filter AI To Viking.',
    upstream: (link) => `https://api-faa.my.id/faa/toviking?url=${link}`,
    output: 'image',
})

export const imgfilterTovikingRoute = route
export const imgfilterTovikingHandler = handler
