// @arvo-endpoint {"category":"imgfilter","slug":"topacar","name":"To Pacar","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Pacar". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topacar', name: 'To Pacar',
    description: 'Ubah gambar dengan filter AI To Pacar.',
    upstream: (link) => `https://api-faa.my.id/faa/topacar?url=${link}`,
    output: 'image',
})

export const imgfilterTopacarRoute = route
export const imgfilterTopacarHandler = handler
