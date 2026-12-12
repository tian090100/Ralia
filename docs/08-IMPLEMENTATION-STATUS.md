# Status implementasi — Ralia 0.1

Tanggal: 23 September 2026. Ini merupakan irisan pertama aplikasi yang dapat digunakan untuk evaluasi privat, bukan pemenuhan seluruh baseline SRS.

## Implementasi tersedia

- Dashboard responsif berbahasa Indonesia, kalender harian, filter olahraga, dan pilihan tanggal.
- Booking manual tersimpan di database, harga dihitung di server dan disalin ke booking.
- Penolakan bentrok pada tingkat database, termasuk permintaan bersamaan.
- Pembayaran manual sebagian/penuh, refund tercatat, dan kunci idempotensi untuk retry.
- Perubahan jadwal dengan durasi dan harga tetap, pembatalan dengan alasan, serta audit database.
- Laporan harian berdasarkan tanggal transaksi, saldo berdasarkan tanggal bermain, dan ekspor CSV booking.
- Profil venue, penambahan lapangan, dan pengaturan lapangan: olahraga, tarif, unit/minimum durasi, interval mulai, jam operasional, dan status aktif.
- Katalog rencana plugin serta pengajuan minat tersimpan; tidak mengaktifkan plugin atau membuat tagihan.
- Akses privat melalui identitas platform; setiap pemilik memiliki satu venue yang terisolasi melalui konteks server.

## Batas versi pertama

- Izin STAFF dan menu undangan tersedia; provider/email nyata belum diaktifkan. Onboarding pemilik masih manual.
- Belum ada booking mandiri pelanggan, halaman publik venue, payment gateway, WhatsApp, atau plugin operasional. Fondasi entitlement kini tersedia.
- Booking beberapa lapangan dalam satu pesanan tersedia lokal sejak 28 September 2026; DP, item tambahan, pembayaran, dan struk berada pada tingkat pesanan. Lihat [backlog enhancement](09-ENHANCEMENTS.md).
- Satu jenis olahraga per lapangan pada implementasi pertama. Lapangan serbaguna multiolahraga tetap ada dalam target SRS, belum diimplementasikan.
- Zona waktu masih WIB; booking lintas tengah malam belum tersedia.
- Kalender harian dan status selesai tersedia; tampilan mingguan belum.
- Audit booking/payment kini mencatat actor dan dapat dilihat pada detail booking; data lama belum tentu memiliki actor.
- Belum ada pembalik transaksi untuk koreksi; refund bukan pengganti prosedur koreksi historis.
- Laporan/ekspor masih per hari, belum rentang tanggal. Tidak ada impor data contoh booking pada produksi.
- Uji pemulihan backup, target performa, pemantauan produksi, kebijakan retensi, serta offboarding belum selesai; aplikasi belum dinyatakan siap operasional komersial.

## Pemetaan persyaratan

FR-03–09 dan FR-11: sebagian tersedia sesuai batas di atas. FR-02: isolasi venue dan izin STAFF tersedia; operator langganan memakai allowlist. FR-10: refund tersedia, pembalik belum. FR-12: katalog dan minat tersedia. FR-15: audit perubahan dasar tersedia. FR-01, FR-13–14, FR-16–18 belum terpenuhi penuh.

## Keputusan implementasi sementara

- Aplikasi berada di direktori `app/`, terpisah dari dokumen dan mockup awal.
- React/TypeScript dengan Vinext; database D1/SQLite; migrasi Drizzle dan trigger SQL untuk integritas.
- Publikasi privat melalui Sites untuk evaluasi pemilik, tidak mengubah produk menjadi layanan publik.
- Penggunaan identitas ChatGPT merupakan akses versi evaluasi; bukan keputusan final sistem akun pelanggan Ralia.
- Data booking dan uang disimpan di server. Browser tidak menjadi sumber kebenaran.

## Validasi 22 September 2026

