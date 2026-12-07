// @arvo-endpoint {"category":"imgfilter","slug":"tochibi","name":"To Chibi","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Chibi". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tochibi', name: 'To Chibi',
    description: 'Ubah gambar dengan filter AI To Chibi.',
    upstream: (link) => `https://api-faa.my.id/faa/tochibi?url=${link}`,
    output: 'image',
})

export const imgfilterTochibiRoute = route
export const imgfilterTochibiHandler = handler
