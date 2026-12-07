// @arvo-endpoint {"category":"imgfilter","slug":"tomaya","name":"To Maya","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Maya". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomaya', name: 'To Maya',
    description: 'Ubah gambar dengan filter AI To Maya.',
    upstream: (link) => `https://api-faa.my.id/faa/tomaya?url=${link}`,
    output: 'image',
})

export const imgfilterTomayaRoute = route
export const imgfilterTomayaHandler = handler
