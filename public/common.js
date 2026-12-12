/* Tandai tab ini sudah pernah membuka situs, dipakai beranda (index.html) untuk tahu navigasi dari halaman lain di situs tanpa bergantung pada document.referrer. */
try { sessionStorage.setItem('arvo_nav', '1') } catch {}
const $ = (s, r = document) => r.querySelector(s)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
const fmtDate = (t) => (t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Permanen')
const api = async (path, opt = {}) => {
  let r
  try { r = await fetch('/api' + path, { credentials: 'same-origin', signal: AbortSignal.timeout(25000), ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) } }) }
  catch (e) { throw new Error(e.name === 'TimeoutError' ? 'Server tidak merespons (timeout 25 detik).' : 'Tidak bisa menghubungi server.') }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error((j.message || 'Terjadi kesalahan') + (j.detail ? '\n' + j.detail : '')), { status: r.status })
  return j
}
const put = (path, data, method = 'PUT') => api(path, { method, body: JSON.stringify(data) })
const copy = (t, b) => navigator.clipboard.writeText(t).then(() => { const sp = b.querySelector('span'); if (sp) { const o = sp.textContent; sp.textContent = 'Tersalin'; b.classList.add('copied'); setTimeout(() => { sp.textContent = o; b.classList.remove('copied') }, 1500) } else if (b.querySelector('svg')) { b.classList.add('copied'); setTimeout(() => b.classList.remove('copied'), 1500) } else { const o = b.textContent; b.textContent = 'Tersalin'; setTimeout(() => (b.textContent = o), 1500) } })
const say = (el, t, bad) => { el.textContent = t; el.className = 'msg' + (bad ? ' err' : '') }

const root = document.documentElement
root.dataset.theme = localStorage.getItem('theme') || (root.dataset.skin === 'mono' ? 'light' : 'dark')   // Monochrome: bawaan terang

/* Warna bar atas browser (Chrome Android, Safari, PWA) mengikuti tema situs: gelap = hitam, terang = putih keabu (sama dengan --bg). Ganti '#f4f6fb' jadi '#ffffff' kalau mau putih murni. */
const BAR_COLOR = { dark: '#0d1016', light: '#f4f6fb' }
const BAR_MONO = { dark: '#000000', light: '#ffffff' }   // tema Monochrome
const paintBar = () => {
  let m = document.querySelector('meta[name="theme-color"]')
  if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m) }
  const bc = root.dataset.skin === 'mono' ? BAR_MONO : BAR_COLOR
  m.content = bc[root.dataset.theme] || bc.dark
}
paintBar()
root.classList.add('js')

/* ---------- skala tampilan situs (diatur admin di Dashboard Admin > Tampilan) ----------
 * HP: lewat meta viewport (seluruh tata letak ikut, termasuk elemen fixed). Desktop: lewat CSS zoom.
 * Di iframe pratinjau admin, skala dikirim lewat postMessage dan dipakai sebagai zoom. */
const ZOOM = () => parseFloat(root.style.zoom) || 1
const IS_MOB = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 820
const clampScale = (v) => { v = Number(v); return Number.isFinite(v) ? Math.min(130, Math.max(70, Math.round(v))) : 100 }
const applyScale = (cfg) => {
  const s = clampScale(IS_MOB ? cfg.m : cfg.d) / 100
  if (IS_MOB) {
    const vp = document.querySelector('meta[name=viewport]'); if (!vp) return
    vp.content = s === 1 ? 'width=device-width, initial-scale=1' : `width=${Math.round(Math.min(screen.width, screen.height) / s)}, initial-scale=${s}`
  } else root.style.zoom = s === 1 ? '' : s
}
if (self === top) {
  try { applyScale(JSON.parse(localStorage.getItem('uiscale')) || {}) } catch {}
  fetch('/api/ui', { cache: 'no-store' }).then((r) => r.json()).then((c) => {
    const cfg = { d: clampScale(c.scale), m: clampScale(c.scale_mobile) }
    try { localStorage.setItem('uiscale', JSON.stringify(cfg)) } catch {}
    applyScale(cfg)
    /* tema situs (Liquid Glass / Monochrome): kalau admin menggantinya, simpan lalu muat ulang SEKALI supaya CSS/JS yang tepat dipakai */
    const skin = c.theme === 'mono' ? 'mono' : 'glass'
    try { if (localStorage.getItem('skin') !== skin) { localStorage.setItem('skin', skin); if ((root.dataset.skin || 'glass') !== skin) location.reload() } } catch {}
  }).catch(() => {})
} else {
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.arvoScale) root.style.zoom = clampScale(e.data.arvoScale) / 100 === 1 ? '' : clampScale(e.data.arvoScale) / 100 })
}

/* Logo Arvo (huruf A + R) hasil tracing logo asli ke vektor. Sama dengan /logo.svg; fill=currentColor supaya ikut warna tile. */
const LOGO_PATH = 'M40.6 0.5L0.1 70.9L14.2 70.9L40.5 25.6L41.7 27.3L56.0 27.3ZM49.3 0.0L56.4 12.5L85.2 12.4L85.5 12.9L72.7 34.9L43.4 34.9L36.3 47.3L53.1 47.4L66.8 70.9L81.1 70.9L67.9 47.5L80.1 47.2L100.0 12.4L92.8 0.0Z'
/* Versi animasi untuk header: A + R dipecah dua path supaya digambar bergantian (garis -> terisi -> berkilau -> ulang) */
const LOGO_AN = `<svg viewBox="-4 -4 108 78.9" aria-hidden="true"><defs><clipPath id="lgc"><path d="${LOGO_PATH.split('ZM')[0]}Z"/><path d="M${LOGO_PATH.split('ZM')[1]}"/></clipPath></defs><path class="lg-p a" pathLength="1" d="${LOGO_PATH.split('ZM')[0]}Z"/><path class="lg-p r" pathLength="1" d="M${LOGO_PATH.split('ZM')[1]}"/><g clip-path="url(#lgc)"><rect class="lg-s" x="0" y="-10" width="16" height="92"/></g></svg>`
const LOGO = `<svg viewBox="0 0 100 70.9" aria-hidden="true"><path d="${LOGO_PATH}"/></svg>`

/* Muncul halus saat di-scroll. Tandai elemen dengan class "rv" lalu panggil reveal(). */
const revealIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) {
    const el = e.target, wait = 1100 + (+el.style.getPropertyValue('--i') || 0) * 70
    el.classList.add('in'); revealIO.unobserve(el)
    setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--i') }, wait)
  }
}), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null
const reveal = (scope = document) => scope.querySelectorAll('.rv:not(.in)').forEach((el, i) => {
  if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', i % 6)
  revealIO ? revealIO.observe(el) : el.classList.add('in')
})

/* Tautan & logo sosial (dipakai drawer menu dan popup sambutan) */
const WA_LINK = 'https://whatsapp.com/channel/0029Vb76SfPDzgTBlh5Tn70I'
const IG_LINK = 'https://www.instagram.com/brzee_.sky'
const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'
const IG_SHAPES = '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor"/>'

