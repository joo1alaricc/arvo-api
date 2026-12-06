// @arvo-endpoint {"category":"uploader","slug":"quax","name":"CDN Quax","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke Quax lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'quax', label: 'Quax', upstream: 'https://api.dinz.biz.id/upload/quax' })

export const uploaderQuaxRoute = route
export const uploaderQuaxHandler = handler
