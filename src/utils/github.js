/* Klien GitHub tipis (REST). Token dari env GITHUB_API (diisi di dashboard Cloudflare), repo dari var GITHUB_REPO ("owner/repo"), branch dari GITHUB_BRANCH. */
const API = 'https://api.github.com'
const fail = (status, error, message) => ({ ok: false, status, error, message })

export const ghCfg = (env) => ({ token: env.GITHUB_API || '', repo: env.GITHUB_REPO || '', branch: env.GITHUB_BRANCH || 'main' })
export const ghReady = (env) => { const c = ghCfg(env); return !!(c.token && /^[\w.-]+\/[\w.-]+$/.test(c.repo)) }
const notReady = () => fail(503, 'github_off', 'GitHub belum dikonfigurasi. Isi GITHUB_REPO di wrangler.toml dan tambahkan GITHUB_API di dashboard Cloudflare (Settings > Variables and Secrets)')

const call = async (env, path, init = {}) => {
    const { token } = ghCfg(env)
    const res = await fetch(API + path, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'arvo-admin', ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
        signal: AbortSignal.timeout(25000),
    })
    const data = await res.json().catch(() => ({}))
    return { res, data }
}
const errOf = (res, data) => fail(res.status === 404 ? 404 : res.status === 401 || res.status === 403 ? 502 : res.status >= 500 ? 502 : res.status,
    'github_error', `GitHub ${res.status}: ${data.message || 'gagal'}${res.status === 401 ? ' (token GITHUB_API salah/kedaluwarsa)' : ''}${res.status === 403 ? ' (token butuh izin Contents: Read & write, atau kena rate limit)' : ''}`)

/* Path aman: relatif, tanpa .., tanpa .git/ dan node_modules/ */
export const safePath = (p) => {
    p = String(p || '').replace(/\\/g, '/').replace(/^\/+/, '')
    if (!p || p.length > 300 || p.split('/').some((s) => s === '..' || s === '.' || s === '') || /(^|\/)(\.git|node_modules)(\/|$)/.test(p)) return null
    return p
}
const enc = (p) => p.split('/').map(encodeURIComponent).join('/')

export const ghStatus = async (env) => {
    const c = ghCfg(env)
    if (!ghReady(env)) return { ok: true, configured: false, repo: c.repo || null, branch: c.branch, has_token: !!c.token }
    const { res, data } = await call(env, `/repos/${c.repo}`)
    if (!res.ok) return { ok: true, configured: true, reachable: false, repo: c.repo, branch: c.branch, message: errOf(res, data).message }
    return { ok: true, configured: true, reachable: true, repo: c.repo, branch: c.branch, can_push: !!data.permissions?.push, private: !!data.private }
}

/* Semua file di branch: { path: { sha, size } } */
export const ghTree = async (env) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env)
    const { res, data } = await call(env, `/repos/${c.repo}/git/trees/${encodeURIComponent(c.branch)}?recursive=1`)
    if (!res.ok) return errOf(res, data)
    return { ok: true, truncated: !!data.truncated, files: Object.fromEntries((data.tree || []).filter((t) => t.type === 'blob').map((t) => [t.path, { sha: t.sha, size: t.size || 0 }])) }
}

export const ghGet = async (env, path) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env)
    const { res, data } = await call(env, `/repos/${c.repo}/contents/${enc(path)}?ref=${encodeURIComponent(c.branch)}`)
    if (res.status === 404) return { ok: true, exists: false }
    if (!res.ok) return errOf(res, data)
    if (Array.isArray(data)) return fail(400, 'is_dir', 'Itu folder, bukan file.')
    let content = String(data.content || '').replace(/\n/g, '')
    if (!content && data.sha) { // file > 1 MB: ambil lewat blob API
        const b = await call(env, `/repos/${c.repo}/git/blobs/${data.sha}`)
        if (b.res.ok) content = String(b.data.content || '').replace(/\n/g, '')
    }
    return { ok: true, exists: true, sha: data.sha, content }
}