- TypeScript `tsc --noEmit`: lulus.
- Build aplikasi: lulus (diulang untuk sumber final sebelum publikasi).
- `scripts/test-database.mjs`: lulus migrasi, bentrok/berdampingan, batas tenant, nominal pembayaran/refund, pembatalan, rollback perubahan, audit.
- `scripts/test-api.mjs`: lulus akses anonim ditolak, origin berbeda ditolak, dua booking bersamaan hanya satu berhasil, read-back setelah tulis, retry idempoten, batas pembayaran, booking tidak dikenal ditolak, pembatalan/refund.
- Browser lokal: login, simpan booking, dan pembayaran sebagian menghasilkan perubahan terlihat di kalender.
- Tampilan desktop dan ponsel ditinjau; ponsel tidak memiliki overflow halaman, kalender/tabel menggunakan scroll horizontal lokal.
- WebMCP: registrasi dua tool terlihat; baca booking dan buka formulir berhasil, court tidak dikenal ditolak.

Tes otomatis memakai data sintetis di database lokal. Data uji lokal tidak ikut dipublikasikan. Ini belum uji keseluruhan SRS, lintas browser, atau beban produksi.


## Validasi 23 September 2026 — pengelolaan lapangan

- TypeScript dan build aplikasi: lulus.
- `scripts/test-courts.mjs`: lulus validasi konfigurasi, tambah/retry tanpa duplikasi audit, nama duplikat, isolasi tenant, booking 120 menit, snapshot histori, serta penolakan booking lapangan nonaktif.
- Tes regresi database dan API: lulus.
- Migrasi audit penambahan lapangan 0001 diterapkan pada database lokal. Database remote belum diperbarui pada tahap ini.
- Label aksesibel dan test ID tersedia pada UI lapangan. Framework Playwright + Cucumber tetap ditunda sesuai arahan.


## Blok jadwal — 23 September 2026

Tersedia: pembuatan blok satu lapangan/tanggal, kalender dan daftar blok, pembukaan dengan alasan, audit, idempotensi, pemeriksaan bentrok booking/blok pada database. Blok tidak dihitung sebagai booking atau transaksi. Migrasi 0002 diterapkan lokal; belum diterapkan remote.

Validasi: TypeScript dan build lulus; `test-blocks.mjs` dan regresi database lulus; `test-blocks-api.mjs` lulus termasuk perlombaan booking/blok bersamaan, retry, readback, dan booking setelah pembukaan. Belum mendukung blok berulang, multi-lapangan, lintas hari, atau perubahan waktu blok secara atomik.

## Login email — implementasi belum diaktifkan

Halaman login tanpa daftar, lupa password, dan pengaturan password tersedia. Adapter Supabase Auth, cookie server, pemetaan akun-ke-venue OWNER, dan migrasi 0003 tersedia lokal. Konfigurasi provider belum tersedia sehingga login email, email undangan, dan recovery nyata belum dapat diverifikasi. Akses evaluasi lama dipertahankan sampai aktivasi. Login komersial belum dinyatakan selesai/siap pilot. Lihat app/docs/AUTH.md untuk pengaturan dan batas sesi.

Validasi login: TypeScript dan build lulus; tes autentikasi dengan provider simulasi lulus; regresi database/blok/API lulus. Browser lokal memverifikasi halaman login, kontrol tampilkan password, dan pesan jujur ketika layanan belum aktif. Belum menguji login sukses atau email nyata ke provider.

## Pembaruan visual — 24 September 2026

Palet UI diperluas: ringkasan biru/hijau/amber, aksen per olahraga, kartu plugin dan login berwarna. TypeScript dan build lulus. Dashboard dan kartu lapangan ditinjau melalui browser desktop. Perubahan ini tidak mengubah aturan booking atau data.

## Pembatasan waktu booking — 24 September 2026

UI dan API menolak pembuatan/pemindahan ke waktu mulai yang sudah lewat dalam WIB; histori dan transaksi tetap tersedia. TypeScript dan tes test-booking-time.mjs lulus: batas tepat waktu, pergantian hari WIB, interval mulai berikutnya, penolakan API dan histori jadwal tetap setelah penolakan.


