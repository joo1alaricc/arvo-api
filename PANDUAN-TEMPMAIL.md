# Temp Mail (terima email)

Halaman **Tools › Temp Mail** (`/tempmail`, ada di menu Tools bersama Uploader, Aktivasi AM, dll). Pengguna yang sudah login bisa membuat alamat `nama@cloud.arvo-api.my.id` yang MENERIMA email dari siapa pun (Gmail, Outlook, dst). Tidak ada fitur kirim email. Ini fitur dashboard, bukan endpoint API publik (tidak muncul di daftar endpoint/playground dan tidak pakai API key).

## Setup sekali (Cloudflare Dashboard)
1. Domain `arvo-api.my.id` harus ada di Cloudflare (sudah, karena Worker dipasang di sana).
2. **Email > Email Routing** > aktifkan. Buka **Settings > Subdomains** (Add subdomain) > tambah `cloud`. Cloudflare membuat record MX/SPF untuk `cloud.arvo-api.my.id`.
3. **Routing rules > Catch-all address** (untuk subdomain `cloud`) > Action: **Send to a Worker** > pilih Worker `arvo-api` > Save, lalu aktifkan.
4. Kalau mau domain lain, ubah `MAIL_DOMAIN` di wrangler.toml (harus domain/subdomain yang Email Routing-nya aktif) lalu `npm run deploy`.

Email ke alamat yang belum dibuat user otomatis ditolak (550), jadi tidak ada sampah masuk.

## Rute internal (sesi login, dipakai halaman /tempmail)
| Fungsi | Request |
|---|---|
| Daftar alamat | `GET /api/tools/tempmail/accounts` |
| Buat alamat | `POST /api/tools/tempmail/create` body `{"name":"budi123"}` (kosong = acak) |
| Kotak masuk | `GET /api/tools/tempmail/inbox?address=...&limit=20&offset=0` |
| Baca pesan | `GET /api/tools/tempmail/read?address=...&id=1` |
| Hapus pesan | `DELETE /api/tools/tempmail/message?address=...&id=1` |
| Hapus alamat | `DELETE /api/tools/tempmail/account?address=...` |

## Batas (bisa diubah di wrangler.toml)
- Alamat per user: Free 3, Premium 10, VIP 30 (`MAIL_MAX_*`).
- Pesan per alamat: 50 terbaru (`MAIL_KEEP`); pesan dihapus otomatis setelah 72 jam (`MAIL_TTL_HOURS`, dibersihkan cron).
- Email maks 1 MB. Lampiran hanya dicatat (nama, tipe, ukuran), isinya tidak disimpan.
- Teks dipotong 200 KB, HTML 400 KB.
- HTML dari pengirim ditampilkan di iframe `sandbox` (tanpa skrip), teks polos jadi tampilan default.
