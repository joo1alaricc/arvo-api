/* Ikon inline (gaya feather) + helper kecil untuk halaman dashboard */
const ICONS = {
  user: '<circle cx="12" cy="8.4" r="3.7"/><path d="M5.2 19.6c.6-3.3 3.3-5.3 6.8-5.3s6.2 2 6.8 5.3"/>',
  mail: '<rect x="3.5" y="5.6" width="17" height="12.8" rx="3"/><path d="m4.6 8.2 7.4 5 7.4-5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 1.9"/>',
  key: '<circle cx="8" cy="15.6" r="3.9"/><path d="m10.8 12.8 8.2-8.2M16.3 7.3l2.4 2.4M13.8 9.8l1.9 1.9"/>',
  lock: '<rect x="5" y="10.6" width="14" height="9.4" rx="2.6"/><path d="M8.5 10.6V8.2a3.5 3.5 0 0 1 7 0v2.4"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4.6 16.6 4.6-4.5a1.6 1.6 0 0 1 2.2 0l3.5 3.5 1.2-1.1a1.6 1.6 0 0 1 2.2 0l1.1 1.1"/>',
  eye: '<path d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeoff: '<path d="M9.9 6.2A9 9 0 0 1 12 6c5.8 0 9 6 9 6a15 15 0 0 1-2.3 3M6.4 8.3C4.2 9.9 3 12 3 12s3.2 6 9 6c1.2 0 2.3-.3 3.3-.7"/><path d="m4.5 4.5 15 15"/>',
  copy: '<rect x="8.6" y="8.6" width="11" height="11" rx="2.6"/><path d="M15.4 8.6V7.1A2.6 2.6 0 0 0 12.8 4.5H7.1A2.6 2.6 0 0 0 4.5 7.1v5.7a2.6 2.6 0 0 0 2.6 2.6h1.5"/>',
  edit: '<path d="M5 19l.9-4L16.1 4.8a1.9 1.9 0 0 1 2.7 0l.4.4a1.9 1.9 0 0 1 0 2.7L9 18.1z"/><path d="m14.1 6.8 3.1 3.1"/>',
  trash: '<path d="M5 7h14M10 7V5.6A1.6 1.6 0 0 1 11.6 4h.8A1.6 1.6 0 0 1 14 5.6V7"/><path d="m6.6 7 .8 11.2A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.8L17.4 7M10.3 10.8v5.2M13.7 10.8v5.2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  shield: '<path d="M12 3.6 5 6.2v5.4c0 4.2 2.9 7.3 7 8.9 4.1-1.6 7-4.7 7-8.9V6.2z"/>',
  grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="2"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="2"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="2"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="2"/>',
  check: '<path d="m5 12.8 4.4 4.4L19 7.4"/>',
  x: '<path d="m7 7 10 10M17 7 7 17"/>',
  play: '<path d="M7.6 5.4v13.2l10.8-6.6z"/>',
  chev: '<path d="m7 10 5 5 5-5"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.6 15.6 4.4 4.4"/>',
  trend: '<path d="m4 16.3 5-5.4 3.5 3.1L20 6.8"/><path d="M15.2 6.8H20v4.8"/>',
  activity: '<path d="M3 12h3.6l2.2-6.2 3.6 12 2.6-9 1.4 3.2H21"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  refresh: '<path d="M19.4 12a7.4 7.4 0 1 1-2.3-5.4"/><path d="M19.6 4.9v3.9h-3.9"/>',
  logout: '<path d="M10 4.6H7a2 2 0 0 0-2 2v10.8a2 2 0 0 0 2 2h3"/><path d="m14.6 8.3 3.7 3.7-3.7 3.7M18 12H9.6"/>',
  userx: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  bag: '<path d="M5.6 8.6h12.8l-.9 10.2a1.6 1.6 0 0 1-1.6 1.4H8.1a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M9 8.6V7.6a3 3 0 0 1 6 0v1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  download: '<path d="M12 4v11M8.2 11.5l3.8 3.8 3.8-3.8"/><path d="M5 17.6V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-.4"/>',
  camera: '<path d="M4 9a2.5 2.5 0 0 1 2.5-2.5h1.1a1 1 0 0 0 .8-.4l.8-1.1a1 1 0 0 1 .8-.4h3.9a1 1 0 0 1 .8.4l.8 1.1a1 1 0 0 0 .8.4h1.1A2.5 2.5 0 0 1 20 9v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17z"/><circle cx="12" cy="12.8" r="3.3"/>',
  folder: '<path d="M3.6 8A2.5 2.5 0 0 1 6.1 5.5h3.1c.5 0 1 .2 1.3.6l.9 1c.3.4.8.6 1.3.6h5.2A2.5 2.5 0 0 1 20.4 10v7.4A2.5 2.5 0 0 1 17.9 20H6.1a2.5 2.5 0 0 1-2.5-2.6z"/>',  server: '<rect x="4" y="4.5" width="16" height="6.6" rx="2.3"/><rect x="4" y="12.9" width="16" height="6.6" rx="2.3"/><path d="M8 7.8h.01M8 16.2h.01"/>',
}
const ico = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`
const tile = (n, color = '') => `<span class="ico ${color}">${ico(n)}</span>`
const flash = (btn, text = 'Tersalin') => { const o = btn.innerHTML; btn.innerHTML = ico('check') + (btn.dataset.txt === '1' ? ' ' + text : ''); setTimeout(() => (btn.innerHTML = o), 1500) }
const fmtDT = (t) => (t ? new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–')
const toast = (t) => {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.append(d)
  setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 300) }, 2400)
}
