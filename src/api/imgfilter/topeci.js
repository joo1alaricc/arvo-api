// @arvo-endpoint {"category":"imgfilter","slug":"topeci","name":"To Peci","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Peci". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topeci', name: 'To Peci',
    description: 'Ubah gambar dengan filter AI To Peci.',
    upstream: (link) => `https://api-faa.my.id/faa/topeci?url=${link}`,
    output: 'image',
})

export const imgfilterTopeciRoute = route
export const imgfilterTopeciHandler = handler