const NI = {
  upload: '<path d="M12 14.4V3.8M8.4 7.3 12 3.7l3.6 3.6"/><path d="M8.3 9.6h-.7A2.6 2.6 0 0 0 5 12.2v6.2A2.6 2.6 0 0 0 7.6 21h8.8a2.6 2.6 0 0 0 2.6-2.6v-6.2a2.6 2.6 0 0 0-2.6-2.6h-.7"/>',
  bag: '<path d="M6.3 8.3h11.4a1.4 1.4 0 0 1 1.4 1.5l-.8 8.5a2.6 2.6 0 0 1-2.6 2.4H8.3a2.6 2.6 0 0 1-2.6-2.4l-.8-8.5a1.4 1.4 0 0 1 1.4-1.5z"/><path d="M8.7 10.4V7.3a3.3 3.3 0 0 1 6.6 0v3.1"/>', list: '<path d="M9.6 7h10M9.6 12h10M9.6 17h10"/><circle cx="5.2" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="5.2" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="5.2" cy="17" r="1" fill="currentColor" stroke="none"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10.3 8.7v6.6a.5.5 0 0 0 .8.4l5-3.3a.5.5 0 0 0 0-.8l-5-3.3a.5.5 0 0 0-.8.4z" fill="currentColor"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.7a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2.1-2.5 3.8"/><circle cx="12" cy="17" r=".95" fill="currentColor" stroke="none"/>',
  login: '<path d="M14 4.6h3.6A2.4 2.4 0 0 1 20 7v10a2.4 2.4 0 0 1-2.4 2.4H14"/><path d="m10.4 16.2 4.2-4.2-4.2-4.2M14.6 12H4"/>', chev: '<path d="m9.5 5.8 6.2 6.2-6.2 6.2"/>',
  menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>', sun: '<circle cx="12" cy="12" r="4.1"/><path d="M12 3v1.9M12 19.1V21M3 12h1.9M19.1 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3"/>',
  moon: '<path d="M20 14.1A8.3 8.3 0 0 1 9.9 4a8.3 8.3 0 1 0 10.1 10.1z"/>', shield: '<path d="m12 3.2-6.4 2.5a1.5 1.5 0 0 0-1 1.4v4.7c0 4.2 2.8 7.1 7.4 9 4.6-1.9 7.4-4.8 7.4-9V7.1a1.5 1.5 0 0 0-1-1.4z"/>',
  logout: '<path d="M10 4.6H7.4A2.4 2.4 0 0 0 5 7v10a2.4 2.4 0 0 0 2.4 2.4H10"/><path d="m15.2 8 4 4-4 4M19.2 12H9.8"/>',
  user: '<circle cx="12" cy="8.2" r="3.7"/><path d="M5 19.6c.5-3.3 3.3-5.3 7-5.3s6.5 2 7 5.3"/>',
  home: '<path d="M4.4 11.1 11 4.8a1.4 1.4 0 0 1 2 0l6.6 6.3"/><path d="M6.2 9.6v8.4a2 2 0 0 0 2 2h2.4v-4.7h2.8V20h2.4a2 2 0 0 0 2-2V9.6"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="m15.9 8.1-2.1 5.7-5.7 2.1 2.1-5.7z"/>',
  code: '<path d="m8.4 7.7-4.3 4.3 4.3 4.3M15.6 7.7l4.3 4.3-4.3 4.3M13.4 5.8l-2.8 12.4"/>', grid: '<rect x="4" y="4" width="6.8" height="6.8" rx="2.2"/><rect x="13.2" y="4" width="6.8" height="6.8" rx="2.2"/><rect x="4" y="13.2" width="6.8" height="6.8" rx="2.2"/><rect x="13.2" y="13.2" width="6.8" height="6.8" rx="2.2"/>', check: '<path d="m5.2 12.8 4.3 4.3 9.3-9.5"/>', up: '<path d="m6 14.8 6-6 6 6"/>',
  tool: '<path d="M14.6 5.9a4.2 4.2 0 0 0-5.2 5.2l-5 5a1.9 1.9 0 0 0 2.7 2.7l5-5a4.2 4.2 0 0 0 5.2-5.2l-2.6 2.5-2.3-.4-.4-2.3z"/>', bolt: '<path d="M13.2 3.4 6 13a.6.6 0 0 0 .5 1h4.3l-.9 6 7.2-9.6a.6.6 0 0 0-.5-1h-4.3z"/>', msg: '<path d="M12 4.4c4.6 0 8 2.8 8 6.6s-3.4 6.6-8 6.6c-.9 0-1.8-.1-2.6-.3l-3.5 2a.4.4 0 0 1-.6-.4l.7-3C4.8 14.6 4 12.9 4 11c0-3.8 3.4-6.6 8-6.6z"/>', trend: '<path d="m4 16.5 5-5.3 3.6 3.2L20 6.8"/><path d="M15.3 6.8H20v4.7"/>',
}
Object.assign(NI, {
  server: '<rect x="4" y="4.3" width="16" height="6.7" rx="2.4"/><rect x="4" y="13" width="16" height="6.7" rx="2.4"/><circle cx="8" cy="7.65" r=".95" fill="currentColor" stroke="none"/><circle cx="8" cy="16.35" r=".95" fill="currentColor" stroke="none"/>',
  key: '<circle cx="8" cy="15.7" r="3.9"/><path d="m10.8 12.9 8-8M16.2 7.5l2.5 2.5M13.8 9.9l1.9 1.9"/>',
  cog: '<circle cx="12" cy="12" r="3.1"/><path d="M10.2 3.6h3.6l.5 2.1c.5.2.9.4 1.3.7l2-.7 1.8 3.1-1.5 1.5c.1.5.1.9 0 1.4l1.5 1.5-1.8 3.1-2-.7c-.4.3-.8.5-1.3.7l-.5 2.1h-3.6l-.5-2.1c-.5-.2-.9-.4-1.3-.7l-2 .7-1.8-3.1 1.5-1.5a4.600 4.600 0 0 1 0-1.4L4.600 8.800l1.800-3.100 2 .7c.4-.3.8-.5 1.300-.7z"/>',
  userc: '<circle cx="9.6" cy="8.3" r="3.6"/><path d="M3.4 19.5c.5-3.2 3-5.100 6.200-5.100M17.500 9v6M14.500 12h6"/>',
  shieldk: '<path d="m12 3.2-6.4 2.5a1.5 1.5 0 0 0-1 1.4v4.7c0 4.2 2.8 7.1 7.4 9 4.6-1.9 7.4-4.8 7.4-9V7.1a1.5 1.5 0 0 0-1-1.4z"/><path d="m9 12 2.2 2.2L15.200 10"/>',
  bars: '<path d="M6 19.5v-5M12 19.5V8.5M18 19.5v-10"/><path d="M3.500 19.500h17"/>',
  star: '<path d="m12 3.6 2.5 5.200 5.700.8-4.200 4 1 5.700-5-2.700-5 2.700 1-5.700-4.200-4 5.700-.8z"/>',
  palette: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.200 0 1.800-.9 1.500-1.900-.3-1 .4-2 1.500-2H17a3.500 3.500 0 0 0 3.500-3.500C20.500 7 16.700 3.500 12 3.500z"/><circle cx="7.800" cy="11.500" r="1" fill="currentColor" stroke="none"/><circle cx="10.200" cy="7.600" r="1" fill="currentColor" stroke="none"/><circle cx="14.600" cy="7.800" r="1" fill="currentColor" stroke="none"/>',
  copy: '<rect x="8.600" y="8.600" width="11.400" height="11.400" rx="2.800"/><path d="M15.400 8.600V7.400A2.900 2.900 0 0 0 12.500 4.500H7.400A2.900 2.900 0 0 0 4.500 7.400v5.100a2.900 2.900 0 0 0 2.900 2.900h1.200"/>',
})
Object.assign(NI, {   /* gaya SF Symbols: glyph solid berujung bulat */
  home: '<path d="M12 3.1 3.5 10a1.1 1.1 0 0 0-.4.8V19a2 2 0 0 0 2 2h4.2v-5.3c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1V21h4.2a2 2 0 0 0 2-2v-8.200a1.100 1.100 0 0 0-.4-.8z" fill="currentColor" stroke="none"/>',
  grid: '<rect x="3.4" y="3.4" width="7.400" height="7.400" rx="2.300" fill="currentColor" stroke="none"/><rect x="3.4" y="13.2" width="7.400" height="7.400" rx="2.300" fill="currentColor" stroke="none"/><rect x="13.2" y="3.4" width="7.400" height="7.400" rx="2.300" fill="currentColor" stroke="none"/><rect x="13.2" y="13.2" width="7.400" height="7.400" rx="2.300" fill="currentColor" stroke="none"/>',
  bag: '<path d="M6.200 8h11.600a1.300 1.300 0 0 1 1.300 1.400l-.8 9a2.600 2.600 0 0 1-2.600 2.400H8.300a2.600 2.600 0 0 1-2.600-2.400l-.8-9A1.300 1.300 0 0 1 6.200 8z" fill="currentColor" stroke="none"/><path d="M8.800 9.800V7.600a3.200 3.200 0 0 1 6.400 0v2.200" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/>',
  list: '<circle cx="5" cy="7" r="1.400" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.400" fill="currentColor" stroke="none"/><circle cx="5" cy="17" r="1.400" fill="currentColor" stroke="none"/><path d="M9.500 7h10M9.500 12h10M9.500 17h10" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>',
  help: '<path d="M9 9.300a3.100 3.100 0 1 1 4.700 2.700c-1 .6-1.700 1.200-1.700 2.400" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="12" cy="18" r="1.300" fill="currentColor" stroke="none"/>',
  play: '<path d="M8.200 5.600v12.800c0 .8.900 1.300 1.600.9l10-6.400a1.050 1.050 0 0 0 0-1.800l-10-6.400c-.7-.4-1.600.1-1.600.9z" fill="currentColor" stroke="none"/>',
  bolt: '<path d="M13.300 2.500 5.200 13.200a.8.8 0 0 0 .6 1.300h4.300l-.9 6.100a.5.5 0 0 0 .9.400l8.200-10.800a.8.8 0 0 0-.6-1.300h-4.200l.9-5.800a.5.5 0 0 0-.9-.4z" fill="currentColor" stroke="none"/>',
  star: '<path d="M12 2.900a.9.9 0 0 1 .8.5l2.400 5 5.400.8a.9.9 0 0 1 .5 1.500l-3.900 3.900.9 5.500a.9.9 0 0 1-1.300.9L12 18.400l-4.800 2.600a.9.9 0 0 1-1.300-.9l.9-5.500-3.900-3.900a.9.9 0 0 1 .5-1.500l5.400-.8 2.400-5a.9.9 0 0 1 .8-.5z" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 2.800 5.600 5.300a1.600 1.600 0 0 0-1 1.500v4.800c0 4.200 2.800 7.300 7.200 9.400.1.1.3.1.4 0 4.400-2.100 7.200-5.200 7.200-9.400V6.800a1.600 1.600 0 0 0-1-1.500z" fill="currentColor" stroke="none"/>',
  shieldk: '<path fill-rule="evenodd" d="M12 2.800 5.600 5.300a1.600 1.600 0 0 0-1 1.500v4.800c0 4.200 2.800 7.300 7.200 9.400.1.1.3.1.4 0 4.400-2.100 7.200-5.200 7.200-9.400V6.800a1.600 1.600 0 0 0-1-1.500zm3.300 5.700a.9.9 0 0 1 0 1.300l-4.200 4.300a.9.9 0 0 1-1.300 0L7.700 12.200a.9.9 0 1 1 1.300-1.300l1.400 1.400 3.600-3.800a.9.9 0 0 1 1.300 0z" fill="currentColor" stroke="none"/>',
  user: '<circle cx="12" cy="7.800" r="4" fill="currentColor" stroke="none"/><path d="M4.200 19.200c0-3.300 3.500-5.500 7.800-5.500s7.800 2.200 7.800 5.500c0 .9-.7 1.600-1.600 1.600H5.800c-.9 0-1.600-.7-1.600-1.600z" fill="currentColor" stroke="none"/>',
  userc: '<circle cx="9.400" cy="7.800" r="3.700" fill="currentColor" stroke="none"/><path d="M2.600 19c0-3.100 3.100-5 6.800-5s6.800 1.900 6.800 5c0 .8-.6 1.400-1.400 1.400H4c-.8 0-1.400-.6-1.400-1.400z" fill="currentColor" stroke="none"/><path d="M19 8.200v6M16 11.200h6" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round"/>',
  cog: '<path fill-rule="evenodd" d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 4.300a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400z" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(0 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(45 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(90 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(135 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(180 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(225 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(270 12 12)" fill="currentColor" stroke="none"/><rect x="10.6" y="2.3" width="2.8" height="4.2" rx="1.2" transform="rotate(315 12 12)" fill="currentColor" stroke="none"/>',
  msg: '<path d="M12 3.800c4.800 0 8.500 2.900 8.500 7s-3.700 7-8.500 7c-.8 0-1.600-.1-2.300-.3l-3.300 2a.5.5 0 0 1-.7-.5l.6-2.800c-1.800-1.300-2.800-3-2.800-4.900 0-4.100 3.700-7 8.500-7z" fill="currentColor" stroke="none"/>',
  server: '<rect x="3.500" y="4" width="17" height="7" rx="2.500" fill="currentColor" stroke="none"/><rect x="3.500" y="13" width="17" height="7" rx="2.500" fill="currentColor" stroke="none"/><circle cx="7.600" cy="7.500" r="1.050" fill="#000" fill-opacity=".32" stroke="none"/><circle cx="7.600" cy="16.500" r="1.050" fill="#000" fill-opacity=".32" stroke="none"/>',
  key: '<path fill-rule="evenodd" d="M8.200 10.300a4.900 4.900 0 1 0 0 9.800 4.900 4.900 0 0 0 0-9.800zm-.1 3.100a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z" fill="currentColor" stroke="none"/><path d="m11.700 12.500 7-7M16.600 7.600l2.300 2.300" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>',
  palette: '<path d="M12 3.400a8.600 8.600 0 1 0 0 17.200c1.300 0 1.900-.9 1.600-2-.3-1 .4-2 1.500-2H17a3.600 3.600 0 0 0 3.600-3.600C20.600 7 16.800 3.400 12 3.400z" fill="currentColor" stroke="none"/><circle cx="7.700" cy="11.600" r="1.100" fill="#000" fill-opacity=".32" stroke="none"/><circle cx="10.200" cy="7.600" r="1.100" fill="#000" fill-opacity=".32" stroke="none"/><circle cx="14.700" cy="7.800" r="1.100" fill="#000" fill-opacity=".32" stroke="none"/>',
  compass: '<path fill-rule="evenodd" d="M12 2.800a9.200 9.200 0 1 0 0 18.400 9.200 9.200 0 0 0 0-18.400zm3.700 5.500-2.100 5.400-5.400 2.100 2.100-5.400z" fill="currentColor" stroke="none"/>',
  bars: '<rect x="4.200" y="12" width="4" height="8" rx="1.400" fill="currentColor" stroke="none"/><rect x="10" y="5.500" width="4" height="14.500" rx="1.400" fill="currentColor" stroke="none"/><rect x="15.800" y="9" width="4" height="11" rx="1.400" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4.400" fill="currentColor" stroke="none"/><path d="M12 2.800v1.900M12 19.300v1.900M2.800 12h1.900M19.300 12h1.900M5.500 5.500l1.300 1.300M17.200 17.200l1.300 1.300M5.500 18.500l1.300-1.300M17.200 6.800l1.300-1.300" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  moon: '<path d="M20.300 14.300A8.400 8.400 0 0 1 9.700 3.700a.7.7 0 0 0-.9-.8 9.300 9.300 0 1 0 12.300 12.300.7.7 0 0 0-.8-.9z" fill="currentColor" stroke="none"/>',
})
const ni = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true" data-n="${n}">${NI[n]}</svg>`
const DR_GROUPS = [   /* [judul grup, ikon, [[href, label, ikon], ...]] */
  ['Utama', 'compass', [['/', 'Beranda', 'home'], ['/dashboard.html', 'Dashboard', 'grid'], ['/pricing', 'Paket', 'bag'], ['/#cara', 'Cara kerja', 'list'], ['/#faq', 'FAQ', 'help']]],
  ['Developer', 'code', [['/playground.html', 'Playground', 'play']]],
  ['Tools', 'tool', [['/am', 'Aktivasi AM', 'bolt'], ['/uploader', 'Uploader', 'upload'], ['/netflix', 'Netflix Token Generator', 'key'], ['/smm', 'Layanan SMM', 'trend'], ['/otp', 'Layanan OTP', 'msg'], ['/pterodactyl', 'Panel Pterodactyl', 'server']]],
]
const LINKS = [['/dashboard.html', 'Dashboard', 'grid'], ['/pricing', 'Paket', 'bag'], ['/#cara', 'Cara kerja', 'list'], ['/playground.html', 'Playground', 'play'], ['/am', 'Aktivasi AM', 'bolt'], ['/uploader', 'Uploader', 'upload'], ['/netflix', 'Netflix Token', 'key'], ['/smm', 'Layanan SMM', 'trend'], ['/otp', 'Layanan OTP', 'msg'], ['/#faq', 'FAQ', 'help']]

