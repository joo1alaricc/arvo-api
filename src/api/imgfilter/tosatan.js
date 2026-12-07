// @arvo-endpoint {"category":"imgfilter","slug":"tosatan","name":"To Satan","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Satan". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tosatan', name: 'To Satan',
    description: 'Ubah gambar dengan filter AI To Satan.',
    upstream: (link) => `https://api-faa.my.id/faa/tosatan?url=${link}`,
    output: 'image',
})

export const imgfilterTosatanRoute = route
export const imgfilterTosatanHandler = handler
