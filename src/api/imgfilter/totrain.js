// @arvo-endpoint {"category":"imgfilter","slug":"totrain","name":"To Train","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Train". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'totrain', name: 'To Train',
    description: 'Ubah gambar dengan filter AI To Train.',
    upstream: (link) => `https://api-faa.my.id/faa/totrain?url=${link}`,
    output: 'image',
})

export const imgfilterTotrainRoute = route
export const imgfilterTotrainHandler = handler
