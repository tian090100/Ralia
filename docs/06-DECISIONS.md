# Register keputusan

## Disepakati dari percakapan

| ID | Keputusan | Sumber |
|---|---|---|
| D-001 | Produk ditawarkan kepada pemilik venue; setiap website mengelola satu venue. | Konfirmasi pengguna |
| D-002 | Ada fitur standar dan fitur tambahan dengan langganan masing-masing. | Ide pengguna |
| D-003 | Model awal: biaya setup Rp3–5 juta, maintenance Rp350 ribu/bulan, dan plugin berlangganan. Angka merupakan gagasan awal, bukan harga final. | Usulan komersial pengguna |
| D-004 | Saat ini memprioritaskan penentuan fitur awal dan dokumentasi, sebelum perhitungan biaya. | Instruksi terakhir pengguna |
| D-005 | Dokumentasi harus mendukung pengembangan jangka panjang, termasuk PRD dan SRS. | Instruksi terakhir pengguna |
| D-006 | Nama produk adalah Ralia. | Pengguna menyetujui nama Ralia |
| D-007 | Cakupan produk adalah booking GOR/venue olahraga, termasuk badminton, futsal, padel, minisoccer, dan olahraga lain berbasis sewa lapangan. Menggantikan fokus awal khusus badminton; satu website tetap untuk satu venue. | Perluasan cakupan dan instruksi pembaruan dokumen oleh pengguna |

## Usulan yang belum disetujui

| ID | Usulan | Alasan |
|---|---|---|
| P-001 | Satu platform bersama dengan tenant terpisah, bukan kode berbeda untuk setiap venue. | Memudahkan pembaruan dan pengelolaan plugin |
| P-002 | MVP memakai booking manual oleh petugas; booking online menjadi fitur tambahan. | Membatasi lingkup awal; pertanyaan sudah diajukan |
| P-003 | Member & Jadwal Rutin sebagai satu plugin pilot. | Menguji manfaat fitur tambahan dan entitlement; pilihan sudah ditanyakan |
| P-004 | Aktivasi langganan dicatat operator; penagihan otomatis ditunda. | Menguji siklus plugin tanpa integrasi pembayaran dahulu |
| P-005 | Plugin berakhir menjadi akses baca; riwayat dan booking inti dipertahankan. | Menjaga kesinambungan operasional |
| P-006 | Aplikasi modular dengan database relasional bersama. | Mendukung transaksi dan pengembangan awal |
| P-007 | Satu venue dapat menyediakan beberapa olahraga; konfigurasi durasi, tarif, dan jam operasional berada pada lapangan. Lapangan serbaguna berbagi satu kalender fisik. | Mendukung kebutuhan berbagai olahraga tanpa booking ganda |

## Pertanyaan terbuka dan batas pengerjaan

| ID | Pertanyaan | Usulan sementara | Harus selesai sebelum |
|---|---|---|---|
| Q-001 | Booking online sejak awal atau admin dulu? | Admin dulu | Mengunci lingkup MVP dan desain booking |
| Q-002 | Plugin pilot pertama apa? | Member & Jadwal Rutin | Desain terperinci plugin |
| Q-003 | Berapa konfigurasi awal durasi, interval mulai, dan apakah booking boleh melewati tengah malam? | Dapat dikonfigurasi per lapangan; aturan teknis BR-03 masih usulan, tanpa lintas hari untuk draf awal | Implementasi kalender/validasi waktu |
| Q-004 | Pembayaran sebagian dan kebijakan pembatalan/refund? | Pembayaran sebagian didukung; refund manual; tidak menetapkan penalti | Mengunci aturan pembayaran |
| Q-005 | Siapa yang boleh refund, melihat laporan, dan mengubah tarif? | Pemilik; petugas mengurus booking/pembayaran | Implementasi izin |
| Q-006 | Kebijakan jika maintenance platform tidak dibayar atau layanan dihentikan? | Belum ditentukan; jangan menyamakan dengan plugin kedaluwarsa | Pilot berbayar |
| Q-007 | Domain produk dan kebutuhan domain pelanggan? | Nama Ralia disepakati melalui D-006; domain belum ditentukan | Branding dan deployment |
| Q-008 | Stack, hosting, autentikasi, dan undangan akun? | Belum ditentukan | Implementasi fondasi |
| Q-009 | Retensi data pelanggan, ekspor saat berhenti, dan penghapusan? | Belum ditentukan | Penyimpanan data pelanggan nyata |
| Q-010 | Volume venue/lapangan/transaksi pilot dan target layanan? | Target uji sementara di SRS | Sizing infrastruktur dan komitmen layanan |