export const ghPut = async (env, path, b64, message, tries = 2) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env), cur = await ghGet(env, path)
    if (cur.ok === false) return cur
    const body = { message: String(message || `Update ${path}`).slice(0, 200), content: b64, branch: c.branch }
    if (cur.exists) { if (cur.content === b64) return { ok: true, path, unchanged: true }; body.sha = cur.sha }
    const { res, data } = await call(env, `/repos/${c.repo}/contents/${enc(path)}`, { method: 'PUT', body: JSON.stringify(body) })
    if (res.status === 409 && tries > 1) { await new Promise((r) => setTimeout(r, 700)); return ghPut(env, path, b64, message, tries - 1) }
    if (!res.ok) return errOf(res, data)
    return { ok: true, path, created: !cur.exists, commit: data.commit?.sha?.slice(0, 7) }
}

export const ghDelete = async (env, path, message) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env), cur = await ghGet(env, path)
    if (cur.ok === false) return cur
    if (!cur.exists) return { ok: true, path, missing: true }
    const { res, data } = await call(env, `/repos/${c.repo}/contents/${enc(path)}`, { method: 'DELETE', body: JSON.stringify({ message: String(message || `Delete ${path}`).slice(0, 200), sha: cur.sha, branch: c.branch }) })
    if (!res.ok) return errOf(res, data)
    return { ok: true, path, commit: data.commit?.sha?.slice(0, 7) }
}

/* Status deploy terakhir (GitHub Actions). Opsional: butuh izin Actions: Read. */
export const ghRuns = async (env) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env)
    const { res, data } = await call(env, `/repos/${c.repo}/actions/runs?branch=${encodeURIComponent(c.branch)}&per_page=5`)
    if (!res.ok) return { ok: true, runs: [], note: 'Status Actions tidak bisa dibaca (token tanpa izin Actions: Read, atau repo tanpa workflow).' }
    return { ok: true, runs: (data.workflow_runs || []).map((r) => ({ id: r.id, name: r.name, status: r.status, conclusion: r.conclusion, title: r.display_title, url: r.html_url, at: r.created_at })) }
}

/* ---------- Satu commit untuk banyak file (Git Data API) ----------
 * ghBlob: unggah isi file (base64) sebagai blob, mengembalikan sha git-nya (idempoten, sha sama = blob sama).
 * ghCommit: bangun tree baru dari HEAD branch (file baru/ubah + penghapusan), buat SATU commit, lalu majukan branch. */
