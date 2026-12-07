// @arvo-endpoint {"category":"imgfilter","slug":"toanime","name":"To Anime","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Anime". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toanime', name: 'To Anime',
    description: 'Ubah gambar dengan filter AI To Anime.',
    upstream: (link) => `https://api-faa.my.id/faa/toanime?url=${link}`,
    output: 'image',
})

export const imgfilterToanimeRoute = route
export const imgfilterToanimeHandler = handler