/* header & footer dipakai semua halaman */
document.body.insertAdjacentHTML('afterbegin', `<header class="nav"><div class="wrap nav-in">
  <button id="mbtn" class="nb mbtn" aria-label="Buka menu" aria-expanded="false" aria-controls="dr"><svg viewBox="0 0 24 24" class="burger" aria-hidden="true"><path class="b1" d="M4 6h16"/><path class="b2" d="M4 12h16"/><path class="b3" d="M4 18h16"/></svg></button>
  <a class="brand" href="/"><span class="logo logo-an">${LOGO_AN}</span>Arvo</a>
  <nav class="links">${LINKS.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <span class="sp"></span>
  <span id="navr" class="navr"></span>
  <button id="theme" class="nb" aria-label="Ganti tema"></button></div></header>`)
/* ---------- footer: brand, deskripsi, ikon sosial, kolom tautan. Isinya diatur admin (Admin > Konten Dashboard > Footer) ---------- */
const TG_PATH = 'M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z'
const ftIcon = (name, url) => {
  const k = (name + ' ' + url).toLowerCase()
  if (/whatsapp|wa\.me/.test(k)) return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${WA_PATH}"/></svg>`
  if (/instagram/.test(k)) return `<svg viewBox="0 0 24 24" aria-hidden="true">${IG_SHAPES}</svg>`
  if (/telegram|t\.me/.test(k)) return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${TG_PATH}"/></svg>`
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
}
const ftHref = (v) => { const ext = /^https?:\/\//i.test(v) && new URL(v).origin !== location.origin; return `href="${esc(v)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}` }
const drawFooter = (f) => {
  const el = $('#ftmain'); if (!el) return
  const groups = (f.groups || []).filter((g) => g.links && g.links.length)
  el.innerHTML = `<div class="ft-brand"><a class="brand" href="/"><span class="logo"><svg viewBox="-4 -4 108 78.9" aria-hidden="true"><path fill="#fff" d="${LOGO_PATH}"/></svg></span>Arvo</a>
      ${f.desc ? `<p>${esc(f.desc)}</p>` : ''}
      ${(f.social || []).length ? `<div class="ft-soc">${f.social.map((x) => `<a class="ft-ic" ${ftHref(x.value)} title="${esc(x.name)}" aria-label="${esc(x.name)}">${ftIcon(x.name, x.value)}</a>`).join('')}</div>` : ''}</div>
    ${groups.map((g) => `<nav class="ft-col" aria-label="${esc(g.title)}"><h4>${esc(g.title)}</h4>${g.links.map((x) => `<a ${ftHref(x.value)}>${esc(x.name)}</a>`).join('')}</nav>`).join('')}`
}
if (!/^\/admin/.test(location.pathname)) {
  const st = document.createElement('style'); st.id = 'ft-css'
  st.textContent = `.ft{border-top:1px solid var(--line);margin-top:40px;padding:36px 0 0;color:var(--mut);font-size:14px}
.ft-main{display:grid;gap:30px;grid-template-columns:1.6fr 1fr 1fr}
.ft-brand .brand{display:inline-flex;align-items:center;gap:12px;font-size:19px;color:var(--tx)}
.ft-brand .logo{width:36px;height:36px;border-radius:10px}.ft-brand .logo svg{width:70%}
.ft-brand p{margin:14px 0 0;max-width:420px;line-height:1.7}
.ft-soc{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}
.ft-ic{width:44px;height:44px;border:1px solid var(--line);border-radius:12px;display:grid;place-items:center;color:var(--mut);transition:color .2s,border-color .2s,background-color .2s,transform .2s}
.ft-ic svg{width:21px;height:21px}
.ft-ic:hover{color:var(--tx);border-color:color-mix(in srgb,var(--ac) 55%,var(--line));background:color-mix(in srgb,var(--ac) 8%,transparent)}.ft-ic:active{transform:scale(.92)}
.ft-col h4{margin:0 0 14px;font-size:15px;color:var(--tx)}
.ft-col a{display:block;padding:7px 0;color:var(--mut);transition:color .2s}.ft-col a:hover{color:var(--tx)}
.ft-copy{border-top:1px solid var(--line);margin-top:30px;padding:20px 0 24px;text-align:center;display:grid;gap:6px;font-size:13px}
.ft-copy small{font-size:12.5px;opacity:.85}
@media(max-width:760px){.ft-main{grid-template-columns:1fr;gap:26px}.ft-col a{padding:9px 0}}`
  document.head.append(st)
  document.body.insertAdjacentHTML('beforeend', `<footer class="ft"><div class="wrap"><div class="ft-main" id="ftmain"></div>
    <div class="ft-copy"><span>© ${new Date().getFullYear()} Arvo. All rights reserved.</span><small>Powered by Arvo</small></div></div></footer>`)
  drawFooter({ desc: '', social: [], groups: [] })
  api('/site-content').then((d) => d.footer && drawFooter(d.footer)).catch(() => {})
} else document.body.insertAdjacentHTML('beforeend', `<footer><div class="wrap foot"><b>Arvo</b><span>© 2026 · <a href="/playground.html">Playground</a></span></div></footer>`)
/* ---------- drawer menu: meluncur dari kiri, ikon garis tiga berubah jadi silang ---------- */
document.body.insertAdjacentHTML('beforeend', `<div class="dr-bd" id="drbd"></div>
<aside class="dr" id="dr" aria-label="Menu navigasi" aria-hidden="true" inert>
  <nav class="dr-nav" id="drnav">${DR_GROUPS.map(([g, gi, items], gx) => `<section class="dr-g open" style="--i:${gx * 3}">
      <button type="button" class="dr-gh" aria-expanded="true"><span class="dr-gic">${ni(gi)}</span><span>${g}</span>${ni('up')}</button>
      <div class="dr-gb"><div class="dr-gl">${items.map(([h, t, ic]) => `<a class="dr-it" href="${h}"><span class="dr-ic">${ni(ic)}</span><span>${t}</span>${ni('check')}</a>`).join('')}</div></div></section>`).join('')}
    <hr class="dr-hr"><div class="dr-loose" id="drme"></div></nav>
  <div class="dr-card">
    <div class="dr-row"><span>Tampilan</span><button type="button" class="dr-sw" id="drtheme" role="switch" aria-label="Mode gelap"><i></i><b></b></button></div>
    <a class="dr-row dr-soc" href="${WA_LINK}" target="_blank" rel="noopener noreferrer"><span class="dr-sic wa"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${WA_PATH}"/></svg></span><span class="dr-st"><b>Ikuti saluran</b><small>Saluran WhatsApp resmi</small></span>${ni('chev')}</a>
    <a class="dr-row dr-soc" href="${IG_LINK}" target="_blank" rel="noopener noreferrer"><span class="dr-sic ig"><svg viewBox="0 0 24 24" aria-hidden="true">${IG_SHAPES}</svg></span><span class="dr-st"><b>Ikuti Instagram</b><small>@brzee_.sky</small></span>${ni('chev')}</a>
  </div>
</aside>`)
const syncTheme = () => {
  const dark = root.dataset.theme === 'dark'
  paintBar()
  $('#theme').innerHTML = ni(dark ? 'sun' : 'moon')
  const sw = $('#drtheme'); if (sw) { sw.setAttribute('aria-checked', dark); sw.querySelector('b').textContent = dark ? 'Dark' : 'Light' }
  const pw = $('#pmtheme'); if (pw) { pw.setAttribute('aria-checked', dark); pw.querySelector('b').textContent = dark ? 'Gelap' : 'Terang' }
}
const toggleTheme = (ev) => {
  const swap = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('theme', root.dataset.theme); syncTheme() }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return swap()
  /* lingkaran tema baru membesar dari tombol yang ditekan sampai menutup seluruh layar */
  const src = (ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect) ? ev.currentTarget : $('#theme')
  const b = src.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.dataset.vt = 'theme'
  const vt = document.startViewTransition(swap)
  vt.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 640, easing: 'cubic-bezier(.32,.72,0,1)', pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {})
  vt.finished.finally(() => delete root.dataset.vt)
}
$('#theme').onclick = toggleTheme
$('#drtheme').onclick = toggleTheme
const drawer = (open) => {
  const dr = $('#dr'), btn = $('#mbtn')
  if (open === dr.classList.contains('open')) return
  root.style.setProperty('--navh', $('.nav').offsetHeight + 'px')
  dr.classList.toggle('open', open); $('#drbd').classList.toggle('open', open); btn.classList.toggle('open', open)
  btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu')
  dr.setAttribute('aria-hidden', !open); dr.inert = !open
  root.classList.toggle('dr-lock', open)
}
$('#mbtn').onclick = () => drawer(!$('#dr').classList.contains('open'))
$('#drbd').onclick = () => drawer(false)
$('#dr').addEventListener('click', (e) => { if (e.target.closest('.dr-nav a')) drawer(false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false) })
addEventListener('resize', () => { if (innerWidth > 760) drawer(false) })
{ let x0 = 0, y0 = 0   /* geser ke kiri untuk menutup */
  $('#dr').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY }, { passive: true })
  $('#dr').addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (t.clientX - x0 < -55 && Math.abs(t.clientY - y0) < 70) drawer(false) }, { passive: true }) }

