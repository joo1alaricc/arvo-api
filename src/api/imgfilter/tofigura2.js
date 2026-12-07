// @arvo-endpoint {"category":"imgfilter","slug":"tofigura2","name":"To Figura 2","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Figura 2". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tofigura2', name: 'To Figura 2',
    description: 'Ubah gambar dengan filter AI To Figura 2.',
    upstream: (link) => `https://api-faa.my.id/faa/tofigura2?url=${link}`,
    output: 'image',
})

export const imgfilterTofigura2Route = route
export const imgfilterTofigura2Handler = handler
