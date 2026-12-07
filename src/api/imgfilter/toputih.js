// @arvo-endpoint {"category":"imgfilter","slug":"toputih","name":"To Putih","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Putih". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toputih', name: 'To Putih',
    description: 'Ubah gambar dengan filter AI To Putih.',
    upstream: (link) => `https://api-faa.my.id/faa/toputih?url=${link}`,
    output: 'image',
})

export const imgfilterToputihRoute = route
export const imgfilterToputihHandler = handler
