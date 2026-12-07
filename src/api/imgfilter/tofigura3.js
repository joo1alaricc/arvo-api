// @arvo-endpoint {"category":"imgfilter","slug":"tofigura3","name":"To Figura 3","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Figura 3". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tofigura3', name: 'To Figura 3',
    description: 'Ubah gambar dengan filter AI To Figura 3.',
    upstream: (link) => `https://api-faa.my.id/faa/tofigura3?url=${link}`,
    output: 'image',
})

export const imgfilterTofigura3Route = route
export const imgfilterTofigura3Handler = handler
