import { statsRoute, statsHandler } from './stats/routes.js'
import { premiumPingRoute, premiumPingHandler } from './premium/routes.js'
import {tiktokRoute, tiktokHandler} from './downloader/tiktok.js'

import { register } from '../utils/route.js'
import { OpenAPIHono, z } from '@hono/zod-openapi'
import { exampleOf, examplesFromDoc } from '../utils/zodExample.js'
import { instagramRoute as downloaderInstagramRoute, instagramHandler as downloaderInstagramHandler } from './downloader/instagram.js'
import { ytmp3Route as downloaderYtmp3Route, ytmp3Handler as downloaderYtmp3Handler } from './downloader/ytmp3.js'
import { ytmp4Route as downloaderYtmp4Route, ytmp4Handler as downloaderYtmp4Handler } from './downloader/ytmp4.js'
import { aioRoute as downloaderAioRoute, aioHandler as downloaderAioHandler } from './downloader/aio.js'
import { appleMusicRoute as downloaderApplemusicRoute, appleMusicHandler as downloaderApplemusicHandler } from './downloader/applemusic.js'
import { capcutRoute as downloaderCapcutRoute, capcutHandler as downloaderCapcutHandler } from './downloader/capcut.js'
import { facebookRoute as downloaderFacebookRoute, facebookHandler as downloaderFacebookHandler } from './downloader/facebook.js'
import { githubRoute as downloaderGithubRoute, githubHandler as downloaderGithubHandler } from './downloader/github.js'
import { gdriveRoute as downloaderGdriveRoute, gdriveHandler as downloaderGdriveHandler } from './downloader/gdrive.js'
import { mediafireRoute as downloaderMediafireRoute, mediafireHandler as downloaderMediafireHandler } from './downloader/mediafire.js'
import { pinterestRoute as downloaderPinterestRoute, pinterestHandler as downloaderPinterestHandler } from './downloader/pinterest.js'
import { spotifyRoute as downloaderSpotifyRoute, spotifyHandler as downloaderSpotifyHandler } from './downloader/spotify.js'
import { twitterRoute as downloaderTwitterRoute, twitterHandler as downloaderTwitterHandler } from './downloader/twitter.js'
import { uploaderArvoRoute, uploaderArvoHandler } from './uploader/arvo.js'
import { claudeRoute as aiClaudeRoute, claudeHandler as aiClaudeHandler } from './ai/claude.js'
import { copilotRoute as aiCopilotRoute, copilotHandler as aiCopilotHandler } from './ai/copilot.js'
import { epsilonRoute as aiEpsilonRoute, epsilonHandler as aiEpsilonHandler } from './ai/epsilon.js'
import { fluxRoute as aiFluxRoute, fluxHandler as aiFluxHandler } from './ai/flux.js'
import { geminiRoute as aiGeminiRoute, geminiHandler as aiGeminiHandler } from './ai/gemini.js'
import { jeevesRoute as aiJeevesRoute, jeevesHandler as aiJeevesHandler } from './ai/jeeves.js'
import { monicaRoute as aiMonicaRoute, monicaHandler as aiMonicaHandler } from './ai/monica.js'
import { muslimRoute as aiMuslimRoute, muslimHandler as aiMuslimHandler } from './ai/muslim.js'
import { powerbrainRoute as aiPowerbrainRoute, powerbrainHandler as aiPowerbrainHandler } from './ai/powerbrain.js'
import { publicRoute as aiPublicRoute, publicHandler as aiPublicHandler } from './ai/public.js'
import { sologoRoute as aiSologoRoute, sologoHandler as aiSologoHandler } from './ai/sologo.js'
import { attpRoute as makerAttpRoute, attpHandler as makerAttpHandler } from './maker/attp.js'
import { bratRoute as makerBratRoute, bratHandler as makerBratHandler } from './maker/brat.js'
import { bratAnimeRoute as makerBratanimeRoute, bratAnimeHandler as makerBratanimeHandler } from './maker/bratanime.js'
import { bratHdRoute as makerBrathdRoute, bratHdHandler as makerBrathdHandler } from './maker/brathd.js'
import { bratVidRoute as makerBratvidRoute, bratVidHandler as makerBratvidHandler } from './maker/bratvid.js'
import { bratVidHdRoute as makerBratvidhdRoute, bratVidHdHandler as makerBratvidhdHandler } from './maker/bratvidhd.js'
import { codesnapRoute as makerCodesnapRoute, codesnapHandler as makerCodesnapHandler } from './maker/codesnap.js'
import { iqcRoute as makerIpqcRoute, iqcHandler as makerIpqcHandler } from './maker/ipqc.js'
import { iqcV2Route as makerIpqcv2Route, iqcV2Handler as makerIpqcv2Handler } from './maker/ipqcv2.js'
import { quickchatRoute as makerQcRoute, quickchatHandler as makerQcHandler } from './maker/qc.js'
import { uploaderAceimgRoute, uploaderAceimgHandler } from './uploader/aceimg.js'
import { uploaderAisenseRoute, uploaderAisenseHandler } from './uploader/aisense.js'
import { uploaderNekohimeRoute, uploaderNekohimeHandler } from './uploader/nekohime.js'
import { uploaderPicsurfRoute, uploaderPicsurfHandler } from './uploader/picsurf.js'
import { uploaderQuaxRoute, uploaderQuaxHandler } from './uploader/quax.js'
import { uploaderTop4topRoute, uploaderTop4topHandler } from './uploader/top4top.js'
import { uploaderVideyRoute, uploaderVideyHandler } from './uploader/videy.js'
import { simiRoute as aiSimiRoute, simiHandler as aiSimiHandler } from './ai/simi.js'
import { asyntaiRoute as aiAsyntaiRoute, asyntaiHandler as aiAsyntaiHandler } from './ai/asyntai.js'
import { upscaleRoute as aiUpscaleRoute, upscaleHandler as aiUpscaleHandler } from './ai/upscale.js'
import { upscale2Route as aiUpscale2Route, upscale2Handler as aiUpscale2Handler } from './ai/upscale2.js'
import { upscale3Route as aiUpscale3Route, upscale3Handler as aiUpscale3Handler } from './ai/upscale3.js'
import { dewatermarkRoute as aiDewatermarkRoute, dewatermarkHandler as aiDewatermarkHandler } from './ai/dewatermark.js'
import { imgfilterToanimeRoute, imgfilterToanimeHandler } from './imgfilter/toanime.js'
import { imgfilterTobabiRoute, imgfilterTobabiHandler } from './imgfilter/tobabi.js'
import { imgfilterTobersamaRoute, imgfilterTobersamaHandler } from './imgfilter/tobersama.js'
import { imgfilterTobersama2Route, imgfilterTobersama2Handler } from './imgfilter/tobersama2.js'
import { imgfilterToblondeRoute, imgfilterToblondeHandler } from './imgfilter/toblonde.js'
import { imgfilterTobotakRoute, imgfilterTobotakHandler } from './imgfilter/tobotak.js'
import { imgfilterTobrewokRoute, imgfilterTobrewokHandler } from './imgfilter/tobrewok.js'
import { imgfilterTochibiRoute, imgfilterTochibiHandler } from './imgfilter/tochibi.js'
import { imgfilterTodprRoute, imgfilterTodprHandler } from './imgfilter/todpr.js'
import { imgfilterTodubaiRoute, imgfilterTodubaiHandler } from './imgfilter/todubai.js'
import { imgfilterTofiguraRoute, imgfilterTofiguraHandler } from './imgfilter/tofigura.js'
import { imgfilterTofigura2Route, imgfilterTofigura2Handler } from './imgfilter/tofigura2.js'
import { imgfilterTofigura3Route, imgfilterTofigura3Handler } from './imgfilter/tofigura3.js'
import { imgfilterToghibliRoute, imgfilterToghibliHandler } from './imgfilter/toghibli.js'
import { imgfilterToguraRoute, imgfilterToguraHandler } from './imgfilter/togura.js'
import { imgfilterTohijabRoute, imgfilterTohijabHandler } from './imgfilter/tohijab.js'
import { imgfilterTohitamRoute, imgfilterTohitamHandler } from './imgfilter/tohitam.js'
import { imgfilterTojapaneseRoute, imgfilterTojapaneseHandler } from './imgfilter/tojapanese.js'
import { imgfilterTojepangRoute, imgfilterTojepangHandler } from './imgfilter/tojepang.js'
import { imgfilterTokacamataRoute, imgfilterTokacamataHandler } from './imgfilter/tokacamata.js'
import { imgfilterTokambojaRoute, imgfilterTokambojaHandler } from './imgfilter/tokamboja.js'
import { imgfilterTolegoRoute, imgfilterTolegoHandler } from './imgfilter/tolego.js'
import { imgfilterToliquorRoute, imgfilterToliquorHandler } from './imgfilter/toliquor.js'
import { imgfilterTomaidRoute, imgfilterTomaidHandler } from './imgfilter/tomaid.js'
import { imgfilterTomanguRoute, imgfilterTomanguHandler } from './imgfilter/tomangu.js'
import { imgfilterTomayaRoute, imgfilterTomayaHandler } from './imgfilter/tomaya.js'
import { imgfilterTomekahRoute, imgfilterTomekahHandler } from './imgfilter/tomekah.js'
import { imgfilterTomirrorRoute, imgfilterTomirrorHandler } from './imgfilter/tomirror.js'
import { imgfilterTomoaiRoute, imgfilterTomoaiHandler } from './imgfilter/tomoai.js'
import { imgfilterTomonyetRoute, imgfilterTomonyetHandler } from './imgfilter/tomonyet.js'
import { imgfilterTopacarRoute, imgfilterTopacarHandler } from './imgfilter/topacar.js'
import { imgfilterTopacar2Route, imgfilterTopacar2Handler } from './imgfilter/topacar2.js'
import { imgfilterTopeciRoute, imgfilterTopeciHandler } from './imgfilter/topeci.js'
import { imgfilterTopejabatRoute, imgfilterTopejabatHandler } from './imgfilter/topejabat.js'
import { imgfilterTopiramidaRoute, imgfilterTopiramidaHandler } from './imgfilter/topiramida.js'
import { imgfilterTopolaroidRoute, imgfilterTopolaroidHandler } from './imgfilter/topolaroid.js'
import { imgfilterTopunkRoute, imgfilterTopunkHandler } from './imgfilter/topunk.js'
import { imgfilterToputihRoute, imgfilterToputihHandler } from './imgfilter/toputih.js'
import { imgfilterTorealRoute, imgfilterTorealHandler } from './imgfilter/toreal.js'
import { imgfilterTorobloxRoute, imgfilterTorobloxHandler } from './imgfilter/toroblox.js'
import { imgfilterTorohRoute, imgfilterTorohHandler } from './imgfilter/toroh.js'
import { imgfilterTosadRoute, imgfilterTosadHandler } from './imgfilter/tosad.js'
import { imgfilterTosatanRoute, imgfilterTosatanHandler } from './imgfilter/tosatan.js'
import { imgfilterTosdmtinggiRoute, imgfilterTosdmtinggiHandler } from './imgfilter/tosdmtinggi.js'
import { imgfilterTosexyRoute, imgfilterTosexyHandler } from './imgfilter/tosexy.js'
import { imgfilterTosingapuraRoute, imgfilterTosingapuraHandler } from './imgfilter/tosingapura.js'
import { imgfilterTostreetwearRoute, imgfilterTostreetwearHandler } from './imgfilter/tostreetwear.js'
import { imgfilterTotatoRoute, imgfilterTotatoHandler } from './imgfilter/totato.js'
import { imgfilterTotrainRoute, imgfilterTotrainHandler } from './imgfilter/totrain.js'
import { imgfilterTotuaRoute, imgfilterTotuaHandler } from './imgfilter/totua.js'
import { imgfilterToturkyRoute, imgfilterToturkyHandler } from './imgfilter/toturky.js'
import { imgfilterToundergroundRoute, imgfilterToundergroundHandler } from './imgfilter/tounderground.js'
import { imgfilterTovikingRoute, imgfilterTovikingHandler } from './imgfilter/toviking.js'
import { imgfilterTovintageRoute, imgfilterTovintageHandler } from './imgfilter/tovintage.js'
import { imgfilterTozombieRoute, imgfilterTozombieHandler } from './imgfilter/tozombie.js'

