# API Ralia 0.1

Seluruh endpoint membutuhkan identitas platform yang dibaca server. Browser tidak mengirim tenant. Setiap operasi dibatasi ke venue milik pengguna aktif. Respons diberi `Cache-Control: no-store`.

## GET /api/workspace?day=YYYY-MM-DD

Mengembalikan `venue`, `courts`, `bookings` (tanggal bermain), `payments` (tanggal transaksi WIB), `requests`, dan nama tampilan `user`. Akun baru mendapat venue dengan empat konfigurasi lapangan awal, tanpa booking/pembayaran contoh. Read pertama juga melakukan provisioning ini; pemisahan onboarding eksplisit merupakan pengembangan berikutnya.

## POST /api/workspace

JSON dengan field `action`. Origin harus sama. Skema lengkap dan batas nilai ada di `lib/domain.ts`.

| action | Field utama | Hasil |
|---|---|---|
| book | id UUID, court, day, start (menit sejak tengah malam), duration (menit), name, phone | Booking CONFIRMED; harga server |
| payment | id UUID, booking, kind PAYMENT/REFUND, amount rupiah bulat, method Tunai/Transfer/QRIS, note | Catatan uang diterima/dikembalikan di luar aplikasi |
| cancel | booking, reason | Status CANCELLED, tanpa refund otomatis |
| reschedule | booking, day, start, reason | Waktu baru, harga/durasi tetap, konflik diperiksa |
| court | court berisi konfigurasi lengkap | Memperbarui lapangan milik tenant |
| profile | name, address, phone | Memperbarui identitas venue |
| plugin | code member/online/pos/whatsapp | Mencatat minat, bukan aktivasi |

Kesuksesan: `{ok:true}` dan ID bila relevan. Error: `{error:string}`. Status 400 validasi, 401 sesi tidak ada, 403 origin, 404 objek tidak ditemukan, 409 bentrok/saldo/state, 503 kegagalan penyimpanan. Framework dapat menghasilkan 403 teks untuk origin yang ditolak sebelum handler.

Gunakan UUID yang sama pada retry booking/pembayaran dengan payload yang sama. Kunci yang sama untuk payload berbeda ditolak. Setelah mengubah isi operasi yang sebelumnya berhasil, gunakan operasi baru. Pembayaran dan refund selalu dibatasi atomik melalui trigger database.

## Waktu dan integritas

Input menggunakan tanggal lokal WIB dan menit. Booking juga menyimpan waktu absolut UTC. Trigger memverifikasi venue lapangan, konfigurasi saat tulis, overlap interval [mulai,selesai), dan batas uang. Data tidak dihapus lewat API.

## WebMCP

`ralia_read_visible_bookings`: input `{}`, membaca tanggal yang terlihat. `ralia_start_booking_form`: input `{courtId}`, membuka formulir tanpa menyimpan. Kedua tool memakai state antarmuka yang sama dan dinonaktifkan otomatis jika browser tidak mendukung registry.

## Pengelolaan lapangan (23 September 2026)

POST `/api/workspace`: `{ action: "create_court", court }` membuat lapangan; `{ action: "court", court }` mengubah lapangan milik venue aktif. `court` berisi id, name, sport, unit, minimum, step, price, open, close, active. ID baru harus UUID v4. Menit tutup 1440 berarti akhir hari; operasional lintas hari belum didukung.

Validasi bersama berada di `lib/courts/validation.ts`; minimum harus kelipatan unit dan muat dalam jam operasional. Nama yang sama setelah trim dan SQLite lower ditolak dalam venue yang sama (409). Retry create dengan ID/data sama tidak menggandakan lapangan atau audit. ID milik venue lain tidak dapat diubah (404). Perubahan tidak memperbarui snapshot booking lama.

GET menambahkan `upcoming_count` pada setiap lapangan: booking CONFIRMED yang belum berakhir di seluruh tanggal. Penambahan lapangan dicatat oleh migrasi `0001_court_creation_audit.sql`; terapkan hanya sekali pada database yang sudah memakai migrasi 0000.

## Blok jadwal

GET workspace menambahkan `blocks` untuk tanggal terpilih, termasuk ACTIVE dan RELEASED. Field: id, court, day, start, end, reason, status, release_reason, created, venue.

POST `{action:"block",id,court,day,start,end,reason}`: UUID, tanggal kalender valid, start 0–1439, end 1–1440, end > start, alasan 3–250 karakter. Tenant ditentukan dari sesi. Blok boleh di luar jam operasional dan tidak mengikuti unit sewa. Konflik dengan booking bukan CANCELLED atau blok ACTIVE ditolak 409. ID/payload sama menghasilkan retry tanpa duplikasi; payload berbeda 409.

POST `{action:"release_block",id,reason}`: buka blok milik venue, simpan alasan, pertahankan riwayat. Tidak ditemukan 404; retry dengan alasan sama berhasil. Tidak mengubah booking/pembayaran. Trigger mencegah pengubahan waktu dan pengaktifan kembali blok RELEASED.

Trigger juga menolak pembuatan/pemindahan booking ke blok ACTIVE (409). Interval menggunakan [start,end), sehingga batas berdampingan diperbolehkan. Migrasi 0002 menambah tabel, indeks, trigger konflik dan audit BLOCK_CREATED/BLOCK_RELEASED. Rollback operasional: hentikan penulisan fitur dan pulihkan backup yang diverifikasi; jangan menghapus tabel berisi riwayat untuk rollback kode.

## Autentikasi email (menunggu konfigurasi)

POST `/api/auth/login` {email,password}; `/api/auth/recovery` {email}; `/api/auth/confirm` {token_hash,type:invite|recovery}; `/api/auth/password` {password}; `/api/auth/logout` {}. Semua POST memerlukan Origin sama. Konfigurasi kosong menghasilkan 503 pada login/recovery/confirm. Login gagal/tanpa membership menghasilkan pesan generik 401; rate limit provider 429. Session token hanya di cookie HttpOnly. Tidak ada endpoint signup. API workspace memakai identitas email hanya jika konfigurasi lengkap, dan wajib membership OWNER aktif. GET workspace menyertakan authMode email/platform untuk alur logout. Lihat AUTH.md untuk kontrak aktivasi, template token hash, usia sesi, dan keterbatasan pencabutan JWT.

### Batas waktu booking

POST book baru dan reschedule menolak start yang tidak setelah waktu server (400), memakai offset WIB. Validasi setelah pencarian retry book menjaga idempotensi booking tersimpan. Jadwal lama tidak berubah saat pemindahan ditolak.


## Pembaruan siklus booking, akses, dan plugin

Tambahan 24 September 2026: action complete dan role enforcement pada workspace; API manage untuk history, accounts, operator subscription dan plugin note. Kontrak: LIFECYCLE-ACCESS-PLUGINS.md.


## Tagihan booking — 27 September 2026

GET/POST /api/billing dan GET /tagihan/:id tersedia. Payment workspace menerima purpose dan version; total pada respons workspace adalah biaya sewa+item aktif, court_total tetap biaya sewa. Kontrak dan status error: BILLING.md.
