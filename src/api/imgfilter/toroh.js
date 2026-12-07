// @arvo-endpoint {"category":"imgfilter","slug":"toroh","name":"To Roh","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Roh". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toroh', name: 'To Roh',
    description: 'Ubah gambar dengan filter AI To Roh.',
    upstream: (link) => `https://api-faa.my.id/faa/toroh?url=${link}`,
    output: 'image',
})

export const imgfilterTorohRoute = route
export const imgfilterTorohHandler = handler
