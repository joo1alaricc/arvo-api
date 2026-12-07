// @arvo-endpoint {"category":"imgfilter","slug":"tokacamata","name":"To Kacamata","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Kacamata". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tokacamata', name: 'To Kacamata',
    description: 'Ubah gambar dengan filter AI To Kacamata.',
    upstream: (link) => `https://api-faa.my.id/faa/tokacamata?url=${link}`,
    output: 'image',
})

export const imgfilterTokacamataRoute = route
export const imgfilterTokacamataHandler = handler
