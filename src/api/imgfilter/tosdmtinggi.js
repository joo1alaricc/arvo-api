// @arvo-endpoint {"category":"imgfilter","slug":"tosdmtinggi","name":"To Sdmtinggi","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Sdmtinggi". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tosdmtinggi', name: 'To Sdmtinggi',
    description: 'Ubah gambar dengan filter AI To Sdmtinggi.',
    upstream: (link) => `https://api-faa.my.id/faa/tosdmtinggi?url=${link}`,
    output: 'image',
})

export const imgfilterTosdmtinggiRoute = route
export const imgfilterTosdmtinggiHandler = handler
