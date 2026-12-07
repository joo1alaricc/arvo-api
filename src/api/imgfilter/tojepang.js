// @arvo-endpoint {"category":"imgfilter","slug":"tojepang","name":"To Jepang","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Jepang". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tojepang', name: 'To Jepang',
    description: 'Ubah gambar dengan filter AI To Jepang.',
    upstream: (link) => `https://api-faa.my.id/faa/tojepang?url=${link}`,
    output: 'image',
})

export const imgfilterTojepangRoute = route
export const imgfilterTojepangHandler = handler