## Implementasi 24 September — siklus, petugas, entitlement

Status selesai, riwayat, kebijakan terminal/payment/refund, hak server OWNER/STAFF, menu pengguna, dan fondasi langganan tersedia lokal. Migrasi 0004 diterapkan tanpa menghapus data lama. TypeScript, build, tes lifecycle (provider simulasi), auth, courts, database dan blocks lulus. Browser memverifikasi menu pengguna serta keadaan plugin belum aktif. Lihat panduan dan app/docs/LIFECYCLE-ACCESS-PLUGINS.md. Supabase/email nyata belum diuji; plugin bisnis dan billing belum tersedia.


## Tagihan booking — 27 September 2026

Tagihan gabungan, label DP/pelunasan, tambahan item manual, lintas tanggal, close/reopen/void dan halaman cetak privat tersedia lokal. Migrasi 0005 mempertahankan booking/pembayaran lama. TypeScript, build, test-billing, regresi lifecycle/courts/database/blocks dan tes API lulus. Browser mengonfirmasi DP→barang→pelunasan serta ringkasan. Belum katalog/stok, billing gateway atau koreksi jurnal tanpa pergerakan uang.


## 28 September 2026 — pesanan beberapa lapangan

Tersedia lokal: formulir 1–20 jadwal, transaksi atomik, retry, satu DP/item/tagihan/struk, riwayat seluruh jadwal, pembatalan sebagian, selesai seluruh sesi dan deduplikasi saldo/CSV. Migrasi 0006 diterapkan lokal, belum remote. test-orders mencakup SQLite bermigrasi dan handler HTTP. Tidak ada merge pesanan lama, split bill atau penambahan rincian setelah simpan.

Verifikasi akhir: TypeScript dan build lulus; test-orders serta regresi API booking/blok lulus. Uji dua request pesanan bersamaan di D1 lokal menghasilkan satu pemenang, dua rincian, tanpa pesanan parsial. Browser mengonfirmasi satu struk dua lapangan dan saldo DP bersama. Data sintetis telah direfund/dibatalkan tanpa menghapus data pengguna.

## UI alur booking — 28 September 2026

Enhancement visual terbatas pada kalender → form booking → detail → pembayaran. Hierarki judul, kartu ringkasan, form per bagian, kartu alokasi dan nominal sisa diperbarui. Riwayat perubahan menjadi disclosure. CSS menggunakan scope booking-workspace/order-composer/booking-detail. Tidak ada perubahan schema/API/aturan transaksi. TypeScript dan build lulus; browser desktop1440 dan ponsel390 diperiksa, booking serta DP sintetis berhasil, data uji direfund/dibatalkan. Pengujian QA pengguna masih berikutnya.

## 28 September 2026 — perluasan UI dan perbaikan input angka

Desain konsisten diperluas ke seluruh workspace, autentikasi, dialog dan receipt. Komponen NumberInput memisahkan teks yang sedang diketik dari nilai angka untuk mencegah nol muncul kembali ketika kolom dikosongkan. Digunakan pada harga lapangan, jumlah/harga item, pembayaran/refund dan durasi. Required/min/max/readOnly tetap native; API tidak berubah. Browser mengonfirmasi hapus tarif lalu ketik85000 dan harga item awal kosong lalu ketik25000 menghasilkan subtotal25000 tanpa menyimpan perubahan data pelanggan. Halaman lapangan, laporan, akun, pengaturan, plugin, tagihan dan login ditinjau. Tagihan responsif diperiksa pada390px. TypeScript lulus; build diverifikasi untuk sumber final.

Validasi DP: browser mengonfirmasi nominal400000 pada sisa288500 memunculkan pesan dan mematikan Simpan, nominal tepat288500 mengaktifkan kembali Simpan. Form dibatalkan tanpa transaksi pelanggan. Tes billing SQLite/API dan TypeScript lulus.