/* CSS drawer ikut di file ini supaya tidak bergantung pada site.css yang bisa ter-cache versi lama */
{
  const st = document.createElement('style'); st.id = 'dr-css'
  st.textContent = `
.nav{z-index:60}
.mbtn .burger{width:19px;height:19px;transition:transform .55s var(--ease,cubic-bezier(.22,1,.36,1))}
.burger path{transform-box:fill-box;transform-origin:center;transition:transform .5s var(--ease,cubic-bezier(.22,1,.36,1)),opacity .25s}
.mbtn.open .burger{transform:rotate(180deg)}
.mbtn.open .b1{transform:translateY(6px) rotate(45deg) scaleX(.9)}
.mbtn.open .b2{opacity:0;transform:scaleX(.2)}
.mbtn.open .b3{transform:translateY(-6px) rotate(-45deg) scaleX(.9)}
.dr,.dr-bd{display:none}
@media(max-width:760px){
html.dr-lock{overflow:hidden}
.dr-bd{display:block;position:fixed;left:0;right:0;bottom:0;top:var(--navh,53px);z-index:49;background:rgba(0,0,0,.38);opacity:0;visibility:hidden;transition:opacity .6s var(--ease,ease),visibility 0s .6s}
.dr-bd.open{opacity:1;visibility:visible;transition:opacity .6s var(--ease,ease),visibility 0s}
.dr{display:flex;flex-direction:column;position:fixed;left:0;top:var(--navh,53px);bottom:0;width:min(68vw,268px);z-index:50;background:color-mix(in srgb,var(--bg,#0d1016) 52%,transparent);-webkit-backdrop-filter:saturate(1.8) blur(24px);backdrop-filter:saturate(1.8) blur(24px);color:var(--tx,#e8ecf3);border-right:1px solid var(--line,#242b38);border-radius:0;overscroll-behavior:contain;transform:translate3d(-102%,0,0);visibility:hidden;transition:transform .75s cubic-bezier(.22,.8,.24,1),visibility 0s .75s,box-shadow .75s}
.dr.open{transform:none;visibility:visible;box-shadow:18px 0 50px -26px #000c;transition:transform .75s cubic-bezier(.22,.8,.24,1),visibility 0s,box-shadow .75s}
.dr-nav{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;padding:8px 8px 4px}
.dr-g{padding:0}.dr-g+.dr-g{margin-top:2px}
.dr-g,.dr-loose>*{opacity:0;transform:translate3d(-14px,0,0);transition:transform .5s var(--ease,ease),opacity .35s}
.dr.open .dr-g,.dr.open .dr-loose>*{opacity:1;transform:none;transition-delay:calc(var(--i,0)*45ms + 90ms),calc(var(--i,0)*45ms + 90ms)}
.dr-gh{display:flex;align-items:center;gap:10px;width:100%;padding:9px 8px;border:0;background:none;color:var(--tx,#e8ecf3);font:700 14px/1.2 inherit;font-family:inherit;cursor:pointer;text-align:left;border-radius:10px;-webkit-tap-highlight-color:transparent}
.dr-gh>span:nth-child(2){flex:1}
.dr-gic{width:20px;height:20px;display:grid;place-items:center;flex:none}
.dr-gh svg{width:16px;height:16px;fill:none;stroke:var(--mut,#8b95a7);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none;transition:transform .35s var(--ease,ease)}
.dr-gic svg{width:18px;height:18px;stroke:currentColor}
.dr-g:not(.open) .dr-gh>svg:last-child{transform:rotate(180deg)}
.dr-gb{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s var(--ease,ease)}
.dr-g.open .dr-gb{grid-template-rows:1fr}
.dr-gl{overflow:hidden;min-height:0;padding:0 0 0 12px}
.dr-it{position:relative;display:flex;align-items:center;gap:10px;margin-top:2px;padding:0 8px;height:38px;border-radius:11px;border:1px solid transparent;color:var(--mut,#8b95a7);font-weight:600;font-size:13.5px;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:background-color .2s,color .2s,border-color .2s}
.dr-it:first-child{margin-top:0}
.dr-it::after{content:"";position:absolute;left:36px;right:0;bottom:-1.5px;height:1px;background:var(--line,#242b38);transform:scaleY(.5);transform-origin:bottom;pointer-events:none}
.dr-it:last-child::after,.dr-it.on::after,.dr-it:has(+ .dr-it.on)::after{opacity:0}
.dr-it:active{background:color-mix(in srgb,var(--mut,#8b95a7) 14%,transparent)}
.dr-it.on{color:var(--tx,#e8ecf3);background:color-mix(in srgb,var(--tx,#e8ecf3) 7%,transparent);border-color:color-mix(in srgb,var(--tx,#e8ecf3) 14%,transparent)}
.dr-ic{width:20px;height:20px;display:grid;place-items:center;flex:none}
.dr-ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dr-it>span:nth-child(2){flex:1;min-width:0;white-space:nowrap}
.dr-it>svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;flex:none;opacity:0;transform:scale(.6);transition:opacity .25s,transform .35s var(--ease,ease)}
.dr-it.on>svg{opacity:1;transform:none}
.dr-out{width:100%;background:none;font-family:inherit;text-align:left;cursor:pointer;color:#ef4444}
.dr-out .dr-ic svg{stroke:#ef4444}.dr-out:active{background:color-mix(in srgb,#ef4444 14%,transparent)}
.dr-hr{border:0;height:1px;margin:8px 8px 6px;background:var(--line,#242b38);transform:scaleY(.5);flex:none}
.dr-loose{display:flex;flex-direction:column}
.dr-loose .dr-it{height:40px;margin-top:0;padding:0 8px}
.dr-loose .dr-it::after{left:36px}
.dr-loose .dr-it .dr-ic svg{width:19px;height:19px}
.dr-card{margin:6px 8px calc(10px + env(safe-area-inset-bottom,0px));border:1px solid var(--line,#242b38);border-radius:16px;padding:0 12px;background:color-mix(in srgb,var(--tx,#e8ecf3) 3%,transparent);opacity:0;transform:translate3d(0,12px,0);transition:transform .55s var(--ease,ease) .2s,opacity .4s .2s}
.dr.open .dr-card{opacity:1;transform:none}
.dr-row{position:relative;display:flex;align-items:center;gap:10px;padding:9px 0;font-size:13px;font-weight:600;color:var(--tx,#e8ecf3);text-decoration:none}
.dr-row+.dr-row::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:var(--line,#242b38);transform:scaleY(.5);transform-origin:top}
.dr-soc::before{left:42px!important}
.dr-row>span:first-child:not(.dr-sic){flex:1}
.dr-sw{display:flex;align-items:center;gap:8px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:0}
.dr-sw i{position:relative;width:40px;height:24px;border-radius:99px;background:color-mix(in srgb,var(--mut,#8b95a7) 35%,transparent);transition:background-color .3s;flex:none}
.dr-sw i::after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0006;transition:transform .45s cubic-bezier(.34,1.5,.64,1)}
.dr-sw[aria-checked=true] i{background:var(--ac,#7c8cff)}.dr-sw[aria-checked=true] i::after{transform:translateX(16px)}
.dr-sw b{min-width:34px;text-align:left;font-style:italic;font-size:13px}
.dr-sic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;flex:none;color:#fff}.dr-sic svg{width:17px;height:17px}
.dr-sic.wa{background:#25d366}.dr-sic.ig{background:linear-gradient(45deg,#f9ce34,#ee2a7b 55%,#6228d7)}
.dr-st{flex:1;min-width:0;display:grid;line-height:1.25}.dr-st b{font-size:13px}.dr-st small{color:var(--mut,#8b95a7);font-weight:500;font-size:11.5px}
.dr-soc>svg{width:15px;height:15px;fill:none;stroke:var(--mut,#8b95a7);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
}
@media(prefers-reduced-motion:reduce){.dr,.dr-bd,.dr-g,.dr-loose>*,.dr-gb,.dr-it,.dr-card,.burger,.burger path{transition-duration:.01s!important;transition-delay:0s!important}}`
  document.head.append(st)
}
document.querySelectorAll('.links a').forEach((a) => { if (a.pathname === location.pathname && !a.hash) a.classList.add('on') })
syncTheme()

