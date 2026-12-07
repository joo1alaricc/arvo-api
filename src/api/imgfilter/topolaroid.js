// @arvo-endpoint {"category":"imgfilter","slug":"topolaroid","name":"To Polaroid","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Polaroid". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topolaroid', name: 'To Polaroid',
    description: 'Ubah gambar dengan filter AI To Polaroid.',
    upstream: (link) => `https://api-faa.my.id/faa/topolaroid?url=${link}`,
    output: 'image',
})

export const imgfilterTopolaroidRoute = route
export const imgfilterTopolaroidHandler = handler