Tidak ada pertanyaan terbuka yang menghalangi penyusunan draf dokumentasi. Keputusan yang belum diambil tidak boleh dicatat sebagai persetujuan hanya karena tidak mendapat jawaban.

## Format ADR untuk keputusan arsitektur

Saat diperlukan, buat `docs/adr/NNNN-judul.md` dengan: status, tanggal, konteks, opsi, keputusan, alasan, konsekuensi, risiko, dan referensi persyaratan. ADR yang diganti tetap disimpan dengan rujukan ke penggantinya.

## Proses perubahan

Catat usulan → identifikasi dampak PRD/SRS/data/alur/tes → keputusan pemilik produk → perbarui dokumen terkait → implementasi. Perubahan cakupan besar memerlukan keputusan eksplisit; detail teknis rutin cukup dicatat beserta alasannya.

## Keputusan implementasi — 23 September 2026

- Disepakati: lanjut memakai stack prototipe React/TypeScript/Vinext/D1 untuk pengembangan sekarang. Kelayakan operasional dan biaya produksi tetap perlu diukur sebelum peluncuran komersial.
- Disepakati: siapkan struktur kode yang mudah diuji dengan Playwright + Cucumber; pembangunan framework automation ditunda, fokus fitur terlebih dahulu.
- Pengelolaan lapangan dilanjutkan sekarang. Kebutuhan satu pesanan untuk beberapa lapangan dicatat sebagai ENH-01; rincian pembayaran dan pembatalan kelompok masih usulan.

## D-008 — Akses melalui undangan, tanpa pendaftaran publik

Status: disepakati pengguna pada pembahasan login. Akun pemilik disiapkan saat onboarding venue; pemilik menerima tautan untuk menentukan password sendiri dan mengundang petugas melalui Pengguna & Akses. Tidak ada pendaftaran mandiri publik pada versi awal. Rancangan login memakai email/password dan pemulihan password. Ini keputusan cakupan; login khusus Ralia belum diimplementasikan.

Hak petugas untuk pembatalan dan blok jadwal masih terbuka. Penyedia autentikasi, pengiriman email undangan/pemulihan, dan mekanisme bootstrap operator perlu ditetapkan sebelum implementasi. Matriks peran baseline tetap usulan hingga rincian disepakati.

## Integrasi login yang disiapkan

Adapter Supabase Auth dibuat sebagai kandidat implementasi email/password; provider belum diaktifkan dan pilihan operasionalnya belum dikonfirmasi pengguna. Tidak ada proyek layanan eksternal, langganan, akun, atau email nyata yang dibuat/dikirim pada tahap ini. Akses OWNER memakai pemetaan eksplisit ke venue; akses petugas masih ditunda.


## Pembaruan siklus booking, akses, dan plugin

24 September: selesai tidak mensyaratkan lunas; pembatalan/refund oleh pemilik; STAFF boleh menerima pembayaran. Owner venue bukan operator Ralia secara otomatis. Aktivasi/perpanjangan memerlukan allowlist identitas server. Expiry tidak menghapus data. Mulai dari catatan konfigurasi untuk memverifikasi fondasi akses, tanpa mengklaim modul bisnis plugin sudah tersedia.


## Tagihan booking — 27 September 2026

27 September: lunas tidak sama dengan ditutup. Prepaid booking tetap boleh pembelian sebelum penutupan. DP dicatat setelah booking tersimpan, tanpa minimum/persentase wajib. Koreksi rincian memakai void+item baru; total tidak boleh kurang dari net payment sehingga refund selisih nyata lebih dulu. Tagihan CLOSED memerlukan reopen pemilik beralasan; setelah terbuka petugas dapat bekerja lagi. Barang aktif memblokir pembatalan booking. Semua ini fitur dasar, tidak membutuhkan langganan kasir.


## Keputusan 28 September 2026 — satu tagihan per pesanan

Pembayaran dan pembelian tambahan dimiliki pesanan, tanpa alokasi saldo per lapangan. Jadwal tetap entitas booking terpisah. Anchor ledger memakai ID booking pertama untuk kompatibilitas; memilih jadwal lain selalu mengarah ke bill sama. Booking lama tidak digabung otomatis. Pembatalan sebagian mempertahankan item bersama dan meminta refund jika total baru lebih kecil daripada paid.
