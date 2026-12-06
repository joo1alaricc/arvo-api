// @arvo-endpoint {"category":"uploader","slug":"picsurf","name":"CDN PicSurf","mode":"full"}
import { createUploadProxy } from '../../utils/uploadProxy.js'

/* Unggah file ke PicSurf lewat Dinz API. Logika bersama ada di src/utils/uploadProxy.js. */
const { route, handler } = createUploadProxy({ slug: 'picsurf', label: 'PicSurf', upstream: 'https://api.dinz.biz.id/upload/picsurf' })

export const uploaderPicsurfRoute = route
export const uploaderPicsurfHandler = handler
