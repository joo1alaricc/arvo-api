/* Tools › Temp Mail: buat alamat email sementara, terima pesan masuk (tanpa kirim email). Semua pengguna yang login. */
const el = $('#app'); el.classList.add('up')
const st = document.createElement('style')
st.textContent = `.up{max-width:600px}.up h1{font-size:19px;margin:0 0 2px}.up>.sub{font-size:12.5px;line-height:1.45;margin:0 0 12px}.up .card{margin-bottom:10px}.up .card-h{padding:10px 12px;font-size:13px}.up .card-b{padding:11px 12px}.up .opt{display:flex;gap:8px;align-items:center;margin:0 0 4px;font-size:12.5px}.up .opt input{flex:1;min-width:0;padding:8px 9px}.up .opt .at{color:var(--mut);font-size:12px;white-space:nowrap}.up .msg{margin:8px 0 0;font-size:12.5px;white-space:pre-wrap;overflow-wrap:anywhere}.up .msg:empty{display:none}.up .row{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(127,127,127,.18)}.up .row:first-child{border-top:0}.up .inf{min-width:0;flex:1}.up .inf b{display:block;font-size:13px;overflow-wrap:anywhere}.up .inf small{display:block;color:var(--mut);font-size:11.5px;margin-top:1px}.up .acts{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.up .btn.sm{padding:6px 10px;font-size:12px}.up .mrow{cursor:pointer}.up .mrow.un b{font-weight:800}.up .mrow.un b:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--g);margin-right:6px}.up .snip{color:var(--mut);font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.up pre.body{white-space:pre-wrap;overflow-wrap:anywhere;font:12.5px/1.5 inherit;margin:8px 0 0;max-height:420px;overflow:auto}.up iframe{width:100%;height:420px;border:1px solid rgba(127,127,127,.3);border-radius:8px;background:#fff;margin-top:8px}.up .tabs{display:flex;gap:6px;margin-top:8px}.up .mono{font-family:'JetBrains Mono',monospace;font-size:12px}`
document.head.append(st)

let S = { domain: '', limit: 0, used: 0, ttl_hours: 72, accounts: [] }, cur = ''
const ago = (t) => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(t)) / 1000))
  return s < 60 ? 'baru saja' : s < 3600 ? Math.round(s / 60) + ' menit lalu' : s < 86400 ? Math.round(s / 3600) + ' jam lalu' : Math.round(s / 86400) + ' hari lalu'
}
const q = (o) => new URLSearchParams(o).toString()

const render = () => {
  el.innerHTML = `<h1>Temp Mail</h1><p class="sub" id="lim">Email sementara untuk menerima kode verifikasi. Hanya bisa menerima, tidak bisa mengirim.</p>
  <div class="card"><div class="card-h"><span>Buat alamat baru</span></div><div class="card-b">
    <div class="opt"><input id="nm" maxlength="30" placeholder="nama (kosong = acak)" autocapitalize="off" autocomplete="off" spellcheck="false"><span class="at" id="dom"></span></div>
    <button class="btn sm" id="mk" style="margin-top:8px">Buat email</button><p class="msg" id="m"></p>
  </div></div>
  <div class="card"><div class="card-h"><span>Email saya</span></div><div class="card-b" id="acc"><p class="sub" style="margin:0">Memuat…</p></div></div>
  <div class="card" id="box" style="display:none"><div class="card-h"><span id="bt">Kotak masuk</span><button class="btn sm" id="rf">Segarkan</button></div><div class="card-b" id="inb"></div></div>
  <div class="card" id="rd" style="display:none"><div class="card-h"><span>Pesan</span><button class="btn sm" id="cl">Tutup</button></div><div class="card-b" id="mb"></div></div>`
  $('#mk').onclick = create
  $('#rf').onclick = () => openBox(cur)
  $('#cl').onclick = () => ($('#rd').style.display = 'none')
  el.onclick = onClick
  loadAccounts()
}

const loadAccounts = async () => {
  const box = $('#acc')
  try {
    S = await api('/tools/tempmail/accounts')
    $('#dom').textContent = '@' + S.domain
    $('#lim').textContent = `${S.used}/${S.limit} alamat dipakai · pesan dihapus otomatis setelah ${S.ttl_hours} jam · hanya menerima email.`
    box.innerHTML = S.accounts.length ? S.accounts.map((a) => `<div class="row"><div class="inf"><b class="mono">${esc(a.address)}</b><small>${a.messages} pesan${a.unread ? ` · ${a.unread} baru` : ''} · dibuat ${esc(ago(a.created_at))}</small></div>
      <div class="acts"><button class="btn sm" data-o="${esc(a.address)}">Buka</button><button class="btn sm" data-c="${esc(a.address)}">Salin</button><button class="btn sm" data-da="${esc(a.address)}">Hapus</button></div></div>`).join('')
      : '<p class="sub" style="margin:0">Belum ada alamat. Buat satu di atas.</p>'
  } catch (e) { box.innerHTML = `<p class="msg err">${esc(e.message)}</p>` }
}

