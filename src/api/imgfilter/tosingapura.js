// @arvo-endpoint {"category":"imgfilter","slug":"tosingapura","name":"To Singapura","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Singapura". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tosingapura', name: 'To Singapura',
    description: 'Ubah gambar dengan filter AI To Singapura.',
    upstream: (link) => `https://api-faa.my.id/faa/tosingapura?url=${link}`,
    output: 'image',
})

export const imgfilterTosingapuraRoute = route
export const imgfilterTosingapuraHandler = handler
