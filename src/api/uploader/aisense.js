// @arvo-endpoint {"category":"uploader","slug":"aisense","name":"CDN AiSense","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke AiSense lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'aisense', label: 'AiSense', upstream: 'https://api.dinz.biz.id/upload/aisense' })

export const uploaderAisenseRoute = route
export const uploaderAisenseHandler = handler
