/* Parser email (MIME) ringan tanpa dependensi, untuk handler email() Cloudflare Email Routing.
 * Mengambil: header (From, To, Subject, Date, Message-ID), isi teks, isi HTML, dan daftar lampiran (nama/tipe/ukuran saja, isinya tidak disimpan). */
const b2s = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return s }
const s2b = (s) => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u }
const text = (u8, cs) => { try { return new TextDecoder(String(cs || 'utf-8').toLowerCase()).decode(u8) } catch { return new TextDecoder().decode(u8) } }
const b64 = (s) => { try { return s2b(atob(s.replace(/[^A-Za-z0-9+/]/g, ''))) } catch { return s2b(s) } }
const qp = (s, header) => {
    s = (header ? s.replace(/_/g, ' ') : s).replace(/=\r?\n/g, '')
    const o = []
    for (let i = 0; i < s.length; i++) {
        if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.substr(i + 1, 2))) { o.push(parseInt(s.substr(i + 1, 2), 16)); i += 2 } else o.push(s.charCodeAt(i) & 255)
    }
    return Uint8Array.from(o)
}
/* RFC 2047: =?UTF-8?B?...?= / =?UTF-8?Q?...?= pada Subject, From, nama lampiran */
export const decodeWords = (v) => String(v || '').replace(/(\?=)\s+(=\?)/g, '$1$2').replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g, (_, cs, e, d) => text(e.toLowerCase() === 'b' ? b64(d) : qp(d, true), cs))
const headers = (head) => {
    const h = {}
    for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
        const i = line.indexOf(':')
        if (i > 0) { const k = line.slice(0, i).trim().toLowerCase(); if (!(k in h)) h[k] = line.slice(i + 1).trim() }
    }
    return h
}
const params = (v) => {
    const [first, ...rest] = String(v || '').split(';'), p = {}
    for (const m of rest.join(';').matchAll(/([\w*-]+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;\s]+))/g)) {
        let k = m[1].toLowerCase(), val = m[2] ?? m[3]
        if (k.endsWith('*')) { k = k.slice(0, -1); const x = /^[^']*'[^']*'(.*)$/.exec(val); try { val = decodeURIComponent(x ? x[1] : val) } catch {} }
        p[k] = val
    }
    return { value: first.trim().toLowerCase(), p }
}
const walk = (raw, out, depth) => {
    const m = /\r?\n\r?\n/.exec(raw)
    const h = headers(m ? raw.slice(0, m.index) : raw), body = m ? raw.slice(m.index + m[0].length) : ''
    const ct = params(h['content-type'] || 'text/plain'), cd = params(h['content-disposition'])
    const enc = (h['content-transfer-encoding'] || '').trim().toLowerCase()
    if (ct.value.startsWith('multipart/') && ct.p.boundary && depth < 6) {
        const parts = body.split('--' + ct.p.boundary)
        for (let i = 1; i < parts.length; i++) {
            if (parts[i].startsWith('--')) break
            walk(parts[i].replace(/^[ \t]*\r?\n/, '').replace(/\r?\n$/, ''), out, depth + 1)
        }
        return h
    }
    const bytes = enc === 'base64' ? b64(body) : enc === 'quoted-printable' ? qp(body) : s2b(body)
    const fname = ct.p.name || cd.p.filename
    if (fname || cd.value === 'attachment') { out.attachments.push({ name: decodeWords(fname || 'file').slice(0, 200), type: ct.value, size: bytes.length }); return h }
    if (ct.value === 'text/plain' && out.text == null) out.text = text(bytes, ct.p.charset)
    else if (ct.value === 'text/html' && out.html == null) out.html = text(bytes, ct.p.charset)
    return h
}
const strip = (html) => html.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()

export const parseMime = (buf) => {
    const out = { text: null, html: null, attachments: [] }
    const h = walk(b2s(new Uint8Array(buf)), out, 0)
    const plain = out.text != null ? out.text : out.html ? strip(out.html) : ''
    return {
        from: decodeWords(h.from || ''), to: decodeWords(h.to || ''), subject: decodeWords(h.subject || ''), date: h.date || '', messageId: h['message-id'] || '',
        text: plain, html: out.html || '', attachments: out.attachments, snippet: plain.replace(/\s+/g, ' ').trim().slice(0, 140),
    }
}
