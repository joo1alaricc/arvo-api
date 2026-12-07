// @arvo-endpoint {"category":"imgfilter","slug":"tozombie","name":"To Zombie","mode":"full"}
import { createImageTool } from '../../utils/imageTool.js'

/* Filter gambar AI "To Zombie". Logika bersama ada di src/utils/imageTool.js. */
const { route, handler } = createImageTool({
    category: 'imgfilter', slug: 'tozombie', name: 'To Zombie',
    description: 'Ubah gambar dengan filter AI To Zombie.',
    upstream: (link) => `https://api-faa.my.id/faa/tozombie?url=${link}`,
    output: 'image',
})

export const imgfilterTozombieRoute = route
export const imgfilterTozombieHandler = handler
