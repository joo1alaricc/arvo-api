// @arvo-endpoint {"category":"imgfilter","slug":"tomonyet","name":"To Monyet","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Monyet". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomonyet', name: 'To Monyet',
    description: 'Ubah gambar dengan filter AI To Monyet.',
    upstream: (link) => `https://api-faa.my.id/faa/tomonyet?url=${link}`,
    output: 'image',
})

export const imgfilterTomonyetRoute = route
export const imgfilterTomonyetHandler = handler
