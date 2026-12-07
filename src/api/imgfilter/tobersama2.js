// @arvo-endpoint {"category":"imgfilter","slug":"tobersama2","name":"To Bersama 2","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Bersama 2". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tobersama2', name: 'To Bersama 2',
    description: 'Ubah gambar dengan filter AI To Bersama 2.',
    upstream: (link) => `https://api-faa.my.id/faa/tobersama2?url=${link}`,
    output: 'image',
})

export const imgfilterTobersama2Route = route
export const imgfilterTobersama2Handler = handler
