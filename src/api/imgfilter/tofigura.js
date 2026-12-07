// @arvo-endpoint {"category":"imgfilter","slug":"tofigura","name":"To Figura","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Figura". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tofigura', name: 'To Figura',
    description: 'Ubah gambar dengan filter AI To Figura.',
    upstream: (link) => `https://api-faa.my.id/faa/tofigura?url=${link}`,
    output: 'image',
})

export const imgfilterTofiguraRoute = route
export const imgfilterTofiguraHandler = handler