/* Tambah endpoint bawaan baru cukup di sini: otomatis terdaftar, masuk /docs, dan tampil di dashboard admin. */
const BUILTIN = [
    [statsRoute, statsHandler],
    [premiumPingRoute, premiumPingHandler],
    [tiktokRoute, tiktokHandler],
    [downloaderInstagramRoute, downloaderInstagramHandler],
    [downloaderYtmp3Route, downloaderYtmp3Handler],
    [downloaderYtmp4Route, downloaderYtmp4Handler],
    [downloaderAioRoute, downloaderAioHandler],
    [downloaderApplemusicRoute, downloaderApplemusicHandler],
    [downloaderCapcutRoute, downloaderCapcutHandler],
    [downloaderFacebookRoute, downloaderFacebookHandler],
    [downloaderGithubRoute, downloaderGithubHandler],
    [downloaderGdriveRoute, downloaderGdriveHandler],
    [downloaderMediafireRoute, downloaderMediafireHandler],
    [downloaderPinterestRoute, downloaderPinterestHandler],
    [downloaderSpotifyRoute, downloaderSpotifyHandler],
    [downloaderTwitterRoute, downloaderTwitterHandler],
    [aiClaudeRoute, aiClaudeHandler],
    [aiCopilotRoute, aiCopilotHandler],
    [uploaderArvoRoute, uploaderArvoHandler],
    [aiEpsilonRoute, aiEpsilonHandler],
    [aiFluxRoute, aiFluxHandler],
    [aiGeminiRoute, aiGeminiHandler],
    [aiJeevesRoute, aiJeevesHandler],
    [aiMonicaRoute, aiMonicaHandler],
    [aiMuslimRoute, aiMuslimHandler],
    [aiPowerbrainRoute, aiPowerbrainHandler],
    [aiPublicRoute, aiPublicHandler],
    [aiSologoRoute, aiSologoHandler],
    [makerAttpRoute, makerAttpHandler],
    [makerBratRoute, makerBratHandler],
    [makerBratanimeRoute, makerBratanimeHandler],
    [makerBrathdRoute, makerBrathdHandler],
    [makerBratvidRoute, makerBratvidHandler],
    [makerBratvidhdRoute, makerBratvidhdHandler],
    [makerCodesnapRoute, makerCodesnapHandler],
    [makerIpqcRoute, makerIpqcHandler],
    [makerIpqcv2Route, makerIpqcv2Handler],
    [makerQcRoute, makerQcHandler],
    [uploaderAceimgRoute, uploaderAceimgHandler],
    [uploaderAisenseRoute, uploaderAisenseHandler],
    [uploaderNekohimeRoute, uploaderNekohimeHandler],
    [uploaderPicsurfRoute, uploaderPicsurfHandler],
    [uploaderQuaxRoute, uploaderQuaxHandler],
    [uploaderTop4topRoute, uploaderTop4topHandler],
    [uploaderVideyRoute, uploaderVideyHandler],
    [aiSimiRoute, aiSimiHandler],
    [aiAsyntaiRoute, aiAsyntaiHandler],
    [aiUpscaleRoute, aiUpscaleHandler],
    [aiUpscale2Route, aiUpscale2Handler],
    [aiUpscale3Route, aiUpscale3Handler],
    [aiDewatermarkRoute, aiDewatermarkHandler],
    [imgfilterToanimeRoute, imgfilterToanimeHandler],
    [imgfilterTobabiRoute, imgfilterTobabiHandler],
    [imgfilterTobersamaRoute, imgfilterTobersamaHandler],
    [imgfilterTobersama2Route, imgfilterTobersama2Handler],
    [imgfilterToblondeRoute, imgfilterToblondeHandler],
    [imgfilterTobotakRoute, imgfilterTobotakHandler],
    [imgfilterTobrewokRoute, imgfilterTobrewokHandler],
    [imgfilterTochibiRoute, imgfilterTochibiHandler],
    [imgfilterTodprRoute, imgfilterTodprHandler],
    [imgfilterTodubaiRoute, imgfilterTodubaiHandler],
    [imgfilterTofiguraRoute, imgfilterTofiguraHandler],
    [imgfilterTofigura2Route, imgfilterTofigura2Handler],
    [imgfilterTofigura3Route, imgfilterTofigura3Handler],
    [imgfilterToghibliRoute, imgfilterToghibliHandler],
    [imgfilterToguraRoute, imgfilterToguraHandler],
    [imgfilterTohijabRoute, imgfilterTohijabHandler],
    [imgfilterTohitamRoute, imgfilterTohitamHandler],
    [imgfilterTojapaneseRoute, imgfilterTojapaneseHandler],
    [imgfilterTojepangRoute, imgfilterTojepangHandler],
    [imgfilterTokacamataRoute, imgfilterTokacamataHandler],
    [imgfilterTokambojaRoute, imgfilterTokambojaHandler],
    [imgfilterTolegoRoute, imgfilterTolegoHandler],
    [imgfilterToliquorRoute, imgfilterToliquorHandler],
    [imgfilterTomaidRoute, imgfilterTomaidHandler],
    [imgfilterTomanguRoute, imgfilterTomanguHandler],
    [imgfilterTomayaRoute, imgfilterTomayaHandler],
    [imgfilterTomekahRoute, imgfilterTomekahHandler],
    [imgfilterTomirrorRoute, imgfilterTomirrorHandler],
    [imgfilterTomoaiRoute, imgfilterTomoaiHandler],
    [imgfilterTomonyetRoute, imgfilterTomonyetHandler],
    [imgfilterTopacarRoute, imgfilterTopacarHandler],
    [imgfilterTopacar2Route, imgfilterTopacar2Handler],
    [imgfilterTopeciRoute, imgfilterTopeciHandler],
    [imgfilterTopejabatRoute, imgfilterTopejabatHandler],
    [imgfilterTopiramidaRoute, imgfilterTopiramidaHandler],
    [imgfilterTopolaroidRoute, imgfilterTopolaroidHandler],
    [imgfilterTopunkRoute, imgfilterTopunkHandler],
    [imgfilterToputihRoute, imgfilterToputihHandler],
    [imgfilterTorealRoute, imgfilterTorealHandler],
    [imgfilterTorobloxRoute, imgfilterTorobloxHandler],
    [imgfilterTorohRoute, imgfilterTorohHandler],
    [imgfilterTosadRoute, imgfilterTosadHandler],
    [imgfilterTosatanRoute, imgfilterTosatanHandler],
    [imgfilterTosdmtinggiRoute, imgfilterTosdmtinggiHandler],
    [imgfilterTosexyRoute, imgfilterTosexyHandler],
    [imgfilterTosingapuraRoute, imgfilterTosingapuraHandler],
    [imgfilterTostreetwearRoute, imgfilterTostreetwearHandler],
    [imgfilterTotatoRoute, imgfilterTotatoHandler],
    [imgfilterTotrainRoute, imgfilterTotrainHandler],
    [imgfilterTotuaRoute, imgfilterTotuaHandler],
    [imgfilterToturkyRoute, imgfilterToturkyHandler],
    [imgfilterToundergroundRoute, imgfilterToundergroundHandler],
    [imgfilterTovikingRoute, imgfilterTovikingHandler],
    [imgfilterTovintageRoute, imgfilterTovintageHandler],
    [imgfilterTozombieRoute, imgfilterTozombieHandler],
]

