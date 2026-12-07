// @arvo-endpoint {"category":"imgfilter","slug":"togura","name":"To Gura","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Gura". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'togura', name: 'To Gura',
    description: 'Ubah gambar dengan filter AI To Gura.',
    upstream: (link) => `https://api-faa.my.id/faa/togura?url=${link}`,
    output: 'image',
})

export const imgfilterToguraRoute = route
export const imgfilterToguraHandler = handler
