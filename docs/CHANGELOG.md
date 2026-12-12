# Riwayat perubahan dokumentasi

## 0.2 — 2026-09-16

- Menetapkan nama produk Ralia sesuai persetujuan pengguna.
- Memperluas fokus dari GOR badminton menjadi booking GOR/venue olahraga, termasuk futsal, padel, minisoccer, dan venue dengan beberapa olahraga.
- Menyelaraskan istilah, PRD, SRS, alur, model data, backlog, keputusan, dan onboarding.
- Mengusulkan konfigurasi durasi, tarif per unit, serta jam operasional per lapangan; menggantikan asumsi slot tetap 60 menit.
- Menambahkan aturan kalender bersama pada lapangan serbaguna, salinan harga historis, dan skenario penerimaan lintas olahraga.
- Mempertahankan pilihan booking online dan plugin pilot sebagai keputusan terbuka. Detail implementasi tetap berupa draf usulan.

## 0.1 — 2026-09-16

- Membuat baseline draf PRD, SRS, alur pengguna, rancangan arsitektur/data, backlog dan skenario penerimaan.
- Memisahkan keputusan pengguna dari usulan serta pertanyaan yang masih terbuka.
- Mengusulkan booking manual sebagai inti dan Member & Jadwal Rutin sebagai kandidat plugin pilot; belum disetujui.
- Menyediakan tata kelola dokumentasi dan daftar dokumen lanjutan sebelum coding/pilot.
- Belum ada kode aplikasi, integrasi pembayaran, deployment, atau bukti pengujian aplikasi.

## 23 September 2026

- Implementasi tambah lapangan, validasi konfigurasi bersama, penolakan nama duplikat per venue, audit pembuatan, dan informasi booking mendatang.
- Perbarui status prototipe dan kontrak API; catat enhancement booking beberapa lapangan pada ENH-01.

### Panduan pengguna — 23 September 2026

Menambahkan panduan fitur yang tersedia: akses, profil, pengelolaan lapangan, arti pengaturan waktu, kalender, booking, pembayaran, perubahan jadwal, pembatalan, refund, laporan/CSV, pengajuan minat, serta penanganan kendala.

### Blok jadwal — 23 September 2026

Tambah pembuatan/pembukaan blok dengan alasan, tampilan kalender dan riwayat, pemeriksaan konflik database dua arah, migrasi 0002, tes database/API, serta panduan penggunaan dan kontrak API.

### Keputusan login

Mencatat D-008: tanpa pendaftaran publik, onboarding pemilik dan undangan petugas. Menyelaraskan PRD/SRS; belum mengubah login prototipe.

### Halaman login Ralia

Tambah login tanpa daftar, lupa password, pengaturan password dari token undangan/recovery, integrasi provider yang belum diaktifkan, membership OWNER dan migrasi 0003. Dokumentasi membedakan UI/integrasi yang dibuat dan aktivasi email yang masih menunggu konfigurasi.

### 24 September 2026 — pembaruan visual

Menambahkan palet hijau, biru, ungu, dan amber pada ringkasan, identitas olahraga, kartu lapangan/plugin, navigasi, serta login. Warna status pembayaran tetap disertai teks. Ringkasan pada ponsel ditumpuk agar nominal terbaca.

### 24 September 2026 — cegah booking waktu lampau

Nonaktifkan booking pada tanggal/jam lampau, pilih waktu mendatang sesuai interval, perbarui UI ketika waktu berjalan, dan validasi server pada pembuatan/pemindahan. Dokumentasi aturan BR-23 dan panduan diperbarui.


## Pembaruan siklus booking, akses, dan plugin

24 September 2026: implementasi status selesai/riwayat pelaku, izin OWNER/STAFF dan pengelolaan undangan, fondasi aktivasi/perpanjangan/expiry plugin dengan gating server/database. Migrasi 0004 lokal, tes lifecycle baru, dokumentasi diperbarui. Email provider dan modul plugin bisnis belum live.


## Tagihan booking — 27 September 2026

27 September 2026: tagihan booking manual + DP/pelunasan gabungan, snapshot harga item, piutang lintas tanggal, ringkasan cetak, close/reopen pemilik, void beralasan, audit dan versi transaksi. Migrasi 0005 lokal; test-billing ditambahkan. Panduan, PRD/SRS/model/alur diperbarui.


## 28 September 2026

Pesanan beberapa lapangan dengan satu pelanggan, tagihan, DP dan struk. Form mendukung jadwal/durasi berbeda; penyimpanan seluruh rincian atomik. Pembatalan sebagian menyesuaikan sewa dengan guard refund; penutupan memeriksa seluruh sesi. Laporan saldo/CSV menghindari penggandaan total pesanan. Migrasi 0006 lokal dan test-orders ditambahkan; panduan dan spesifikasi diperbarui.

28 September 2026: percobaan UI modern pada satu alur booking. Form dibagi per bagian, ringkasan biaya dan saldo diperjelas, detail lebih lebar, riwayat dapat dibuka, tampilan responsif ditinjau. Panduan diperbarui; menunggu evaluasi QA pengguna.

28 September 2026: desain baru diperluas ke seluruh halaman dan ringkasan cetak. Input angka memakai buffer teks agar field kosong tidak langsung menjadi0; placeholder0 dapat langsung diganti dengan nominal.

28 September 2026: validasi langsung nominal DP/pembayaran terhadap sisa tagihan; pesan batas maksimum, aria-invalid dan tombol Simpan nonaktif untuk nilai tidak valid. Guard submit ditambahkan; batas transaksi server tetap dipertahankan.