/* item drawer yang sesuai halaman aktif diberi kotak + centang; grup bisa dilipat */
const drNorm = (p) => p.replace(/\.html$/, '').replace(/\/$/, '') || '/'
const drActive = () => {
  const links = [...document.querySelectorAll('#drnav a.dr-it')].map((a) => ({ a, u: new URL(a.href) }))
  const hashes = links.map(({ u }) => u.hash).filter(Boolean)
  links.forEach(({ a, u }) => {
    const on = drNorm(u.pathname) === drNorm(location.pathname) && (u.hash ? u.hash === location.hash : !hashes.includes(location.hash))
    a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  })
}
addEventListener('hashchange', drActive)
document.querySelectorAll('.dr-g').forEach((g) => {
  const h = g.querySelector('.dr-gh'), b = g.querySelector('.dr-gb')
  h.onclick = () => { const o = !g.classList.contains('open'); g.classList.toggle('open', o); h.setAttribute('aria-expanded', o); b.inert = !o }
})
drActive()

/* layanan yang dimatikan admin (Admin > Layanan) disembunyikan dari menu atas & sidebar. Status terakhir disimpan supaya tidak berkedip. */
const SVC_PATH = { '/smm': 'smm', '/otp': 'otp', '/am': 'am', '/pterodactyl': 'ptero' }
const applySvc = (cfg) => {
  if (!cfg) return
  document.querySelectorAll('.links a, #drnav a.dr-it').forEach((a) => {
    const k = SVC_PATH[drNorm(new URL(a.href).pathname)]
    if (k) a.style.display = cfg[k] === false ? 'none' : ''
  })
  document.querySelectorAll('.dr-g').forEach((g) => { const its = [...g.querySelectorAll('.dr-it')]; g.style.display = its.length && its.every((a) => a.style.display === 'none') ? 'none' : '' })
}
try { applySvc(JSON.parse(localStorage.getItem('svc'))) } catch {}
api('/services').then((c) => { try { localStorage.setItem('svc', JSON.stringify(c)) } catch {} ; applySvc(c) }).catch(() => {})

/* ---------- menu profil (klik foto profil di bar atas): kartu identitas + daftar menu, gaya Zireku ---------- */
/* cincin foto: free = Google, premium = silver & navy, vip = pilihan user (sama seperti di halaman profil) */
const RING_VIP = ['#f7d774', '#b8860b', '#fff1a8'], RING_PREM = ['#0a2463', '#c9d1dc', '#1e3a8a', '#f1f4f8']
const ringCss = (c) => `conic-gradient(${[...c, c[0]].join(',')})`
const ringOf = (u) => (u.role === 'vip' ? ringCss(u.border_colors && u.border_colors.length ? u.border_colors : RING_VIP) : u.role === 'premium' ? ringCss(RING_PREM) : 'conic-gradient(#4285f4 0 25%,#ea4335 0 50%,#fbbc05 0 75%,#34a853 0 100%)')
const pmAvatar = (u) => `<span class="pm-av" style="--ring:${ringOf(u)}"><span class="pm-in">${u.avatar_url ? `<img src="${esc(u.avatar_url)}" alt="" draggable="false">` : ''}<i>${esc((u.username || '?')[0].toUpperCase())}</i></span></span>`
const initProfileMenu = (user, who, doLogout) => {
  const st = document.createElement('style'); st.id = 'pm-css'
  st.textContent = `
.pm-btn{padding:0;border:0;border-radius:50%;overflow:hidden;background:none}
.pm-av{position:relative;display:block;width:100%;height:100%;border-radius:50%;overflow:hidden;padding:2px;box-sizing:border-box}
.pm-av::before{content:"";position:absolute;inset:-50%;background:var(--ring);animation:pmSpin 3.2s linear infinite;will-change:transform}
.pm-in{position:relative;z-index:1;display:grid;place-items:center;width:100%;height:100%;border-radius:50%;overflow:hidden;background:var(--bg);color:var(--tx);font-weight:800;font-size:.9em}
.pm-in::after{content:"";position:absolute;inset:0;border-radius:50%;background:color-mix(in srgb,var(--tx) 10%,transparent)}
.pm-in img{position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;display:block}
.pm-in i{font-style:normal;position:relative;z-index:1}.pm-in img+i{visibility:hidden}.pm-av.no-img img{display:none}.pm-av.no-img i{visibility:visible}
@keyframes pmSpin{to{transform:rotate(360deg)}}
.pm-bd{position:fixed;inset:0;z-index:69;display:none}.pm-bd.open{display:block}
.pm{position:fixed;z-index:70;top:calc(var(--navh,53px) + 6px);right:10px;width:min(268px,calc(100vw - 20px));max-height:calc(100dvh - var(--navh,53px) - 16px);overflow:auto;overscroll-behavior:contain;background:color-mix(in srgb,var(--bg) 52%,transparent);-webkit-backdrop-filter:saturate(1.8) blur(24px);backdrop-filter:saturate(1.8) blur(24px);color:var(--tx);border:1px solid var(--line);border-radius:16px;box-shadow:0 18px 44px -20px #000b;opacity:0;visibility:hidden;transform:translate3d(0,-8px,0) scale(.97);transform-origin:top right;transition:opacity .22s,transform .35s var(--ease),visibility 0s .35s}
.pm.open{opacity:1;visibility:visible;transform:none;transition:opacity .22s,transform .35s var(--ease),visibility 0s}
.pm-h{display:flex;align-items:center;gap:11px;padding:13px 12px 11px;position:relative}
.pm-h .pm-av{width:46px;height:46px;flex:none;font-size:19px;padding:3px}
.pm-id{min-width:0;flex:1;display:grid;gap:1px;line-height:1.3}
.pm-id b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-id span{color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-on{display:inline-flex;align-items:center;gap:6px;color:var(--tx)!important;font-size:11.5px!important;margin-top:2px}
.pm-on::before{content:"";width:7px;height:7px;border-radius:50%;background:#34d081;box-shadow:0 0 0 3px color-mix(in srgb,#34d081 22%,transparent)}
.pm-plan{align-self:flex-end;flex:none;display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border:1px solid var(--line);border-radius:8px;font-size:10.5px;font-weight:800;letter-spacing:.04em;color:var(--mut);background:color-mix(in srgb,var(--tx) 4%,transparent)}
.pm-plan svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pm-sec{border-top:1px solid var(--line);padding:4px 0}
.pm-it{display:flex;align-items:center;gap:11px;width:100%;padding:8px 12px;border:0;background:none;color:var(--tx);font:inherit;text-align:left;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .2s}
.pm-it:hover,.pm-it:focus-visible{background:color-mix(in srgb,var(--tx) 6%,transparent);outline:0}.pm-it:active{background:color-mix(in srgb,var(--tx) 10%,transparent)}
.pm-ic{width:18px;height:18px;display:grid;place-items:center;flex:none;color:var(--mut)}
.pm-ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.pm-tx{display:grid;gap:0;line-height:1.3;min-width:0;flex:1}.pm-tx b{font-size:13.5px;font-weight:600}.pm-tx small{color:var(--mut);font-size:11.5px}
.pm-sw{display:flex;align-items:center;gap:8px;border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:0}
.pm-sw i{position:relative;width:36px;height:21px;border-radius:99px;background:color-mix(in srgb,var(--mut) 35%,transparent);transition:background-color .3s;flex:none}
.pm-sw i::after{content:"";position:absolute;top:3px;left:3px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 4px #0006;transition:transform .45s cubic-bezier(.34,1.5,.64,1)}
.pm-sw[aria-checked=true] i{background:var(--tx)}.pm-sw[aria-checked=true] i::after{transform:translateX(15px);background:var(--bg)}
.pm-sw b{min-width:36px;text-align:left;font-style:italic;font-weight:800;font-size:13px}
.pm-it.out,.pm-it.out .pm-ic{color:#ef4444}.pm-it.out .pm-tx b{font-weight:600}.pm-it.out:hover{background:color-mix(in srgb,#ef4444 10%,transparent)}
@media(prefers-reduced-motion:reduce){.pm{transition-duration:.01s!important}}`
  document.head.append(st)
  const it = (h, ic, t, sub) => `<a class="pm-it" role="menuitem" href="${h}"><span class="pm-ic">${ni(ic)}</span><span class="pm-tx"><b>${t}</b><small>${sub}</small></span></a>`
  const plan = user.active ? String(user.role || user.plan_name || 'Premium').toUpperCase() : 'FREE'
  const dark = root.dataset.theme === 'dark'
  document.body.insertAdjacentHTML('beforeend', `<div class="pm-bd" id="pmbd"></div>
<div class="pm" id="pm" role="menu" aria-label="Menu profil" aria-hidden="true" inert>
  <div class="pm-h">${pmAvatar(user)}
    <div class="pm-id"><b>${esc(user.username)}</b><span>@${esc(user.username)}</span><span class="pm-on">Online</span></div>
    <span class="pm-plan">${ni('star')}${esc(plan)}</span></div>
  <div class="pm-sec">
    ${it('/profile.html', 'userc', 'Profil &amp; Kredensial', 'Ubah profil, foto &amp; keamanan')}
    ${it('/profile.html#settings', 'cog', 'Pengaturan Akun', 'Atur preferensi akun')}
    ${it('/profile.html#settings', 'shieldk', 'Keamanan', 'Access key')}
  </div>
  <div class="pm-sec">
    ${it('/dashboard.html', 'bars', 'Dashboard', 'Lihat statistik')}
    ${it('/pricing', 'star', 'Kelola Paket', 'Kelola langganan &amp; kuota harian')}
    ${who.is_admin ? it('/admin.html', 'shield', 'Admin', 'Panel pengelola') : ''}
    <div class="pm-it" role="none"><span class="pm-ic">${ni('palette')}</span><span class="pm-tx"><b>Tema</b></span>
      <button type="button" class="pm-sw" id="pmtheme" role="switch" aria-checked="${dark}" aria-label="Mode gelap"><i></i><b>${dark ? 'Gelap' : 'Terang'}</b></button></div>
  </div>
  <div class="pm-sec"><button type="button" class="pm-it out" id="pmout" role="menuitem"><span class="pm-ic">${ni('logout')}</span><span class="pm-tx"><b>Keluar</b></span></button></div>
</div>`)
  document.querySelectorAll('.pm-av img').forEach((im) => { const f = () => im.closest('.pm-av').classList.add('no-img'); im.addEventListener('error', f); if (im.complete && !im.naturalWidth) f() })
  const pm = $('#pm'), bd = $('#pmbd'), btn = $('#pmbtn')
  const open = (o) => {
    if (o === pm.classList.contains('open')) return
    if (o) { drawer(false); root.style.setProperty('--navh', $('.nav').offsetHeight + 'px') }
    pm.classList.toggle('open', o); bd.classList.toggle('open', o)
    btn.setAttribute('aria-expanded', o); pm.setAttribute('aria-hidden', !o); pm.inert = !o
  }
  btn.onclick = () => open(!pm.classList.contains('open'))
  bd.onclick = () => open(false)
  pm.addEventListener('click', (e) => { if (e.target.closest('a.pm-it')) open(false) })
  $('#pmtheme').onclick = toggleTheme
  $('#pmout').onclick = (e) => doLogout(e.currentTarget)
  addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false) })
  addEventListener('resize', () => open(false))
  $('#mbtn').addEventListener('click', () => open(false))
}

