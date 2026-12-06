// @arvo-endpoint {"category":"uploader","slug":"videy","name":"CDN Videy","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke Videy lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'videy', label: 'Videy', upstream: 'https://api.dinz.biz.id/upload/videy' })

export const uploaderVideyRoute = route
export const uploaderVideyHandler = handler
