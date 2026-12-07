// @arvo-endpoint {"category":"imgfilter","slug":"tomoai","name":"To Moai","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Moai". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomoai', name: 'To Moai',
    description: 'Ubah gambar dengan filter AI To Moai.',
    upstream: (link) => `https://api-faa.my.id/faa/tomoai?url=${link}`,
    output: 'image',
})

export const imgfilterTomoaiRoute = route
export const imgfilterTomoaiHandler = handler
