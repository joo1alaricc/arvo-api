// @arvo-endpoint {"category":"uploader","slug":"top4top","name":"CDN Top4Top","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke Top4Top lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'top4top', label: 'Top4Top', upstream: 'https://api.dinz.biz.id/upload/top4top' })

export const uploaderTop4topRoute = route
export const uploaderTop4topHandler = handler
