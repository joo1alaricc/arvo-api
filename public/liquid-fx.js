/* liquid-fx.js — animasi cahaya Liquid Glass untuk sidebar, menu profil, dropdown & bar atas.
   Mengisi --lg-ang (putaran tepi pelangi), --lg-live (intensitas), --sw (posisi pita cahaya), --lx/--ly (sorot jari).
   Dimuat setelah glass.js. */
(() => {
  'use strict'
  const doc = document
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const S = new WeakMap()
  const st = (el) => {
    let s = S.get(el)
    if (!s) { s = { ang: 0, live: 0, sw: -40, lx: 50, ly: 0, hold: false, raf: 0, sweepT: 0, px: null }; S.set(el, s) }
    return s
  }
  const ease = (t) => 1 - Math.pow(1 - t, 3)
  const paint = (el, s) => {
    const p = el.style
    p.setProperty('--lg-ang', s.ang.toFixed(1) + 'deg')
    p.setProperty('--lg-live', s.live.toFixed(3))
    p.setProperty('--sw', s.sw.toFixed(1) + '%')
    p.setProperty('--lx', s.lx.toFixed(0) + 'px')
    p.setProperty('--ly', s.ly.toFixed(0) + 'px')
  }
  const tick = (el) => {
    const s = st(el); s.raf = 0
    if (s.sweepT) {
      const t = Math.min(1, (performance.now() - s.sweepT) / 950)
      s.sw = -40 + 190 * ease(t)
      s.ang += 2.4
      if (t >= 1) s.sweepT = 0
    }
    if (!s.hold) s.live *= 0.93
    if (s.live < 0.015) s.live = 0
    s.ang += s.live * 1.2          // tepi pelangi terus berputar pelan selama aktif
    paint(el, s)
    if (s.live > 0 || s.hold || s.sweepT) s.raf = requestAnimationFrame(() => tick(el))
  }
  const kick = (el, amt = 1) => {
    if (reduce) return
    const s = st(el); s.live = Math.max(s.live, amt)
    if (!s.raf) s.raf = requestAnimationFrame(() => tick(el))
  }
  const sweep = (el) => { if (reduce) return; const s = st(el); s.sweepT = performance.now(); s.sw = -40; kick(el, 1) }

  const bind = (el) => {
    if (!el || el._fx) return
    el._fx = true
    const s = st(el)
    paint(el, s)
    const pos = (x, y) => {
      const r = el.getBoundingClientRect()
      s.lx = x - r.left; s.ly = y - r.top
      if (s.px != null) s.ang += (x - s.px) * 0.45
      s.px = x
    }
    // scroll di dalam panel: pita cahaya mengikuti posisi scroll, tepi pelangi berputar sesuai kecepatan
    const last = new WeakMap()
    el.addEventListener('scroll', (e) => {
      const sc = e.target; if (!sc || sc.scrollTop == null) return
      const prev = last.get(sc) || 0, d = sc.scrollTop - prev; last.set(sc, sc.scrollTop)
      const max = Math.max(1, sc.scrollHeight - sc.clientHeight)
      s.sw = -20 + 120 * (sc.scrollTop / max)
      s.ang += d * 0.6
      kick(el, Math.min(1, 0.45 + Math.abs(d) / 30))
    }, { capture: true, passive: true })
    el.addEventListener('pointerdown', (e) => { s.hold = true; s.px = e.clientX; pos(e.clientX, e.clientY); kick(el, 1) })
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !s.hold) { pos(e.clientX, e.clientY); kick(el, 0.5) } else if (s.hold) { pos(e.clientX, e.clientY); kick(el, 1) } })
    const up = () => { s.hold = false; s.px = null; kick(el, s.live) }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => { if (s.hold) up() })
    // saat browser mengambil alih untuk scroll, pointer dibatalkan: touchmove tetap jalan
    el.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) { s.px = t.clientX; pos(t.clientX, t.clientY); kick(el, 1) } }, { passive: true })
    el.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) { pos(t.clientX, t.clientY); kick(el, 1) } }, { passive: true })
    el.addEventListener('touchend', () => { s.px = null; kick(el, s.live) }, { passive: true })
    return s
  }

  // sidebar & menu profil: sapuan cahaya setiap kali dibuka
  const watchOpen = (el) => {
    if (!el || el._fxo) return
    el._fxo = true
    bind(el)
    let was = el.classList.contains('open')
    new MutationObserver(() => {
      const now = el.classList.contains('open')
      if (now && !was) sweep(el)
      was = now
    }).observe(el, { attributes: true, attributeFilter: ['class'] })
  }
  const init = () => {
    watchOpen(doc.getElementById('dr'))
    watchOpen(doc.getElementById('pm'))
    const nav = doc.querySelector('.nav')
    if (nav && !nav._fx) {
      bind(nav)
      let y = scrollY
      addEventListener('scroll', () => { const d = scrollY - y; y = scrollY; const s = st(nav); s.ang += d * 0.35; kick(nav, Math.min(1, 0.3 + Math.abs(d) / 40)) }, { passive: true })
    }
  }
  init()
  doc.addEventListener('DOMContentLoaded', init)
  if (typeof ready !== 'undefined' && ready && ready.then) ready.then(init)

  // dropdown dibuat dinamis (common.js): beri refraksi + animasi yang sama seperti sidebar
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue
      if (n.classList && n.classList.contains('sel-m')) {
        bind(n)
        if (window.LiquidGlass && !n._lg) window.LiquidGlass.glass(n, 18, 12, 22)
        sweep(n)
      } else if (n.id === 'pm') watchOpen(n)
    }
  }).observe(doc.body, { childList: true, subtree: true })
})()
