// @arvo-endpoint {"category":"imgfilter","slug":"todpr","name":"To Dpr","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Dpr". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'todpr', name: 'To Dpr',
    description: 'Ubah gambar dengan filter AI To Dpr.',
    upstream: (link) => `https://api-faa.my.id/faa/todpr?url=${link}`,
    output: 'image',
})

export const imgfilterTodprRoute = route
export const imgfilterTodprHandler = handler