export const BUILTIN_PATHS = BUILTIN.map(([r]) => r.path)

export const setupRoutes = (app) => {
    for (const [route, handler] of BUILTIN) register(app, route, handler)
}

/* Example dari generator OpenAPI resmi (cadangan). Dokumen dibuat sekali per isolate dari semua route bawaan; kalau pembacaan langsung
 * dari skema zod tidak menemukan example (mis. metadata hilang karena field dibungkus), nilainya diambil dari sini. Gagal = peta kosong. */
let docExamples = null
const specExamples = () => {
    if (docExamples) return docExamples
    docExamples = {}
    try {
        const tmp = new OpenAPIHono()
        for (const [route] of BUILTIN) { try { tmp.openapi(route, () => {}) } catch (e) { console.error('[Example] route dilewati:', route.path, e?.message || e) } }
        const info = { title: 'arvo', version: '1' }
        let doc
        try { doc = tmp.getOpenAPI31Document({ openapi: '3.1.0', info }) } catch { doc = tmp.getOpenAPIDocument({ openapi: '3.0.0', info }) }
        docExamples = examplesFromDoc(doc)
    } catch (e) { console.error('[Example] gagal membangun dokumen OpenAPI:', e?.message || e) }
    return docExamples
}

/* Daftar input (query/body) dibaca dari skema zod pada createRoute, supaya Playground menampilkan kolom inputnya dengan contoh nilainya
 * (mis. "halo apa kabar", bukan teks "string"). Aman: gagal baca = tanpa input / tanpa contoh. */
