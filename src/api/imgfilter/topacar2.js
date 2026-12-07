// @arvo-endpoint {"category":"imgfilter","slug":"topacar2","name":"To Pacar 2","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Pacar 2". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topacar2', name: 'To Pacar 2',
    description: 'Ubah gambar dengan filter AI To Pacar 2.',
    upstream: (link) => `https://api-faa.my.id/faa/topacar2?url=${link}`,
    output: 'image',
})

export const imgfilterTopacar2Route = route
export const imgfilterTopacar2Handler = handler
