// @arvo-endpoint {"category":"imgfilter","slug":"toturky","name":"To Turky","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Turky". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toturky', name: 'To Turky',
    description: 'Ubah gambar dengan filter AI To Turky.',
    upstream: (link) => `https://api-faa.my.id/faa/toturky?url=${link}`,
    output: 'image',
})

export const imgfilterToturkyRoute = route
export const imgfilterToturkyHandler = handler
