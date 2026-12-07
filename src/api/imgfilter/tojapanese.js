// @arvo-endpoint {"category":"imgfilter","slug":"tojapanese","name":"To Japanese","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Japanese". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tojapanese', name: 'To Japanese',
    description: 'Ubah gambar dengan filter AI To Japanese.',
    upstream: (link) => `https://api-faa.my.id/faa/tojapanese?url=${link}`,
    output: 'image',
})

export const imgfilterTojapaneseRoute = route
export const imgfilterTojapaneseHandler = handler
