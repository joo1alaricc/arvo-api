// @arvo-endpoint {"category":"imgfilter","slug":"tomangu","name":"To Mangu","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Mangu". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tomangu', name: 'To Mangu',
    description: 'Ubah gambar dengan filter AI To Mangu.',
    upstream: (link) => `https://api-faa.my.id/faa/tomangu?url=${link}`,
    output: 'image',
})

export const imgfilterTomanguRoute = route
export const imgfilterTomanguHandler = handler
