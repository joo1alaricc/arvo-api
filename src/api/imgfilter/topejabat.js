// @arvo-endpoint {"category":"imgfilter","slug":"topejabat","name":"To Pejabat","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Pejabat". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'topejabat', name: 'To Pejabat',
    description: 'Ubah gambar dengan filter AI To Pejabat.',
    upstream: (link) => `https://api-faa.my.id/faa/topejabat?url=${link}`,
    output: 'image',
})

export const imgfilterTopejabatRoute = route
export const imgfilterTopejabatHandler = handler
