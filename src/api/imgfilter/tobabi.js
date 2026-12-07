// @arvo-endpoint {"category":"imgfilter","slug":"tobabi","name":"To Babi","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Babi". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tobabi', name: 'To Babi',
    description: 'Ubah gambar dengan filter AI To Babi.',
    upstream: (link) => `https://api-faa.my.id/faa/tobabi?url=${link}`,
    output: 'image',
})

export const imgfilterTobabiRoute = route
export const imgfilterTobabiHandler = handler
