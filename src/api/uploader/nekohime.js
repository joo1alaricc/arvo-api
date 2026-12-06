// @arvo-endpoint {"category":"uploader","slug":"nekohime","name":"CDN Nekohime","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke Nekohime lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'nekohime', label: 'Nekohime', upstream: 'https://api.dinz.biz.id/upload/nekohime' })

export const uploaderNekohimeRoute = route
export const uploaderNekohimeHandler = handler
