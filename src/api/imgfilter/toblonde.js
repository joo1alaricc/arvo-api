// @arvo-endpoint {"category":"imgfilter","slug":"toblonde","name":"To Blonde","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Blonde". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toblonde', name: 'To Blonde',
    description: 'Ubah gambar dengan filter AI To Blonde.',
    upstream: (link) => `https://api-faa.my.id/faa/toblonde?url=${link}`,
    output: 'image',
})

export const imgfilterToblondeRoute = route
export const imgfilterToblondeHandler = handler
