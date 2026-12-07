// @arvo-endpoint {"category":"imgfilter","slug":"topiramida","name":"To Piramida","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Piramida". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topiramida', name: 'To Piramida',
    description: 'Ubah gambar dengan filter AI To Piramida.',
    upstream: (link) => `https://api-faa.my.id/faa/topiramida?url=${link}`,
    output: 'image',
})

export const imgfilterTopiramidaRoute = route
export const imgfilterTopiramidaHandler = handler
