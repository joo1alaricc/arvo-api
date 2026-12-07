// @arvo-endpoint {"category":"imgfilter","slug":"tosad","name":"To Sad","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Sad". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tosad', name: 'To Sad',
    description: 'Ubah gambar dengan filter AI To Sad.',
    upstream: (link) => `https://api-faa.my.id/faa/tosad?url=${link}`,
    output: 'image',
})

export const imgfilterTosadRoute = route
export const imgfilterTosadHandler = handler
