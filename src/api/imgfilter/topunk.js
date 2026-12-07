// @arvo-endpoint {"category":"imgfilter","slug":"topunk","name":"To Punk","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Punk". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topunk', name: 'To Punk',
    description: 'Ubah gambar dengan filter AI To Punk.',
    upstream: (link) => `https://api-faa.my.id/faa/topunk?url=${link}`,
    output: 'image',
})

export const imgfilterTopunkRoute = route
export const imgfilterTopunkHandler = handler
