// @arvo-endpoint {"category":"imgfilter","slug":"tokamboja","name":"To Kamboja","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Kamboja". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tokamboja', name: 'To Kamboja',
    description: 'Ubah gambar dengan filter AI To Kamboja.',
    upstream: (link) => `https://api-faa.my.id/faa/tokamboja?url=${link}`,
    output: 'image',
})

export const imgfilterTokambojaRoute = route
export const imgfilterTokambojaHandler = handler
