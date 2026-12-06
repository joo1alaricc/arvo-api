// @arvo-endpoint {"category":"uploader","slug":"aceimg","name":"CDN AceImg","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke AceImg lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'aceimg', label: 'AceImg', upstream: 'https://api.dinz.biz.id/upload/aceimg' })

export const uploaderAceimgRoute = route
export const uploaderAceimgHandler = handler
