// @arvo-endpoint {"category":"imgfilter","slug":"totua","name":"To Tua","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Tua". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'totua', name: 'To Tua',
    description: 'Ubah gambar dengan filter AI To Tua.',
    upstream: (link) => `https://api-faa.my.id/faa/totua?url=${link}`,
    output: 'image',
})

export const imgfilterTotuaRoute = route
export const imgfilterTotuaHandler = handler