const create = async () => {
  const b = $('#mk'), m = $('#m'); b.disabled = true
  try {
    const r = await put('/tools/tempmail/create', { name: $('#nm').value.trim() }, 'POST')
    say(m, 'Dibuat: ' + r.address); $('#nm').value = ''
    await loadAccounts(); openBox(r.address)
  } catch (e) { say(m, e.message, 1) }
  b.disabled = false
}

const openBox = async (addr) => {
  if (!addr) return
  cur = addr; $('#box').style.display = ''; $('#rd').style.display = 'none'
  $('#bt').textContent = addr
  const box = $('#inb'); box.innerHTML = '<p class="sub" style="margin:0">Memuat…</p>'
  try {
    const r = await api('/tools/tempmail/inbox?' + q({ address: addr, limit: 50 }))
    box.innerHTML = r.messages.length ? r.messages.map((x) => `<div class="row mrow${x.seen ? '' : ' un'}" data-r="${x.id}"><div class="inf"><b>${esc(x.subject)}</b><small>${esc(x.from)} · ${esc(ago(x.received_at))}</small><div class="snip">${esc(x.snippet || '')}</div></div></div>`).join('')
      : '<p class="sub" style="margin:0">Belum ada pesan. Kirim email ke alamat ini lalu ketuk Segarkan.</p>'
  } catch (e) { box.innerHTML = `<p class="msg err">${esc(e.message)}</p>` }
}

const readMsg = async (id) => {
  const card = $('#rd'), mb = $('#mb'); card.style.display = ''; mb.innerHTML = '<p class="sub" style="margin:0">Memuat…</p>'
  card.scrollIntoView({ behavior: 'smooth', block: 'start' })
  try {
    const m = await api('/tools/tempmail/read?' + q({ address: cur, id }))
    const att = (m.attachments || []).map((a) => `${esc(a.name || 'lampiran')} (${esc(a.type || '?')}, ${Math.max(1, Math.round((a.size || 0) / 1024))} KB)`).join(', ')
    mb.innerHTML = `<b>${esc(m.subject)}</b><small style="display:block;color:var(--mut);margin-top:2px">Dari ${esc(m.from)} · ${esc(ago(m.received_at))}</small>
      ${att ? `<small style="display:block;color:var(--mut);margin-top:2px">Lampiran (isi tidak disimpan): ${att}</small>` : ''}
      ${m.html ? '<div class="tabs"><button class="btn sm" data-v="t">Teks</button><button class="btn sm" data-v="h">Tampilan HTML</button></div>' : ''}
      <div id="view"></div>`
    const show = (v) => {
      const box = $('#view')
      if (v === 'h' && m.html) {   /* HTML dari pengirim: iframe sandbox tanpa skrip & tanpa akses ke situs ini */
        const f = document.createElement('iframe'); f.setAttribute('sandbox', ''); f.referrerPolicy = 'no-referrer'; f.srcdoc = m.html
        box.replaceChildren(f)
      } else { const p = document.createElement('pre'); p.className = 'body'; p.textContent = m.text || '(pesan tidak berisi teks)'; box.replaceChildren(p) }
    }
    show('t'); mb.onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) show(b.dataset.v) }
    loadAccounts()
  } catch (e) { mb.innerHTML = `<p class="msg err">${esc(e.message)}</p>` }
}

const onClick = async (e) => {
  const t = (k) => e.target.closest(`[${k}]`)
  const o = t('data-o'), c = t('data-c'), r = t('data-r'), da = t('data-da')
  if (o) return openBox(o.dataset.o)
  if (c) return copy(c.dataset.c, c)
  if (r) return readMsg(r.dataset.r)
  if (da && confirm('Hapus alamat ini beserta semua pesannya?')) {
    da.disabled = true
    try {
      await api('/tools/tempmail/account?' + q({ address: da.dataset.da }), { method: 'DELETE' })
      if (cur === da.dataset.da) { cur = ''; $('#box').style.display = 'none'; $('#rd').style.display = 'none' }
      loadAccounts()
    } catch (er) { say($('#m'), er.message, 1); da.disabled = false }
  }
}

api('/auth/me').then((user) => {
  if (!user) return (location.href = '/login.html?next=/tempmail')
  render()
}).catch((e) => {
  if (e?.status === 401) return (location.href = '/login.html?next=/tempmail')
  el.innerHTML = `<p class="msg err">${esc(e?.message || 'Gagal memuat data akun.')}</p>`
})
