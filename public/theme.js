/* theme.js: memilih tema situs (diatur admin di Dashboard Admin > Tampilan). Dimuat di <head> SESUDAH link CSS, sebelum halaman digambar.
   glass = Liquid Glass (bawaan), mono = Monochrome. Tema disimpan di localStorage 'skin' dan disinkronkan dari /api/ui oleh common.js.
   Di iframe pratinjau admin, tema boleh ditimpa lewat ?skin=glass|mono. Saat mono: CSS kaca dimatikan, mono.css yang berlaku. */
(function () {
  try {
    var d = document.documentElement, q = new URLSearchParams(location.search).get('skin')
    var s = self !== top && (q === 'mono' || q === 'glass') ? q : localStorage.getItem('skin')
    if (s !== 'mono') s = 'glass'
    d.dataset.skin = s
    if (s === 'mono') {
      var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.appendChild(f)
      var off = /(^|\/)(glass|ios|liquid|liquid-lens|liquid-fx)\.css(\?|$)/
      document.querySelectorAll('link[rel=stylesheet]').forEach(function (l) { if (off.test(l.getAttribute('href') || '')) l.disabled = true })
    }
  } catch (e) {}
})()
