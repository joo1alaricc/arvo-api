// @arvo-endpoint {"category":"imgfilter","slug":"toghibli","name":"To Ghibli","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Ghibli". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toghibli', name: 'To Ghibli',
    description: 'Ubah gambar dengan filter AI To Ghibli.',
    upstream: (link) => `https://api-faa.my.id/faa/toghibli?url=${link}`,
    output: 'image',
})

export const imgfilterToghibliRoute = route
export const imgfilterToghibliHandler = handler
