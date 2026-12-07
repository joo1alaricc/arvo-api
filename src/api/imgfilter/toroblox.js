// @arvo-endpoint {"category":"imgfilter","slug":"toroblox","name":"To Roblox","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Roblox". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'toroblox', name: 'To Roblox',
    description: 'Ubah gambar dengan filter AI To Roblox.',
    upstream: (link) => `https://api-faa.my.id/faa/toroblox?url=${link}`,
    output: 'image',
})

export const imgfilterTorobloxRoute = route
export const imgfilterTorobloxHandler = handler
