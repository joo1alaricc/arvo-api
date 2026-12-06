# Konfigurasi Uploader (Cloudflare KV, tanpa kartu)

1. Buat namespace KV:  `npx wrangler login` lalu `npx wrangler kv namespace create UPLOADS`
   (atau dashboard: Storage & databases > KV > Create Instance, nama UPLOADS). Salin `id` yang muncul.
2. Buka `wrangler.toml`, ganti `GANTI_DENGAN_ID_KV` di blok `[[kv_namespaces]]` dengan id tadi.
3. Domain CDN: `routes` sudah berisi `cloud.arvo-api.my.id` (DNS dibuat otomatis saat deploy; domain utama harus di akun Cloudflare yang sama).
   Mau domain lain? Ubah `routes` DAN `CDN_BASE`. Tidak mau subdomain? Hapus entri routes ke-2 dan isi `CDN_BASE = ""` (link jadi /f/kode.ext).
4. Deploy: `npx wrangler deploy`
5. Tes: buka /uploader (Premium 1+/admin), pilih masa berlaku, unggah file.

Batas KV gratis: 1 GB total, 1.000 tulis/hari (1 upload atau 1 ubah-expired = 1 tulis), 100.000 baca/hari, 25 MB per file.

## Endpoint API: POST /api/uploader/arvo (Premium ke atas, wajib API key)
Respons sukses:
{ "status": true, "author": "Arvo - Endpoint", "result": { "id", "key", "name", "size", "mime", "url", "expires_at" }, "timestamp": "...", "response_time": "123ms" }

ttl: detik atau 30m, 12h, 7d, 2w, 1y; 0 = permanen; tanpa ttl = 30 hari.

# 1) Kirim file (multipart)
curl -X POST "https://arvo-api.my.id/api/uploader/arvo" -H "x-api-key: KEY_KAMU" -F "file=@foto.jpg" -F "expired=7d"
# 2) Body mentah
curl -X POST "https://arvo-api.my.id/api/uploader/arvo?name=foto.jpg&expired=0" -H "x-api-key: KEY_KAMU" --data-binary @foto.jpg
# 3) Unggah ulang dari URL
curl -X POST "https://arvo-api.my.id/api/uploader/arvo" -H "x-api-key: KEY_KAMU" -H "Content-Type: application/json" -d '{"url":"https://example.com/a.jpg","expired":"30d"}'

### Contoh
```
curl -X POST "https://arvo-api.my.id/api/uploader/arvo?apikey=KEY_KAMU" \
  -F "file=@foto.jpg" \
  -F "ttl=7d"
```
`ttl` opsional (detik, atau 30m/12h/7d/1y; 0 = permanen; kosong = 30 hari).

## Catatan Sinkronisasi Endpoint
- File endpoint WAJIB ada di `src/api/<kategori>/<slug>.js` supaya terdeteksi. Endpoint upload sekarang di `src/api/uploader/arvo.js`
  (sebelumnya `src/api/upload.js`, di luar folder kategori, jadi Sinkronisasi tidak pernah melihatnya).
- Alamat publiknya `POST /api/uploader/arvo` (kategori Uploader) (bukan /api/tools/upload: itu hanya untuk halaman Uploader yang login lewat sesi, sehingga request API key/multipart ke sana ditolak bad_type).
- Sinkronisasi hanya mengubah `src/api/index.js` di GitHub. Endpoint baru aktif setelah deploy selesai.

## Endpoint uploader ke host lain (aceimg, aisense, nekohime, picsurf, quax, top4top, videy)
`POST /api/uploader/<host>`: kirim file langsung (multipart field `file`, atau body mentah dengan `?name=foto.jpg`), tanpa URL.
Alur: file disimpan sementara di CDN Arvo (kedaluwarsa 1 menit, dihapus lagi begitu selesai) -> Dinz API mengunggah ke host tujuan -> link host tujuan dikembalikan.
Butuh secret `DINZ_API`. Logika bersama ada di `src/utils/uploadProxy.js`; tiap host cuma satu file kecil di `src/api/uploader/<host>.js`.
```
curl -X POST "https://arvo-api.my.id/api/uploader/quax?apikey=KEY_KAMU" -F "file=@foto.jpg"
{ "status": true, "author": "Arvo - Endpoint", "result": { "url": "https://qu.ax/xxxx", "filename": "foto.jpg", "size": 61563 }, "timestamp": "...", "response_time": "..." }
```

## Unduh ZIP script bot (Dashboard Admin > Update web)
Isi `GITHUB_BOT_REPO = "pemilik/nama-repo"` (dan opsional `GITHUB_BOT_BRANCH`) di `wrangler.toml`, lalu deploy. Token secret `GITHUB_API` yang sama dipakai, jadi harus punya akses Contents: Read ke repo bot.

## Endpoint khusus owner (mis. /api/stats, /api/ping)
Bisa dipanggil dengan: access key admin, API key milik akun super admin (email terverifikasi di ADMIN_EMAILS), atau cookie sesi login super admin (buka langsung di browser / tombol Tes di dashboard). IP owner saja dan API key user biasa tetap dapat 404.

## Endpoint AI baru (butuh secret DINZ_API)
`GET /api/ai/simi?text=`, `/api/ai/asyntai?prompt=`, `/api/ai/upscale?url=&scale=2|4|6` (default 2, hasil langsung gambar), `/api/ai/upscale2?url=` (hasil JSON `result.url`, link sementara).