const ready = Promise.all([
  api('/auth/me').catch(() => null),
  api('/billing/whoami').catch(() => ({ ip: '-', is_owner: false })),
]).then(([user, who]) => {
  $('#navr').innerHTML = (who.is_admin ? `<a class="nb adm" href="/admin.html" title="Admin" aria-label="Admin">${ni('shield')}</a>` : '') +
    (user ? `<button type="button" class="nb pm-btn" id="pmbtn" title="${esc(user.username)}" aria-label="Menu profil ${esc(user.username)}" aria-haspopup="menu" aria-expanded="false" aria-controls="pm">${pmAvatar(user)}</button>` : '<a class="btn" href="/login.html">Masuk</a>')
  const loose = (h, t, ic, i) => `<a class="dr-it" href="${h}" style="--i:${i}"><span class="dr-ic">${ni(ic)}</span><span>${t}</span>${ni('check')}</a>`
  $('#drme').innerHTML = (who.is_admin ? loose('/admin.html', 'Admin', 'shield', 6) : '') +
    (user ? `<button type="button" class="dr-it dr-out" id="drout" style="--i:7"><span class="dr-ic">${ni('logout')}</span><span>Keluar</span></button>` : loose('/login.html', 'Masuk', 'login', 7))
  const doLogout = async (b) => { b.disabled = true; try { await api('/auth/logout', { method: 'POST', body: '{}' }) } catch {} ; location.href = '/' }
  const out = $('#drout'); if (out) out.onclick = () => doLogout(out)
  if (user) initProfileMenu(user, who, doLogout)
  drActive()
  return { user, who }
})

/* ---------- bar atas bereaksi saat scroll + indikator tab yang meluncur ---------- */
{
  const bar = $('.nav'); const onScroll = () => bar.classList.toggle('sc', scrollY > 6)
  addEventListener('scroll', onScroll, { passive: true }); onScroll()
  const slider = (box) => {
    const ind = document.createElement('i'); ind.className = 'ind'; box.append(ind); box.classList.add('has-ind')
    let first = true
    const move = () => {
      const on = box.querySelector('button.on'); if (!on || !on.offsetWidth) { ind.style.opacity = 0; return }
      ind.style.opacity = 1; ind.classList.toggle('red', on.classList.contains('del'))
      if (first) ind.style.transition = 'none'
      ind.style.transform = `translate3d(${on.offsetLeft}px,0,0)`; ind.style.width = on.offsetWidth + 'px'
      if (first) { void ind.offsetWidth; ind.style.transition = ''; first = false }
    }
    new MutationObserver(move).observe(box, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] })
    addEventListener('resize', () => { first = true; move() }); move()
  }
  let q = false
  const scan = () => { q = false; document.querySelectorAll('.tabs:not(.has-ind),.seg:not(.has-ind)').forEach(slider) }
  new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(scan) } }).observe(document.body, { childList: true, subtree: true })
  scan()
}


/* ---------- sentuhan: efek cincin di titik tap/klik, di semua halaman ---------- */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const layer = document.createElement('div'); layer.className = 'tap-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.append(layer)
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    /* dialog modal berada di top layer di atas segalanya, jadi efeknya ditaruh di dalam dialog yang sedang terbuka */
    const dlg = document.querySelector('dialog[open]')
    const t = document.createElement('i'); t.className = 'tap'
    /* letupan: 10 sinar pendek + 8 percikan titik ke segala arah (warna putih, aksen, emas) */
    const rnd = (a, b) => a + Math.random() * (b - a), cols = ['#fff', '#fff', 'var(--ac)', '#ffd86b']
    let h = ''
    for (let i = 0; i < 10; i++) h += `<b class="r" style="--a:${(i * 36 + rnd(-9, 9)).toFixed(1)}deg;--s:${rnd(4, 8).toFixed(1)}px;--d:${rnd(24, 36).toFixed(1)}px;--l:${rnd(8, 14).toFixed(1)}px;--c:${i % 3 === 2 ? 'var(--ac)' : '#fff'}"></b>`
    for (let i = 0; i < 8; i++) h += `<b class="d" style="--a:${rnd(0, 360).toFixed(1)}deg;--s:${rnd(10, 18).toFixed(1)}px;--d:${rnd(34, 54).toFixed(1)}px;--z:${rnd(2, 4).toFixed(1)}px;--dl:${rnd(0, .08).toFixed(2)}s;--c:${cols[i % 4]}"></b>`
    t.innerHTML = h
    if (dlg && dlg.contains(e.target)) { const r = dlg.getBoundingClientRect(); t.style.left = e.clientX - r.left + dlg.scrollLeft + 'px'; t.style.top = e.clientY - r.top + dlg.scrollTop + 'px'; dlg.append(t) }
    else { t.style.left = e.clientX / ZOOM() + 'px'; t.style.top = e.clientY / ZOOM() + 'px'; layer.append(t) }
    setTimeout(() => t.remove(), 900)
  }, { passive: true, capture: true })
}

/* hitung kunjungan halaman (sekali per sesi tab) untuk "Page Views" di Dashboard */
try { if (!sessionStorage.getItem('pv')) { sessionStorage.setItem('pv', '1'); fetch('/api/pv', { method: 'POST', keepalive: true }).catch(() => {}) } } catch {}


/* ---- Dropdown kustom: menggantikan tampilan <select> bawaan browser dengan menu bergaya situs.
 * <select> asli tetap ada (tersembunyi) sebagai sumber nilai, jadi kode lain (.value, onchange) tidak berubah.
 * Pilihan di-opt-out dengan atribut data-native. Select yang muncul belakangan (modal, render ulang) ikut ditangani. ---- */
