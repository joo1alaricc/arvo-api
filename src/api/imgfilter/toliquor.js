// @arvo-endpoint {"category":"imgfilter","slug":"toliquor","name":"To Liquor","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Liquor". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toliquor', name: 'To Liquor',
    description: 'Ubah gambar dengan filter AI To Liquor.',
    upstream: (link) => `https://api-faa.my.id/faa/toliquor?url=${link}`,
    output: 'image',
})

export const imgfilterToliquorRoute = route
export const imgfilterToliquorHandler = handler
