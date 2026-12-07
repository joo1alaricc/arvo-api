/* glass.js — lapisan Liquid Glass (gaya iOS 26/27) untuk seluruh situs.
   Cara kerja (disarikan dari liquid-glass-studio & AndroidLiquidGlass):
   1. Tiap permukaan kaca punya "bezel" melengkung. Dari SDF rounded-rect dihitung normal tepi, lalu
      dibuat peta displacement (R,G = arah & kekuatan pembiasan). Peta itu dipakai SVG feDisplacementMap
      lewat backdrop-filter, jadi isi di belakang kaca benar-benar tertekuk di tepinya (Chromium).
   2. Browser lain (Safari/Firefox) otomatis memakai fallback blur + saturasi + highlight spekular (glass.css).
   3. Indikator "lens" meluncur antar tab, membesar saat ditekan, dan bisa digeser (drag) seperti iOS.
   Dimuat paling akhir di tiap halaman, setelah common.js. */
(() => {
  'use strict'
  const doc = document, root = doc.documentElement
  const NS = 'http://www.w3.org/2000/svg'
  const ua = navigator.userAgent
  const CAN_REFRACT = /Chrome\/|Chromium\//.test(ua) && !/CriOS|FxiOS/.test(ua) &&
    !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#x)'))
  root.classList.add(CAN_REFRACT ? 'lg-refract' : 'lg-flat')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (s, r = doc) => r.querySelector(s)
  const $$ = (s, r = doc) => [...r.querySelectorAll(s)]

  /* ---------- 1. peta refraksi ---------- */
  let defs = null
  const ensureDefs = () => {
    if (defs) return defs
    const svg = doc.createElementNS(NS, 'svg')
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true')
    svg.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none'
    defs = doc.createElementNS(NS, 'defs'); svg.append(defs); doc.body.append(svg)
    return defs
  }
  const mapCache = new Map()
  /* w×h px (CSS), radius sudut r, tebal bezel t. Peta digambar pada resolusi perangkat (k×) agar tepinya mulus.
     Mengembalikan data-URL PNG (R,G = vektor displacement). */
  const mapURL = (w, h, r, t) => {
    const k = Math.min(2, Math.max(1, Math.round(devicePixelRatio || 1)))
    const key = [w, h, r, t, k].join('x')
    if (mapCache.has(key)) return mapCache.get(key)
    const W = w * k, H = h * k
    const c = doc.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data
    const rr = Math.min(r, w / 2, h / 2) * k, tt = Math.max(1, Math.min(t, Math.min(w, h) / 2)) * k
    const hx = W / 2, hy = H / 2
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = x + 0.5 - hx, py = y + 0.5 - hy
        const qx = Math.abs(px) - (hx - rr), qy = Math.abs(py) - (hy - rr)
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy)
        const dist = -(len + Math.min(Math.max(qx, qy), 0) - rr)   // jarak ke tepi, + = di dalam
        let R = 128, G = 128
        if (dist > -1 && dist < tt) {
          let nx, ny
          if (len > 0) { nx = (ox / len) * Math.sign(px); ny = (oy / len) * Math.sign(py) }
          else if (qx > qy) { nx = Math.sign(px); ny = 0 } else { nx = 0; ny = Math.sign(py) }
          const u = Math.min(1, Math.max(0, dist / tt))
          const e = 1 - u, m = e * e * e * (e * (e * 6 - 15) + 10) * 0 + Math.pow(e, 2.6) // jatuh halus ke 0 di dalam
          R = 128 - nx * m * 127; G = 128 - ny * m * 127         // ambil sampel dari arah dalam
        }
        const i = (y * W + x) * 4
        d[i] = R; d[i + 1] = G; d[i + 2] = 128; d[i + 3] = 255
      }
    }
    g.putImageData(img, 0, 0)
    const url = c.toDataURL('image/png')
    if (mapCache.size > 40) mapCache.delete(mapCache.keys().next().value)
    mapCache.set(key, url)
    return url
  }
  let fid = 0
  const refract = (el) => {
    if (!CAN_REFRACT) return
    const o = el._lg; if (!o) return
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight)
    if (w < 4 || h < 4) return
    const cs = getComputedStyle(el)
    const r = o.r != null ? o.r : parseFloat(cs.borderTopLeftRadius) || 16
    const sig = [w, h, r, devicePixelRatio].join()
    if (o.sig === sig) return
    o.sig = sig
    let f = o.f
    if (!f) {
      f = o.f = doc.createElementNS(NS, 'filter'); f.id = 'lgf' + ++fid
      f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB')
      f.innerHTML = '<feImage result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/>'
      ensureDefs().append(f)
    }
    f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h)
    const im = f.firstChild
    im.setAttribute('x', 0); im.setAttribute('y', 0); im.setAttribute('width', w); im.setAttribute('height', h)
    im.setAttribute('href', mapURL(w, h, r, o.t))
    f.lastChild.setAttribute('scale', String(o.s * 2))
    el.style.setProperty('--lg-filter', `url(#${f.id})`)
  }
  const ro = 'ResizeObserver' in window ? new ResizeObserver((es) => es.forEach((e) => refract(e.target))) : null
  /* t = tebal bezel (px), s = pergeseran maksimum (px), r = radius (default dari CSS) */
  const glass = (el, t = 16, s = 12, r) => {
    if (!el || el._lg) return
    el._lg = { t, s, r }
    el.classList.add('lgx')
    if (ro) ro.observe(el)
    refract(el)
  }
  /* hapus filter yatim saat elemen dibuang */
  const sweep = () => $$('filter[id^=lgf]', ensureDefs()).forEach((f) => { if (!doc.querySelector(`[style*="#${f.id}"]`)) f.remove() })
  setInterval(sweep, 30000)

  /* ---------- 2. lens: indikator kaca yang meluncur & membesar saat ditekan ---------- */
  const norm = (p) => p.replace(/\.html$/, '').replace(/\/$/, '') || '/'
  const POS_KEY = 'lg-pos'
  const makeLens = (box, items, kind) => {
    if (!box || !items.length) return null
    const lens = doc.createElement('i'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true')
    box.append(lens); box.classList.add('has-lens')   // lens di ATAS isi supaya ikut membiaskan ikon & label
    glass(lens, kind === 'top' ? 9 : 16, kind === 'top' ? 5 : 9)
    let cur = null, pressing = false, fromTab = null
    const place = (a, instant) => {
      if (!a) { lens.style.opacity = 0; return }
      const b = box.getBoundingClientRect(), r = a.getBoundingClientRect()
      if (instant) lens.style.transition = 'none'
      lens.style.opacity = 1
      lens.style.width = r.width + 'px'; lens.style.height = r.height + 'px'
      lens.style.transform = `translate3d(${r.left - b.left}px,${r.top - b.top}px,0)`
      if (instant) { void lens.offsetWidth; lens.style.transition = '' }
    }
    const active = () => items.find((a) => a.classList.contains('on')) || null
    const home = (instant) => { cur = active(); place(cur, instant) }
    /* mulai dari posisi tab halaman sebelumnya supaya terlihat meluncur setelah pindah halaman */
    let prev = null
    try { prev = JSON.parse(sessionStorage.getItem(POS_KEY + kind)) } catch {}
    const target = active()
    if (prev && target && !reduce) {
      const b = box.getBoundingClientRect()
      lens.style.opacity = 1; lens.style.transition = 'none'
      lens.style.width = prev.w + 'px'; lens.style.height = target.offsetHeight + 'px'
      lens.style.transform = `translate3d(${prev.x}px,${target.getBoundingClientRect().top - b.top}px,0)`
      void lens.offsetWidth; lens.style.transition = ''
      requestAnimationFrame(() => requestAnimationFrame(() => home(false)))
    } else home(true)
    const save = () => {
      const a = active(); if (!a) return
      const b = box.getBoundingClientRect(), r = a.getBoundingClientRect()
      try { sessionStorage.setItem(POS_KEY + kind, JSON.stringify({ x: r.left - b.left, w: r.width })) } catch {}
    }
    addEventListener('pagehide', save)
    items.forEach((a) => a.addEventListener('click', save))
    if (matchMedia('(hover:hover)').matches && kind === 'top') {
      items.forEach((a) => a.addEventListener('pointerenter', () => place(a)))
      box.addEventListener('pointerleave', () => home())
    }
    addEventListener('resize', () => home(true))
    ;(doc.fonts && doc.fonts.ready || Promise.resolve()).then(() => home(true))
    /* tekan: lens membesar (seperti loupe iOS); geser: lens mengikuti jari, lepas = pindah tab */
    const nearest = (x) => items.reduce((best, a) => {
      const r = a.getBoundingClientRect(), dd = Math.abs(x - (r.left + r.width / 2))
      return !best || dd < best.dd ? { a, dd } : best
    }, null).a
    box.addEventListener('pointerdown', (e) => {
      if (e.button) return
      const a = e.target.closest('a'); if (!a || !items.includes(a)) return
      pressing = true; fromTab = a; lens.classList.add('press'); place(a)
      try { box.setPointerCapture(e.pointerId) } catch {}
    })
    box.addEventListener('pointermove', (e) => { if (pressing) place(nearest(e.clientX)) })
    const end = (e, cancel) => {
      if (!pressing) return
      pressing = false; lens.classList.remove('press')
      const to = cancel ? null : nearest(e.clientX)
      if (to && to !== fromTab && Math.abs(e.clientX - (fromTab.getBoundingClientRect().left + fromTab.offsetWidth / 2)) > 24) { save(); location.href = to.href }
      else home()
    }
    box.addEventListener('pointerup', (e) => end(e, false))
    box.addEventListener('pointercancel', (e) => end(e, true))
    return { home, place }
  }

  /* ---------- 3. bar atas: kapsul melayang + lens di tautan ---------- */
  const nav = $('.nav')
  let topLens = null
  if (nav) {
    glass(nav, 18, 10, 26)
    const links = $('.links', nav)
    if (links) topLens = makeLens(links, $$('a', links), 'top')
    const mk = (n, f) => $$(n, nav).forEach(f)
    mk('.nb', (b) => b.classList.add('lgb'))
    addEventListener('scroll', () => nav.classList.toggle('sc', scrollY > 6), { passive: true })
  }

  /* ---------- 4. tab bar bawah (ponsel) ---------- */
  const TABS = [['/', 'Beranda', 'home'], ['/dashboard.html', 'Dashboard', 'grid'], ['/#paket', 'Paket', 'bag'], ['/playground.html', 'Playground', 'play']]
  const icon = (n) => (typeof ni === 'function' ? ni(n) : '')
  const bar = doc.createElement('nav'); bar.className = 'tabbar'; bar.setAttribute('aria-label', 'Navigasi utama')
  bar.innerHTML = '<div class="tb-in">' + TABS.map(([h, t, i]) => `<a href="${h}" class="tb"><span class="tb-ic">${icon(i)}</span><span class="tb-tx">${t}</span></a>`).join('') + '</div>'
  doc.body.append(bar)
  const tbIn = $('.tb-in', bar), tabs = $$('a.tb', bar)
  glass(tbIn, 24, 14, 32)
  const markTabs = () => {
    const path = norm(location.pathname), hash = location.hash
    tabs.forEach((a) => {
      const u = new URL(a.href)
      const on = norm(u.pathname) === path && (u.hash ? u.hash === hash : hash !== '#paket')
      a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
    })
  }
  markTabs()
  const tabLens = makeLens(tbIn, tabs, 'tab')
  addEventListener('hashchange', () => { markTabs(); tabLens && tabLens.home() })
  /* tab bawah mengikuti layanan yang dimatikan admin: tidak ada yang perlu disembunyikan (semua tab inti) */
  root.classList.add('has-tabbar')

  /* ---------- 5. drawer & menu profil: kaca + highlight yang mengikuti ---------- */
  const hoverPill = (box, sel, cls = 'gpill') => {
    if (!box || box._pill) return
    box._pill = true
    const pill = doc.createElement('i'); pill.className = cls; pill.setAttribute('aria-hidden', 'true'); box.prepend(pill)
    box.classList.add('has-pill'); if (getComputedStyle(box).position === 'static') box.style.position = 'relative'
    let hide
    const go = (el) => {
      clearTimeout(hide)
      const b = box.getBoundingClientRect(), r = el.getBoundingClientRect()
      pill.style.opacity = 1; pill.style.height = r.height + 'px'
      pill.style.width = r.width + 'px'
      pill.style.transform = `translate3d(${r.left - b.left + box.scrollLeft}px,${r.top - b.top + box.scrollTop}px,0)`
    }
    const off = () => { hide = setTimeout(() => { pill.style.opacity = 0 }, 60) }
    box.addEventListener('pointerover', (e) => { const el = e.target.closest(sel); if (el && box.contains(el)) go(el) })
    box.addEventListener('focusin', (e) => { const el = e.target.closest(sel); if (el) go(el) })
    box.addEventListener('pointerleave', off); box.addEventListener('focusout', off)
  }
  const dr = $('#dr')
  if (dr) { glass(dr, 20, 12, 28) }
  const bindPm = () => {
    const pm = $('#pm'); if (!pm || pm._lg) return
    glass(pm, 22, 14, 24)
    hoverPill(pm, '.pm-it:not([role=none])')
    $$('.pm-it', pm).forEach((a) => a.classList.add('lgi'))
    const btn = $('#pmbtn')
    /* menu tumbuh dari foto profil: titik asal animasi = pusat tombol */
    const setOrigin = () => {
      if (!btn) return
      const b = btn.getBoundingClientRect(), r = pm.getBoundingClientRect()
      pm.style.transformOrigin = `${b.left + b.width / 2 - r.left}px ${b.top + b.height / 2 - r.top}px`
    }
    btn && btn.addEventListener('click', setOrigin, true)
    const mo = new MutationObserver(() => { if (pm.classList.contains('open')) { setOrigin(); refract(pm) } })
    mo.observe(pm, { attributes: true, attributeFilter: ['class'] })
  }
  bindPm()
  new MutationObserver(bindPm).observe(doc.body, { childList: true })
  if (typeof ready !== 'undefined' && ready.then) ready.then(() => { bindPm(); topLens && topLens.home(true) })

  /* panel/kartu: sorot spekular mengikuti pointer (hanya perangkat dengan kursor) */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
    let raf = 0, lastEl = null
    doc.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.card,.panel,.plan,.tile,.lgx')
      if (lastEl && lastEl !== el) { lastEl.style.removeProperty('--mx'); lastEl.style.removeProperty('--my') }
      lastEl = el; if (!el) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px')
      })
    }, { passive: true })
  }
  addEventListener('resize', () => $$('.lgx').forEach(refract))
  window.LiquidGlass = { glass, refract, supported: CAN_REFRACT }
})()