(() => {
  const CH = '<svg class="sel-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  const CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  let menu = null, cur = null, curBtn = null, off = []
  const close = (instant) => {
    if (!menu) return
    const m = menu; menu = null
    off.forEach((f) => f()); off = []
    if (curBtn) { curBtn.classList.remove('open'); curBtn.setAttribute('aria-expanded', 'false') }
    cur = curBtn = null
    if (instant) return m.remove()
    m.classList.remove('in'); m.classList.add('out'); setTimeout(() => m.remove(), 200)
  }
  const open = (s, b) => {
    close(true)
    const m = document.createElement('div'); m.className = 'sel-m'; m.setAttribute('role', 'listbox')
    m.innerHTML = [...s.options].map((o, i) => `<button type="button" role="option" class="sel-o${i === s.selectedIndex ? ' on' : ''}" data-i="${i}" aria-selected="${i === s.selectedIndex}"${o.disabled ? ' disabled' : ''}><span>${esc(o.textContent)}</span>${CK}</button>`).join('')
    ;(b.closest('dialog') || document.body).append(m)
    const r = b.getBoundingClientRect(), w = Math.max(r.width, 170), mh = Math.min(m.scrollHeight, innerHeight * 0.5, 360)
    const below = innerHeight - r.bottom - 12, up = below < mh && r.top > below
    m.style.width = Math.min(w, innerWidth - 16) + 'px'
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'
    m.style.setProperty('--so-x', Math.round(r.left + Math.min(r.width, w) / 2 - parseFloat(m.style.left)) + 'px')
    m.style.top = (up ? Math.max(8, r.top - mh - 6) : r.bottom + 6) + 'px'
    if (up) m.dataset.o = 'up'
    m.style.maxHeight = Math.max(120, up ? r.top - 14 : below) + 'px'
    requestAnimationFrame(() => m.classList.add('in'))
    b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); menu = m; cur = s; curBtn = b
    const on = m.querySelector('.on') || m.firstElementChild; if (on) { m.scrollTop = Math.max(0, on.offsetTop - m.clientHeight / 2 + on.offsetHeight / 2); setTimeout(() => on.focus({ preventScroll: true }), 30) }
    m.onclick = (e) => {
      const o = e.target.closest('.sel-o'); if (!o || o.disabled) return
      s.selectedIndex = +o.dataset.i; s._sync()
      s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true }))
      const btn = b; close(); btn.focus({ preventScroll: true })
    }
    m.onkeydown = (e) => {
      const it = [...m.querySelectorAll('.sel-o:not(:disabled)')], i = it.indexOf(document.activeElement)
      if (e.key === 'ArrowDown') { e.preventDefault(); it[Math.min(it.length - 1, i + 1)]?.focus() }
      else if (e.key === 'ArrowUp') { e.preventDefault(); it[Math.max(0, i - 1)]?.focus() }
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); const btn = b; close(); btn.focus() }
    }
    const down = (e) => { if (!m.contains(e.target) && !b.contains(e.target)) close() }
    const t0 = performance.now(), scr = (e) => { if (performance.now() - t0 > 500 && !m.contains(e.target)) close() }
    const rs = () => close(true)
    document.addEventListener('pointerdown', down, true); addEventListener('scroll', scr, true); addEventListener('resize', rs)
    off = [() => document.removeEventListener('pointerdown', down, true), () => removeEventListener('scroll', scr, true), () => removeEventListener('resize', rs)]
  }
  const enhance = (s) => {
    if (s._sel || s.multiple || s.size > 1 || s.hasAttribute('data-native')) return
    s._sel = true
    const w = document.createElement('span'); w.className = 'sel-w'
    for (const k of ['width', 'flex', 'minWidth', 'maxWidth', 'margin', 'marginTop']) if (s.style[k]) w.style[k] = s.style[k]
    s.before(w)
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sel-btn'
    b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false')
    const al = s.getAttribute('aria-label'); if (al) b.setAttribute('aria-label', al)
    b.innerHTML = `<span class="sel-t"></span>${CH}`
    w.append(b, s); s.tabIndex = -1; s.setAttribute('aria-hidden', 'true')
    const sync = () => { const o = s.options[s.selectedIndex]; b.firstChild.textContent = o ? o.textContent : 'Pilih'; b.disabled = s.disabled }
    s._sync = sync
    const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')
    Object.defineProperty(s, 'value', { get() { return d.get.call(this) }, set(v) { d.set.call(this, v); sync() }, configurable: true })
    s.addEventListener('change', sync)
    new MutationObserver(sync).observe(s, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled'] })
    b.onclick = () => (cur === s ? close() : open(s, b))
    sync()
  }
  const scan = (n) => { if (n.nodeType !== 1) return; if (n.tagName === 'SELECT') enhance(n); else n.querySelectorAll && n.querySelectorAll('select').forEach(enhance) }
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(scan))).observe(document.documentElement, { childList: true, subtree: true })
  scan(document.documentElement)
})()


/* ---------- jendela mengambang (dialog) berkaca blur, sama seperti bar atas & drawer ---------- */
{
  const st = document.createElement('style'); st.id = 'glass-css'
  st.textContent = `
dialog{background:color-mix(in srgb,var(--card) 58%,transparent);-webkit-backdrop-filter:saturate(1.8) blur(24px);backdrop-filter:saturate(1.8) blur(24px);border-color:color-mix(in srgb,var(--tx) 14%,var(--line));box-shadow:0 24px 70px -28px #000c}
dialog[open]::backdrop{background:#0006;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.sel-m{background:color-mix(in srgb,var(--card) 62%,transparent)!important;-webkit-backdrop-filter:saturate(1.8) blur(24px)!important;backdrop-filter:saturate(1.8) blur(24px)!important}`
  document.head.append(st)
}

