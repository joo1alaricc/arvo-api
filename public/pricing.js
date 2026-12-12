/* pricing.js: halaman /pricing, khusus pembelian paket. Memakai API yang sama dengan beranda (/billing/plans, /billing/orders). */
const BEST = 'vip2'   /* paket yang diberi sorotan BEST SELLER */
const price = (p, d, perm) => perm ? p.permanentPrice : Math.max(1000, Math.ceil(p.basePrice * d / p.baseDays / 100) * 100)
/* ikon sub-poin paket (gaya garis, ikut warna aksen kartu) */
const FI = {
  inf: '<path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
  verified: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
}
const fi = (n) => `<svg class="fi" viewBox="0 0 24 24" aria-hidden="true">${FI[n]}</svg>`
const feats = (p) => {
  const vip = p.tier === 'vip'
  return [
    p.daily === null ? ['inf', '<b>Request unlimited</b>'] : ['bolt', `<b>${p.daily.toLocaleString('id-ID')}</b> request / hari`],
    vip ? ['layers', 'Akses semua endpoint (termasuk khusus VIP)'] : ['plug', 'Akses endpoint Premium'],
    p.customKey ? ['key', 'Custom API key'] : null,
    ['award', vip ? 'Badge VIP' : 'Badge Premium'],
    ['verified', vip ? 'Profil centang gold & username gold berkilau' : 'Profil centang biru berkilau'],
    vip ? ['palette', 'Border profil custom (pilih warna sendiri)'] : null,
  ].filter(Boolean).map(([i, t]) => `<li>${fi(i)}<span>${t}</span></li>`).join('')
}

const grid = $('#plans'), dlg = $('#pay'), body = $('#paybody'), closeBtn = $('#payclose')
let session = { user: null }, poll
const stop = () => { clearInterval(poll); poll = null }
closeBtn.onclick = () => { stop(); dlg.close() }
dlg.addEventListener('close', stop)

Promise.all([api('/billing/plans'), ready]).then(([{ plans, min_days, max_days }, s]) => {
  session = s
  const stacking = !!(s.user && s.user.active)
  $('#pr-note').hidden = !stacking
  grid.innerHTML = ''
  plans.forEach((p) => {
    const el = document.createElement('article'); el.className = 'plan ' + p.tier + (p.id === BEST ? ' best' : '')
    const timed = !!p.basePrice, perm = !!p.permanentPrice
    let days = timed ? p.baseDays : 0, permanent = !timed
    el.innerHTML = `${p.id === BEST ? '<span class="ribbon">BEST SELLER</span>' : ''}<span class="tag">${p.tier === 'vip' ? 'VIP' : 'Premium'}</span><h3>${esc(p.name)}</h3>
      <div class="price"></div><ul>${feats(p)}</ul><div class="chips"></div><button class="btn">${stacking ? 'Tambah' : 'Beli'} ${esc(p.name)}</button>`
    const chips = el.querySelector('.chips'), priceEl = el.querySelector('.price')
    const draw = () => {
      priceEl.innerHTML = `${rp(price(p, days, permanent))} <small>${permanent ? 'sekali bayar, permanen' : `/ ${days} hari`}</small>`
      chips.innerHTML = ''
      if (timed) {
        ;[7, p.baseDays, 30, 90].filter((v, i, a) => a.indexOf(v) === i).forEach((v) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = v + ' hari'; b.className = !permanent && days === v ? 'on' : ''
          b.onclick = () => { days = v; permanent = false; draw() }; chips.append(b)
        })
        const i = document.createElement('input'); i.type = 'number'; i.min = min_days; i.max = max_days; i.value = days; i.ariaLabel = 'Jumlah hari'
        i.onchange = () => { days = Math.min(max_days, Math.max(min_days, +i.value || min_days)); permanent = false; draw() }; chips.append(i)
      }
      if (perm && timed) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Permanen'; b.className = permanent ? 'on' : ''
        b.onclick = () => { permanent = true; draw() }; chips.append(b)
      }
    }
    draw(); el.querySelector('.btn').onclick = () => buy(p.id, days, permanent, p); grid.append(el)
  })
  if (!plans.length) grid.innerHTML = '<p class="sub">Belum ada paket yang dijual.</p>'
}).catch((e) => (grid.innerHTML = `<p class="err">${esc(e.message)}</p>`))

const label = (name, days, permanent) => `${name} · ${permanent || !days ? 'permanen' : days + ' hari'}`
const view = (o) => {
  closeBtn.textContent = 'Tutup'
  if (o.status === 'paid') {
    body.innerHTML = `<h3>Pembayaran berhasil</h3><p class="sub">${esc(o.name)} sudah aktif di akunmu.</p><a class="btn" href="/profile.html">Buka profil</a>`
    stop(); window.hangNotice && hangNotice.refresh(); return
  }
  if (o.status !== 'pending') { body.innerHTML = '<h3>Order tidak aktif</h3><p class="sub">Silakan buat order baru.</p>'; stop(); return }
  body.innerHTML = `<h3>${esc(label(o.name, o.days))}</h3>
    <img alt="QRIS" src="${o.qris.image}"><div class="big">${rp(o.total)}</div>
    <p class="sub">Bayar sesuai nominal di atas, tanpa biaya tambahan. Halaman ini otomatis berubah setelah pembayaran terkonfirmasi. ID order: <span class="mono">${esc(o.id)}</span></p>`
}
/* Langkah 1: konfirmasi dulu. QR baru dibuat setelah user menekan "Lanjut ke Pembayaran". */
function buy(plan, days, permanent, p) {
  if (!session.user) { location.href = '/login.html?next=' + encodeURIComponent('/pricing'); return }
  stop(); closeBtn.textContent = 'Batal'
  body.innerHTML = `<h3>Konfirmasi Pembelian</h3>
    <div class="cfm"><div><span>Paket</span><b>${esc(p.name)}</b></div>
      <div><span>Durasi</span><b>${permanent ? 'Permanen' : days + ' hari'}</b></div>
      <div class="tot"><span>Total bayar</span><b>${rp(price(p, days, permanent))}</b></div></div>
    <p class="sub" style="margin:10px 0 0;font-size:12.5px">Sesuai harga paket, tanpa biaya admin atau tambahan lain.</p>
    <button class="btn" id="paygo" style="width:100%;margin-top:12px">Lanjut ke Pembayaran</button>`
  if (!dlg.open) dlg.showModal()
  $('#paygo').onclick = () => pay(plan, days, permanent)
}
async function pay(plan, days, permanent) {
  body.innerHTML = '<p class="sub" style="display:flex;gap:8px;align-items:center"><i class="spin"></i> Membuat QR pembayaran…</p>'
  try {
    const o = await put('/billing/orders', { plan, days, permanent }, 'POST')
    view(o); stop(); window.hangNotice && hangNotice.refresh()
    poll = setInterval(async () => { try { view(await api('/billing/orders/' + o.id)) } catch {} }, 4000)
  } catch (e) { closeBtn.textContent = 'Tutup'; body.innerHTML = `<p class="err">${esc(e.message)}</p>` }
}
