// @arvo-endpoint {"category":"imgfilter","slug":"tovintage","name":"To Vintage","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Vintage". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tovintage', name: 'To Vintage',
    description: 'Ubah gambar dengan filter AI To Vintage.',
    upstream: (link) => `https://api-faa.my.id/faa/tovintage?url=${link}`,
    output: 'image',
})

export const imgfilterTovintageRoute = route
export const imgfilterTovintageHandler = handler