/* ---------- order belum dikonfirmasi admin: tombol melayang ala AssistiveTouch iOS (bisa digeser, menempel ke tepi layar); diketuk -> kartu status mengembang ---------- */
{
  const st = document.createElement('style'); st.id = 'hang-css'
  /* Wrapper .hang TIDAK boleh beranimasi opacity/filter: itu membuat "backdrop root" dan memutus blur anak-anaknya. Opacity hanya dipasang di elemen yang punya blur itu sendiri. */
  st.textContent = `
.hang{--S:48px;position:fixed;left:0;top:0;z-index:45;width:var(--S);height:var(--S);pointer-events:none;transform:translate3d(var(--hx,0px),var(--hy,0px),0)}
.hang.snap{transition:transform .75s var(--ease-soft,cubic-bezier(.22,.8,.24,1))}
.hang-bt{pointer-events:auto;position:relative;display:grid;place-items:center;width:var(--S);height:var(--S);padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--tx) 16%,var(--line));background:color-mix(in srgb,var(--card) 62%,transparent);-webkit-backdrop-filter:saturate(1.8) blur(20px);backdrop-filter:saturate(1.8) blur(20px);box-shadow:0 10px 26px -12px #000b;color:var(--tx);cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;animation:hangIn .9s var(--spring) both;transition:opacity .7s var(--ease-soft,ease),transform .6s var(--spring),box-shadow .5s}
.hang.idle:not(.open):not(.drag) .hang-bt{opacity:.5}
.hang-bt:active{transform:scale(.94);transition-duration:.7s,.15s,.5s}
.hang.drag .hang-bt{transform:scale(1.1);cursor:grabbing;box-shadow:0 18px 34px -12px #000c;transition-duration:.7s,.25s,.4s}
.hang-ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,#f5a524 24%,transparent);color:#f5a524;transition:background-color .5s,color .5s}
.hang-ic svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.hang:not(.ok):not(.open) .hang-bt::after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1.5px solid #f5a524;opacity:0;animation:hangPing 3.2s var(--ease-soft,ease-out) 1.2s infinite;pointer-events:none}
.hang.ok .hang-ic{background:color-mix(in srgb,var(--ok,#4ade80) 24%,transparent);color:var(--ok,#4ade80)}
.hang.out .hang-bt{animation:hangOut .55s var(--ease-soft,ease) forwards}.hang.out .hang-pn{opacity:0!important;transition-duration:.3s!important}
.hang-pn{position:absolute;width:min(284px,calc(100vw - 24px));overflow:auto;overscroll-behavior:contain;border-radius:20px;border:1px solid color-mix(in srgb,var(--tx) 16%,var(--line));background:color-mix(in srgb,var(--card) 66%,transparent);-webkit-backdrop-filter:saturate(1.8) blur(24px);backdrop-filter:saturate(1.8) blur(24px);color:var(--tx);box-shadow:0 22px 50px -20px #000d;scrollbar-width:none;
  opacity:0;visibility:hidden;pointer-events:none;transform:scale(.3);transition:transform .75s var(--ease-soft,cubic-bezier(.22,.8,.24,1)),opacity .4s var(--ease-soft,ease),visibility 0s linear .75s}
.hang-pn::-webkit-scrollbar{display:none}
.hang.open .hang-pn{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition-delay:0s}
.hang[data-x=r] .hang-pn{right:0}.hang[data-x=l] .hang-pn{left:0}
.hang[data-y=b] .hang-pn{top:calc(100% + 10px)}.hang[data-y=t] .hang-pn{bottom:calc(100% + 10px)}
.hang[data-x=r][data-y=b] .hang-pn{transform-origin:calc(100% - 24px) -34px}.hang[data-x=l][data-y=b] .hang-pn{transform-origin:24px -34px}
.hang[data-x=r][data-y=t] .hang-pn{transform-origin:calc(100% - 24px) calc(100% + 34px)}.hang[data-x=l][data-y=t] .hang-pn{transform-origin:24px calc(100% + 34px)}
.hg-p{padding:14px 14px 14px}
.hg-p>*{opacity:0;transform:translate3d(0,6px,0);transition:opacity .45s var(--ease-soft,ease),transform .7s var(--ease-soft,ease)}
.hang.open .hg-p>*{opacity:1;transform:none}
.hang.open .hg-p>:nth-child(1){transition-delay:.12s}.hang.open .hg-p>:nth-child(2){transition-delay:.17s}.hang.open .hg-p>:nth-child(3){transition-delay:.22s}.hang.open .hg-p>:nth-child(n+4){transition-delay:.27s}
.hg-st{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:700;color:#f5a524;background:color-mix(in srgb,#f5a524 14%,transparent);border:1px solid color-mix(in srgb,#f5a524 40%,transparent)}
.hg-st i{width:7px;height:7px;border-radius:50%;background:currentColor;animation:hangPulse 1.8s ease-in-out infinite}
.hg-st.ok{color:var(--ok,#4ade80);background:color-mix(in srgb,var(--ok,#4ade80) 14%,transparent);border-color:color-mix(in srgb,var(--ok,#4ade80) 40%,transparent)}.hg-st.ok i{animation:none}
.hg-p .cfm{margin-top:10px}.hg-p .cfm>div{padding:7px 10px;font-size:12.5px}.hg-p .cfm .tot b{font-size:15px}
.hg-qr{display:grid;grid-template-rows:0fr;transition:grid-template-rows .8s var(--ease-soft,cubic-bezier(.22,.8,.24,1))}
.hg-qr.on{grid-template-rows:1fr}
.hg-qi{overflow:hidden;min-height:0}
.hg-qi>*{display:block;margin:0 auto;opacity:0;transform:scale(.94) translate3d(0,-6px,0);transition:opacity .5s var(--ease-soft,ease),transform .8s var(--ease-soft,ease)}
.hg-qr.on .hg-qi>*{opacity:1;transform:none;transition-delay:.12s}
.hg-qi img{width:100%;max-width:200px;background:#fff;border-radius:12px;padding:6px;margin-top:10px}
.hg-qi .hg-n{padding-top:10px;text-align:center}
.hg-n{margin:8px 0 0;font-size:11.5px;color:var(--mut);line-height:1.4}
.hg-act{display:flex;gap:8px;margin-top:10px}.hg-act .btn{flex:1;padding:8px 10px;font-size:12.5px;margin:0;width:auto}
.hg-act .hg-cancel{transition:color .35s,border-color .35s,background-color .35s,transform .6s var(--spring)}
.hg-act .hg-cancel.sure{border-color:#ef4444;color:#ef4444;background:color-mix(in srgb,#ef4444 10%,transparent)}
@keyframes hangIn{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes hangOut{to{opacity:0;transform:scale(.3)}}
@keyframes hangPing{0%{opacity:.55;transform:scale(1)}60%,100%{opacity:0;transform:scale(1.7)}}
@keyframes hangPulse{0%,100%{opacity:1}50%{opacity:.45}}
@media(prefers-reduced-motion:reduce){.hang-bt,.hang-bt::after,.hg-st i{animation:none!important}.hang.snap,.hang-pn,.hg-p>*,.hg-qr,.hg-qi>*{transition-duration:.01s!important;transition-delay:0s!important}}`
  document.head.append(st)

  const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  const S = 48, M = 10, KEY = 'arvo_hang'
  const H = { el: null, order: null, poll: null, tick: null, idle: null, open: false, qr: {}, done: null }
  const navh = () => ($('.nav') ? $('.nav').offsetHeight : 56)
  const clampX = (x) => Math.min(Math.max(x, M), innerWidth - S - M)
  const clampY = (y) => Math.min(Math.max(y, navh() + 8), innerHeight - S - 14)
  let P = { side: 'r', fy: null }
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && (v.side === 'l' || v.side === 'r') && Number.isFinite(v.fy)) P = v } catch {}
  const home = () => ({ x: P.side === 'r' ? innerWidth - S - M : M, y: clampY((P.fy ?? (navh() + 16) / innerHeight) * innerHeight) })
  const apply = (x, y) => { H.el.style.setProperty('--hx', x + 'px'); H.el.style.setProperty('--hy', y + 'px') }
  const geo = () => {   /* arah kartu mengembang: ke sisi layar yang lega */
    if (!H.el) return
    const r = H.el.getBoundingClientRect(), below = r.top + S / 2 < innerHeight * 0.5
    H.el.dataset.x = P.side; H.el.dataset.y = below ? 'b' : 't'
    H.el.querySelector('.hang-pn').style.maxHeight = Math.max(170, (below ? innerHeight - r.bottom : r.top - navh()) - 24) + 'px'
  }
  const wake = () => { if (!H.el) return; H.el.classList.remove('idle'); clearTimeout(H.idle); H.idle = setTimeout(() => { if (H.el && !H.open) H.el.classList.add('idle') }, 3500) }
  addEventListener('resize', () => { if (!H.el) return; const h = home(); H.el.classList.remove('snap'); apply(h.x, h.y); geo() })

  const sub = (o) => `${o.name || o.plan} · ${rp(o.total)}`
  const fmtLeft = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
  const startPoll = () => { clearInterval(H.poll); H.poll = setInterval(pull, H.open ? 5000 : 15000) }
  const stopTimers = () => { clearInterval(H.poll); clearInterval(H.tick); clearTimeout(H.idle); H.poll = H.tick = null }

  const render = () => {            /* isi kartu (dipanggil saat dibuka / order berganti / lunas) */
    const o = H.done || H.order, pn = H.el && H.el.querySelector('.hang-pn'); if (!o || !pn) return
    const paid = !!H.done, qr = H.qr[o.id]
    pn.innerHTML = `<div class="hg-p"><div><span class="hg-st${paid ? ' ok' : ''}"><i></i>${paid ? 'Pembayaran berhasil' : 'Menunggu konfirmasi admin'}</span></div>
      <div class="cfm"><div><span>Paket</span><b>${esc(o.name || o.plan)}</b></div><div><span>Durasi</span><b>${o.days ? esc(o.days) + ' hari' : 'Permanen'}</b></div>
      ${paid ? '' : '<div><span>Sisa waktu bayar</span><b class="mono" id="hgleft">--:--</b></div>'}<div class="tot"><span>Total bayar</span><b>${rp(o.total)}</b></div></div>
      ${paid ? '' : `<div class="hg-qr" inert><div class="hg-qi">${qr ? `<img alt="QRIS" src="${esc(qr)}">` : '<p class="hg-n">Memuat QR…</p>'}</div></div>`}
      <div><p class="hg-n">${paid ? 'Paketmu sudah aktif di akun.' : 'Sudah bayar? Tunggu admin mengonfirmasi. Status ini berubah otomatis.'}</p>
      <p class="hg-n" id="hgerr" style="color:#ef4444" hidden></p></div>
      <div class="hg-act">${paid ? '<a class="btn" href="/profile.html" style="text-align:center">Buka profil</a>' : '<button class="btn ghost" type="button" data-a="qr">Tampilkan QR</button><button class="btn ghost hg-cancel" type="button" data-a="cancel">Batalkan</button>'}</div>
      <div><p class="hg-n" style="font-size:10.5px">ID order: <span class="mono">${esc(o.id)}</span></p></div></div>`
    clearInterval(H.tick); H.tick = null
    if (!paid && o.expires_at) { const t = () => { const e = $('#hgleft'); if (e) e.textContent = fmtLeft(o.expires_at - Date.now()) }; t(); H.tick = setInterval(t, 1000) }
  }
  const loadQr = async () => {
    const o = H.order; if (!o || H.qr[o.id]) return
    try {
      const r = await api('/billing/orders/' + o.id)
      if (r.qris) { H.qr[o.id] = r.qris.image; if (H.el && H.order && H.order.id === o.id) { const qi = $('.hg-qi', H.el); if (qi) qi.innerHTML = `<img alt="QRIS" src="${esc(r.qris.image)}">` } }
    } catch {}
  }
  const setOpen = (v) => {
    if (!H.el || v === H.open) return
    H.open = v
    if (v) { geo(); render(); loadQr(); H.el.classList.add('open'); clearTimeout(H.idle); H.el.classList.remove('idle') }
    else { H.el.classList.remove('open'); clearInterval(H.tick); H.tick = null; wake() }
    H.el.querySelector('.hang-bt').setAttribute('aria-expanded', v)
    if (H.poll) startPoll()
  }
  const act = async (e) => {
    const b = e.target.closest('button[data-a]'); if (!b) return
    if (b.dataset.a === 'qr') {
      const box = $('.hg-qr', H.el), on = box.classList.toggle('on'); box.inert = !on
      b.textContent = on ? 'Sembunyikan QR' : 'Tampilkan QR'; return
    }
    if (!b.classList.contains('sure')) {   /* batalkan: ketuk dua kali */
      b.classList.add('sure'); b.textContent = 'Yakin batalkan?'
      setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.textContent = 'Batalkan' } }, 4000); return
    }
    b.disabled = true
    try { await put('/billing/orders/' + H.order.id + '/cancel', {}, 'POST'); unmount() }
    catch (err) { const m = $('#hgerr', H.el); if (m) { m.textContent = err.message; m.hidden = false } b.disabled = false }
  }

  const mount = (o) => {
    const el = document.createElement('div'); el.className = 'hang'
    el.innerHTML = `<button class="hang-bt" type="button" aria-label="Status pembelian: menunggu konfirmasi" aria-expanded="false"><span class="hang-ic">${CLOCK}</span></button><div class="hang-pn" role="dialog" aria-label="Status pembelian"></div>`
    document.body.append(el); H.el = el
    const h = home(); apply(h.x, h.y); geo(); wake()
    el.querySelector('.hang-pn').addEventListener('click', act)
    /* geser dengan jari/kursor; lepas -> menempel ke tepi kiri/kanan dengan pegas. Ketuk tanpa geser -> buka/tutup kartu. */
    const bt = el.querySelector('.hang-bt'); let g = null
    bt.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return
      const p = home(); g = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, x: p.x, y: p.y, drag: false, moved: false }
      try { bt.setPointerCapture(e.pointerId) } catch {}; wake()
    })
    bt.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.sx, dy = e.clientY - g.sy
      if (!g.drag) { if (Math.hypot(dx, dy) < 7) return; g.moved = true; if (H.open) return; g.drag = true; el.classList.remove('snap'); el.classList.add('drag') }
      g.x = clampX(g.ox + dx); g.y = clampY(g.oy + dy); apply(g.x, g.y)
    })
    const end = (e, cancel) => {
      if (!g || e.pointerId !== g.id) return
      const s = g; g = null; el.classList.remove('drag')
      if (s.drag) {
        P = { side: s.x + S / 2 < innerWidth / 2 ? 'l' : 'r', fy: s.y / innerHeight }
        try { localStorage.setItem(KEY, JSON.stringify(P)) } catch {}
        el.classList.add('snap'); const p = home(); apply(p.x, p.y); geo()
      } else if (!cancel && !s.moved) setOpen(!H.open)
      wake()
    }
    bt.addEventListener('pointerup', (e) => end(e, false)); bt.addEventListener('pointercancel', (e) => end(e, true))
    bt.addEventListener('mouseenter', wake)
  }
  const unmount = () => {
    stopTimers()
    const el = H.el; H.el = null; H.order = null; H.done = null; H.open = false
    if (!el) return
    el.classList.add('out'); setTimeout(() => el.remove(), 650)
  }
  const success = (o) => {
    clearInterval(H.poll); H.poll = null; H.done = o
    if (!H.el) return
    H.el.classList.add('ok'); H.el.querySelector('.hang-ic').innerHTML = TICK
    H.el.querySelector('.hang-bt').setAttribute('aria-label', 'Pembayaran dikonfirmasi')
    wake(); if (H.open) render()
    setTimeout(unmount, 14000)
  }

  const pull = async () => {
    let r; try { r = await api('/auth/me/orders') } catch { return }
    const list = r.orders || [], now = Date.now()
    const pend = list.find((o) => o.status === 'pending' && (!o.expires_at || o.expires_at > now))
    if (pend) {
      const changed = !H.order || H.order.id !== pend.id
      H.order = pend
      if (!H.el) mount(pend)
      if (changed && H.open) { render(); loadQr() }
      if (!H.poll) startPoll()
      return
    }
    if (H.order) {
      const was = list.find((o) => o.id === H.order.id)
      if (was && was.status === 'paid') success({ ...H.order, ...was }); else unmount()
    }
  }

  document.addEventListener('pointerdown', (e) => { if (H.open && H.el && !H.el.contains(e.target)) setOpen(false) }, { passive: true })
  window.hangNotice = { refresh: pull }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && H.el) pull() })
  if (!location.pathname.startsWith('/login')) ready.then(({ user }) => { if (user) pull() })
}

/* membuat efek :active (tekan) langsung terasa di layar sentuh iOS */
document.addEventListener('touchstart', () => {}, { passive: true })
