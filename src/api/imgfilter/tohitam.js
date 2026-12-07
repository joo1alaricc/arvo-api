// @arvo-endpoint {"category":"imgfilter","slug":"tohitam","name":"To Hitam","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Hitam". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tohitam', name: 'To Hitam',
    description: 'Ubah gambar dengan filter AI To Hitam.',
    upstream: (link) => `https://api-faa.my.id/faa/tohitam?url=${link}`,
    output: 'image',
})

export const imgfilterTohitamRoute = route
export const imgfilterTohitamHandler = handler
