// @arvo-endpoint {"category":"imgfilter","slug":"tounderground","name":"To Underground","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Underground". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tounderground', name: 'To Underground',
    description: 'Ubah gambar dengan filter AI To Underground.',
    upstream: (link) => `https://api-faa.my.id/faa/tounderground?url=${link}`,
    output: 'image',
})

export const imgfilterToundergroundRoute = route
export const imgfilterToundergroundHandler = handler
