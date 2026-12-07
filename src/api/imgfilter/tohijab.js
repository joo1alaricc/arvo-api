// @arvo-endpoint {"category":"imgfilter","slug":"tohijab","name":"To Hijab","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Hijab". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tohijab', name: 'To Hijab',
    description: 'Ubah gambar dengan filter AI To Hijab.',
    upstream: (link) => `https://api-faa.my.id/faa/tohijab?url=${link}`,
    output: 'image',
})

export const imgfilterTohijabRoute = route
export const imgfilterTohijabHandler = handler
