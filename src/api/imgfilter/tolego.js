// @arvo-endpoint {"category":"imgfilter","slug":"tolego","name":"To Lego","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Lego". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tolego', name: 'To Lego',
    description: 'Ubah gambar dengan filter AI To Lego.',
    upstream: (link) => `https://api-faa.my.id/faa/tolego?url=${link}`,
    output: 'image',
})

export const imgfilterTolegoRoute = route
export const imgfilterTolegoHandler = handler
