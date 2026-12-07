// @arvo-endpoint {"category":"imgfilter","slug":"tomekah","name":"To Mekah","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Mekah". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomekah', name: 'To Mekah',
    description: 'Ubah gambar dengan filter AI To Mekah.',
    upstream: (link) => `https://api-faa.my.id/faa/tomekah?url=${link}`,
    output: 'image',
})

export const imgfilterTomekahRoute = route
export const imgfilterTomekahHandler = handler
