// @arvo-endpoint {"category":"imgfilter","slug":"tobrewok","name":"To Brewok","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Brewok". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tobrewok', name: 'To Brewok',
    description: 'Ubah gambar dengan filter AI To Brewok.',
    upstream: (link) => `https://api-faa.my.id/faa/tobrewok?url=${link}`,
    output: 'image',
})

export const imgfilterTobrewokRoute = route
export const imgfilterTobrewokHandler = handler