export const ghBlob = async (env, b64) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env)
    const { res, data } = await call(env, `/repos/${c.repo}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: b64, encoding: 'base64' }) })
    if (!res.ok) return errOf(res, data)
    return { ok: true, sha: data.sha }
}

export const ghCommit = async (env, { message, files = [], deletes = [] }, tries = 2) => {
    if (!ghReady(env)) return notReady()
    const c = ghCfg(env), br = c.branch.split('/').map(encodeURIComponent).join('/')
    if (!files.length && !deletes.length) return fail(400, 'empty', 'Tidak ada perubahan untuk di-commit.')
    const ref = await call(env, `/repos/${c.repo}/git/ref/heads/${br}`)
    if (!ref.res.ok) return errOf(ref.res, ref.data)
    const head = ref.data.object?.sha
    const cm = await call(env, `/repos/${c.repo}/git/commits/${head}`)
    if (!cm.res.ok) return errOf(cm.res, cm.data)
    const baseTree = cm.data.tree?.sha
    /* pertahankan mode file yang sudah ada (mis. skrip executable) */
    const modes = {}
    const bt = await call(env, `/repos/${c.repo}/git/trees/${baseTree}?recursive=1`)
    if (bt.res.ok) for (const t of bt.data.tree || []) if (t.type === 'blob') modes[t.path] = t.mode
    const entries = [
        ...files.map((f) => ({ path: f.path, mode: modes[f.path] || '100644', type: 'blob', sha: f.sha })),
        ...deletes.filter((d) => modes[d]).map((d) => ({ path: d, mode: modes[d], type: 'blob', sha: null })),
    ]
    if (!entries.length) return { ok: true, unchanged: true }
    const tr = await call(env, `/repos/${c.repo}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: baseTree, tree: entries }) })
    if (!tr.res.ok) return errOf(tr.res, tr.data)
    if (tr.data.sha === baseTree) return { ok: true, unchanged: true }
    const nc = await call(env, `/repos/${c.repo}/git/commits`, { method: 'POST', body: JSON.stringify({ message: String(message || 'Update web').slice(0, 500), tree: tr.data.sha, parents: [head] }) })
    if (!nc.res.ok) return errOf(nc.res, nc.data)
    const up = await call(env, `/repos/${c.repo}/git/refs/heads/${br}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.data.sha }) })
    if (up.res.status === 422 && tries > 1) { await new Promise((r) => setTimeout(r, 700)); return ghCommit(env, { message, files, deletes }, tries - 1) } /* branch maju di tengah jalan: ulangi dari HEAD terbaru */
    if (!up.res.ok) return errOf(up.res, up.data)
    return { ok: true, commit: nc.data.sha.slice(0, 7), files: files.length, deleted: entries.filter((e) => e.sha === null).length }
}

/* ---------- Zip script bot (repo terpisah dari repo web) ----------
 * Repo dari var GITHUB_BOT_REPO ("owner/repo"), branch dari GITHUB_BOT_BRANCH (kosong = branch bawaan repo). Token memakai GITHUB_API yang sama
 * (harus punya akses Contents: Read ke repo bot). */
export const ghBotCfg = (env) => ({ repo: String(env.GITHUB_BOT_REPO || '').trim(), branch: String(env.GITHUB_BOT_BRANCH || '').trim() })
export const ghBotReady = (env) => !!ghCfg(env).token && /^[\w.-]+\/[\w.-]+$/.test(ghBotCfg(env).repo)

export const ghBotInfo = async (env) => {
    const c = ghBotCfg(env)
    if (!ghBotReady(env)) return { ok: true, configured: false, repo: c.repo || null, has_token: !!ghCfg(env).token }
    const { res, data } = await call(env, `/repos/${c.repo}`)
    if (!res.ok) return { ok: true, configured: true, reachable: false, repo: c.repo, message: errOf(res, data).message }
    const branch = c.branch || data.default_branch || 'main'
    const cm = await call(env, `/repos/${c.repo}/commits/${encodeURIComponent(branch)}`)
    return {
        ok: true, configured: true, reachable: true, repo: c.repo, branch, private: !!data.private,
        commit: cm.res.ok ? { sha: String(cm.data.sha || '').slice(0, 7), message: String(cm.data.commit?.message || '').split('\n')[0].slice(0, 120), at: cm.data.commit?.committer?.date || null } : null,
    }
}

/* Mengembalikan { ok:true, res, filename } dengan res.body berupa aliran zip (tidak dimuat ke memori). */
export const ghBotZip = async (env) => {
    if (!ghBotReady(env)) return fail(503, 'bot_repo_off', 'Repo bot belum dikonfigurasi. Isi GITHUB_BOT_REPO (owner/repo) di wrangler.toml dan pastikan secret GITHUB_API ada.')
    const c = ghBotCfg(env), { token } = ghCfg(env)
    const res = await fetch(`${API}/repos/${c.repo}/zipball${c.branch ? '/' + encodeURIComponent(c.branch) : ''}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'arvo-admin' },
        redirect: 'follow',
        signal: AbortSignal.timeout(60000),
    })
    if (!res.ok) { const data = await res.json().catch(() => ({})); return errOf(res, data) }
    const stamp = new Date().toISOString().slice(0, 10)
    return { ok: true, res, filename: `${c.repo.split('/')[1]}${c.branch ? '-' + c.branch.replace(/[^\w.-]+/g, '_') : ''}-${stamp}.zip` }
}

export const b64ToText = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)))
export const textToB64 = (s) => { const u = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(bin) }
