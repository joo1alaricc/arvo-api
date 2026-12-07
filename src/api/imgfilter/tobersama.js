// @arvo-endpoint {"category":"imgfilter","slug":"tobersama","name":"To Bersama","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Bersama". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tobersama', name: 'To Bersama',
    description: 'Ubah gambar dengan filter AI To Bersama.',
    upstream: (link) => `https://api-faa.my.id/faa/tobersama?url=${link}`,
    output: 'image',
})

export const imgfilterTobersamaRoute = route
export const imgfilterTobersamaHandler = handler
