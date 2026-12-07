/* ios.js: titik asal animasi menu (tumbuh dari tombol burger / foto profil) + tekan-memantul khas iOS */
(() => {
  const $ = (s) => document.querySelector(s)
  const origin = (menu, btn, vx, vy) => {
    if (!menu || !btn) return
    const b = btn.getBoundingClientRect(), m = menu.getBoundingClientRect()
    const ox = b.left + b.width / 2 - (m.width ? m.left : 10), oy = b.top + b.height / 2 - (m.height ? m.top : b.bottom)
    menu.style.setProperty(vx, Math.round(ox) + 'px'); menu.style.setProperty(vy, Math.round(oy) + 'px')
  }
  const watch = (id, btnSel, vx, vy) => {
    const el = $(id); if (!el) return
    const set = () => origin(el, $(btnSel), vx, vy)
    new MutationObserver(() => { if (el.classList.contains('open')) set() }).observe(el, { attributes: true, attributeFilter: ['class'] })
    set()
  }
  const init = () => { watch('#dr', '#mbtn', '--dr-ox', '--dr-oy') }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', init) : init()
  setTimeout(init, 600)   // drawer disisipkan common.js; coba lagi sesudahnya
  /* tekan: elemen interaktif mengecil sedikit (spring) */
  const press = (e) => { const t = e.target.closest && e.target.closest('.dr-it,.pm-it,.nb,.chips button,.ios-group .ib'); if (t) t.classList.add('pr') }
  const rel = () => document.querySelectorAll('.pr').forEach((t) => t.classList.remove('pr'))
  addEventListener('pointerdown', press, { passive: true }); addEventListener('pointerup', rel, { passive: true }); addEventListener('pointercancel', rel, { passive: true })
})()
