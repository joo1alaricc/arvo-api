/* liquid-lens.js — lensa kaca yang muncul saat menyentuh / menggeser / scroll di sidebar, menu profil & dropdown.
   Lensa berpindah (spring) ke baris yang sedang disentuh, memakai refraksi dari glass.js. */
(() => {
  'use strict'
  if (document.documentElement.dataset.skin === 'mono') return   // tema Monochrome: tanpa lensa kaca
  const doc = document, LG = window.LiquidGlass
  const ROW = '.dr-it,.dr-gh,.dr-row,.pm-it,.sel-o'
  const attach = (box, scroller = box) => {
    return   // lensa pelangi dinonaktifkan
    if (!box || box._lq) return
    box._lq = true
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative'
    const lens = doc.createElement('i'); lens.className = 'lens lq-lens'; lens.setAttribute('aria-hidden', 'true')
    box.append(lens)
    if (LG) LG.glass(lens, 14, 14)
    let cur = null, down = false, x = 0, y = 0, t
    const place = (row) => {
      const b = scroller.getBoundingClientRect(), r = row.getBoundingClientRect()
      const first = !lens.style.width
      if (first) lens.style.transition = 'none'
      const padX = 6, padY = 4
      lens.style.width = r.width + padX * 2 + 'px'
      lens.style.height = r.height + padY * 2 + 'px'
      lens.style.transform = `translate3d(${r.left - b.left + scroller.scrollLeft - padX}px,${r.top - b.top + scroller.scrollTop - padY}px,0)`
      lens.style.opacity = 1
      if (first) { void lens.offsetWidth; lens.style.transition = '' }
    }
    const find = () => {
      const el = doc.elementFromPoint(x, y), row = el && el.closest && el.closest(ROW)
      return row && box.contains(row) && !row.disabled ? row : null
    }
    const update = () => { const row = find(); if (row && row !== cur) { cur = row; place(row) } }
    const start = (cx, cy) => { clearTimeout(t); down = true; x = cx; y = cy; lens.classList.add('press'); update() }
    const move = (cx, cy) => { if (!down) return; x = cx; y = cy; update() }
    const end = () => {
      if (!down) return; down = false
      t = setTimeout(() => { lens.classList.remove('press'); lens.style.opacity = 0; cur = null }, 280)
    }
    box.addEventListener('pointerdown', (e) => start(e.clientX, e.clientY))
    box.addEventListener('pointermove', (e) => move(e.clientX, e.clientY))
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end)
    // saat browser mengambil alih untuk scroll, pointer dibatalkan tetapi touchmove tetap jalan
    box.addEventListener('touchstart', (e) => { const p = e.touches[0]; if (p) start(p.clientX, p.clientY) }, { passive: true })
    box.addEventListener('touchmove', (e) => { const p = e.touches[0]; if (p) { down = true; clearTimeout(t); lens.classList.add('press'); move(p.clientX, p.clientY) } }, { passive: true })
    box.addEventListener('touchend', end, { passive: true }); box.addEventListener('touchcancel', end, { passive: true })
    scroller.addEventListener('scroll', () => { if (down) { cur = null; update() } }, { passive: true })
  }
  const init = () => {
    const dr = doc.getElementById('dr'); if (dr) attach(dr.querySelector('.dr-nav') || dr)
    const pm = doc.getElementById('pm'); if (pm) attach(pm)
  }
  init()
  doc.addEventListener('DOMContentLoaded', init)
  if (typeof ready !== 'undefined' && ready && ready.then) ready.then(init)
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue
      if (n.classList && n.classList.contains('sel-m')) { if (LG && !n._lg) LG.glass(n, 18, 12, 22); attach(n) }
      else if (n.id === 'pm' || n.id === 'dr') init()
    }
  }).observe(doc.body, { childList: true, subtree: true })
})()