const fieldsOf = (schema, where, path) => {
    try {
        const shape = schema && schema.shape
        if (!shape) return []
        return Object.entries(shape).map(([name, f]) => {
            let example = exampleOf(f, z.toJSONSchema)
            if (example === undefined || example === null || example === '') example = specExamples()[`${path}|${where}|${name}`] ?? ''
            let required = true
            try { required = !f.safeParse(undefined).success } catch {}
            return { name, in: where, required, example: String(example ?? '') }
        })
    } catch { return [] }
}
/* Endpoint dengan 'x-form' (unggah file) memakai input form (multipart) sebagai ganti body JSON di Playground. */
const formOf = (r) => (r['x-form'] || []).map((f) => ({ name: f.name, in: 'form', type: f.type || 'text', required: !!f.required, example: String(f.example ?? '') }))
const inputsOf = (r) => [...fieldsOf(r.request && r.request.query, 'query', r.path), ...(r['x-form'] ? formOf(r) : fieldsOf(r.request?.body?.content?.['application/json']?.schema, 'body', r.path))]

/* Ringkasan endpoint bawaan untuk dashboard admin (/api/admin/builtin). Hasilnya tetap selama kode yang sama berjalan (membaca skema zod itu mahal), jadi dihitung sekali per isolate. Pemanggil wajib membuat salinan sebelum mengubah. */
let infoMemo = null
export const builtinInfo = () => (infoMemo ||= BUILTIN.map(([r]) => ({
    path: r.path,
    method: String(r.method).toUpperCase(),
    name: r.summary || r.path.replace(/^\/api\//, ''),
    category: (r.tags && r.tags[0]) || 'bawaan',
    description: r.description || '',
    access: r['x-access'] || (r['x-premium'] ? 'premium' : 'free'),
    status: r['x-status'] === 'OFFLINE' ? 'offline' : 'online',
    inputs: inputsOf(r),
    builtin: true,
})))
