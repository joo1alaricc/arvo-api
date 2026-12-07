// @arvo-endpoint {"category":"imgfilter","slug":"todubai","name":"To Dubai","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Dubai". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'todubai', name: 'To Dubai',
    description: 'Ubah gambar dengan filter AI To Dubai.',
    upstream: (link) => `https://api-faa.my.id/faa/todubai?url=${link}`,
    output: 'image',
})

export const imgfilterTodubaiRoute = route
export const imgfilterTodubaiHandler = handler
