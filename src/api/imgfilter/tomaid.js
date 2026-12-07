// @arvo-endpoint {"category":"imgfilter","slug":"tomaid","name":"To Maid","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Maid". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomaid', name: 'To Maid',
    description: 'Ubah gambar dengan filter AI To Maid.',
    upstream: (link) => `https://api-faa.my.id/faa/tomaid?url=${link}`,
    output: 'image',
})

export const imgfilterTomaidRoute = route
export const imgfilterTomaidHandler = handler
