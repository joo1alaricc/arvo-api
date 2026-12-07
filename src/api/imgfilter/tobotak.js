// @arvo-endpoint {"category":"imgfilter","slug":"tobotak","name":"To Botak","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Botak". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tobotak', name: 'To Botak',
    description: 'Ubah gambar dengan filter AI To Botak.',
    upstream: (link) => `https://api-faa.my.id/faa/tobotak?url=${link}`,
    output: 'image',
})

export const imgfilterTobotakRoute = route
export const imgfilterTobotakHandler = handler
