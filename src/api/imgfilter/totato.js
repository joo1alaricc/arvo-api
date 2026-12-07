// @arvo-endpoint {"category":"imgfilter","slug":"totato","name":"To Tato","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Tato". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'totato', name: 'To Tato',
    description: 'Ubah gambar dengan filter AI To Tato.',
    upstream: (link) => `https://api-faa.my.id/faa/totato?url=${link}`,
    output: 'image',
})

export const imgfilterTotatoRoute = route
export const imgfilterTotatoHandler = handler
