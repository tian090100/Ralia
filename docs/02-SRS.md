# SRS — Software Requirements Specification

Versi 0.2 | Seluruh persyaratan di bawah adalah usulan baseline.

## 1. Istilah

- **Venue:** satu GOR atau tempat olahraga indoor/outdoor yang dapat menyediakan beberapa jenis olahraga.
- **Tenant:** satu venue dengan website, pengguna, dan data tersendiri pada platform Ralia.
- **Lapangan:** satu unit fisik yang dapat dipesan; dapat mendukung satu atau beberapa olahraga dengan kalender ketersediaan yang sama.
- **Booking:** pemakaian satu lapangan dalam satu interval waktu.
- **Entitlement:** hak suatu venue memakai plugin pada periode tertentu.
- **Penerimaan:** uang yang dicatat telah diterima; berbeda dari nilai booking.

## 2. Peran dan izin

| Tindakan | Pemilik | Petugas | Operator platform |
|---|---|---|---|
| Kalender, booking, pembayaran | Ya | Ya | Tidak secara default |
| Refund tercatat | Ya | Tidak | Tidak secara default |
| Pengaturan venue, lapangan, tarif, staf | Ya | Tidak | Setup awal yang tercatat |
| Laporan dan ekspor keuangan | Ya | Tidak | Tidak secara default |
| Melihat katalog plugin | Ya | Ya | Ya |
| Meminta aktivasi plugin | Ya | Tidak | Tidak berlaku |
| Membuat tenant, menetapkan periode plugin | Tidak | Tidak | Ya, dengan audit |

Akses dukungan ke data operasional bukan hak otomatis operator. Mekanisme dukungan khusus harus ditetapkan sebelum dibuat.

## 3. Persyaratan fungsional

| ID | Persyaratan | Prioritas |
|---|---|---|
| FR-01 | Sistem menyediakan login, logout, pemulihan akses, dan penonaktifan akun staf. Akun nonaktif tidak dapat melanjutkan sesi. | Inti |
| FR-02 | Server membatasi setiap operasi berdasarkan pengguna, peran, dan tenant; tenant dari input pengguna tidak cukup sebagai otorisasi. | Inti |
| FR-03 | Pemilik mengatur profil venue, zona waktu, dan jam operasional; publik hanya melihat bidang yang diizinkan. | Inti |
| FR-04 | Pemilik mengatur lapangan, olahraga yang didukung, tarif per unit durasi, durasi minimum, kelipatan durasi, interval waktu mulai, serta jam operasional per lapangan (default mengikuti venue); lapangan bersejarah dinonaktifkan, bukan dihapus. | Inti |
| FR-05 | Kalender menampilkan booking aktif dan blok penutupan sesuai rentang tanggal lokal venue, dengan filter jenis olahraga dan lapangan. Filter tidak memengaruhi pemeriksaan konflik. | Inti |
| FR-06 | Petugas membuat booking dengan lapangan, jenis olahraga yang didukung lapangan, waktu, nama pelanggan, kontak opsional, dan ringkasan harga. | Inti |
| FR-07 | Server menolak bentrok booking/blok penutupan, termasuk ketika permintaan bersamaan. | Inti |
| FR-08 | Petugas mengubah waktu atau membatalkan booking dengan alasan; perubahan dicatat. | Inti |
| FR-09 | Petugas mencatat pembayaran manual penuh/sebagian dengan nominal, metode, waktu, dan referensi opsional. | Inti |
| FR-10 | Pemilik mencatat refund yang telah dilakukan; transaksi salah dikoreksi melalui entri pembalik, bukan menghapus riwayat. | Inti |
| FR-11 | Pemilik melihat nilai booking, penerimaan bersih, dan saldo belum lunas secara terpisah serta mengekspor CSV. | Inti |
| FR-12 | Katalog menampilkan keterangan plugin, status, dan masa layanan; pemilik dapat meminta aktivasi. | Inti |
| FR-13 | Operator mengaktifkan, memperpanjang, atau menghentikan entitlement dengan alasan serta audit. | Inti |
| FR-14 | Setiap operasi plugin memeriksa entitlement di server; kedaluwarsa mempertahankan akses baca riwayat sesuai izin. | Inti |
| FR-15 | Sistem mencatat perubahan penting: pelaku, tenant, objek, waktu, tindakan, serta perubahan yang relevan. | Inti |
| FR-16 | Operator membuat venue dan undangan pemilik; alamat website unik dan proses gagal tidak meninggalkan tenant siap pakai sebagian. | Inti |
| FR-17 | Pemilik membuat blok penutupan; sistem menolak penutupan yang berbenturan dengan booking aktif dan menampilkan konflik. | Inti |
| FR-18 | Plugin pilot mengelola member serta membuat seri booking mingguan melalui pratinjau konflik dan konfirmasi. | Bersyarat: plugin member dipilih |

## 4. Aturan bisnis

### Jadwal dan booking

- BR-01: satu website melayani satu tenant; sebuah booking mengacu ke tepat satu lapangan. Satu pesanan menaungi 1–20 booking, satu pelanggan, dan satu tagihan bersama.
- BR-02: interval adalah [mulai, selesai), sehingga 09.00–10.00 boleh bersebelahan dengan 10.00–11.00.
- BR-03: durasi minimum, kelipatan durasi, dan interval waktu mulai ditetapkan per lapangan dalam menit positif. Durasi harus minimal sebesar minimum dan merupakan kelipatan unit durasi; minimum juga harus kelipatan unit tersebut. Waktu mulai mengikuti interval sejak jam buka lapangan. Booking harus seluruhnya dalam jam operasional efektif lapangan. Pembatasan tanpa melewati tengah malam lokal masih usulan; dukungan lintas hari perlu diputuskan sebelum implementasi.
- BR-04: waktu disimpan sebagai waktu absolut; tanggal, jam operasional, dan laporan ditafsirkan berdasarkan zona waktu venue.
- BR-05: status booking: CONFIRMED → COMPLETED atau CANCELLED. Booking CONFIRMED/COMPLETED mengunci intervalnya; CANCELLED membebaskan interval. Booking selesai tidak boleh diubah waktunya. Penandaan selesai dilakukan petugas setelah waktu berakhir.
- BR-06: perubahan tarif tidak mengubah harga booking lama. Harga disalin ketika booking dibuat. Usulan perubahan jadwal mempertahankan nilai booking; repricing otomatis dan perubahan harga manual ditunda.
- BR-07: penonaktifan lapangan tidak membatalkan booking lama; sistem menampilkan peringatan jika masih ada booking mendatang.
- BR-08: semua pemeriksaan konflik dan penulisan harus atomik; hasil kalender sebelum tombol simpan tidak menjamin slot masih tersedia.
- BR-19: jenis olahraga tidak menentukan durasi atau tarif secara otomatis. Contoh konfigurasi, bukan standar olahraga: badminton 60 menit, futsal 60 menit, padel 90 menit, minisoccer 120 menit. Pengelola menentukan konfigurasi tiap lapangan.
- BR-20: harga booking = (durasi dalam menit / unit durasi lapangan) × tarif per unit. Simpan salinan unit, tarif, durasi, dan total pada booking. Perubahan jadwal pada FR-08 hanya memindahkan waktu pada lapangan, olahraga, dan durasi yang sama; pergantian lapangan/olahraga/durasi menggunakan pembatalan dan booking baru dengan penanganan pembayaran terpisah.
- BR-21: booking selalu mengunci lapangan fisik, apa pun olahraganya. Pada lapangan serbaguna, booking futsal menutup interval tersebut untuk olahraga lain. Lapangan fisik tidak boleh didaftarkan berulang per olahraga; konfigurasi pecah/gabung lapangan ditunda.
- BR-22: perubahan konfigurasi olahraga/durasi/jam operasional tidak mengubah booking tersimpan. Tampilkan booking mendatang yang terdampak; perubahan jadwal baru dan seri baru divalidasi terhadap konfigurasi terkini. Olahraga historis dinonaktifkan, bukan dihapus; label olahraga disalin pada booking untuk riwayat.

### Pembayaran manual

- BR-09: nilai uang disimpan sebagai bilangan bulat rupiah; nominal pembayaran harus positif dan tidak melebihi saldo booking. Pajak serta biaya tambahan belum dicakup.
- BR-10: pembayaran bersih = pembayaran sah − refund sah. Saldo booking = nilai booking − pembayaran bersih untuk booking yang tidak dibatalkan.
- BR-11: pembatalan tidak otomatis mengembalikan uang. Booking batal tidak dihitung sebagai piutang aktif; uang yang masih dipegang ditampilkan sebagai dana booking batal yang belum diselesaikan. Kebijakan biaya pembatalan masih terbuka.
- BR-12: refund tidak boleh melebihi pembayaran bersih booking. Aplikasi mencatat transaksi di luar sistem dan tidak memindahkan uang.
- BR-13: setiap pengiriman transaksi memiliki kunci idempotensi agar klik ulang tidak menggandakan pembayaran/refund. Koreksi menyimpan referensi transaksi asal, alasan, dan pelaku; transaksi pembalik hanya dapat dibuat sekali per transaksi asal.
- BR-14: laporan penerimaan menggunakan tanggal transaksi; laporan nilai booking menggunakan tanggal bermain. Refund mengurangi penerimaan pada tanggal refund, bukan mengubah penerimaan tanggal sebelumnya.

### Plugin

- BR-15: entitlement aktif jika status ACTIVE dan starts_at ≤ waktu server < ends_at. Status lain: EXPIRED atau SUSPENDED. Status kedaluwarsa efektif ditentukan waktu server meskipun proses latar terlambat.
- BR-16: perpanjangan aktif melanjutkan akhir masa sebelumnya; aktivasi setelah kedaluwarsa dimulai dari tanggal aktivasi yang dicatat. Operasi yang sama tidak boleh memperpanjang dua kali.
- BR-17: plugin habis tidak menghapus data atau membatalkan booking yang sudah dibuat. Pembuatan seri baru dan perubahan data member berhenti; booking yang sudah ada tetap tunduk pada aturan booking inti.
- BR-18: jika plugin member dipilih, seri mingguan dibuat hanya dalam rentang tanggal eksplisit. Pratinjau mencantumkan semua konflik; pengguna memilih ulang tanggal sebelum konfirmasi. Penyimpanan seluruh kejadian bersifat semua-atau-tidak-sama-sekali, dengan pemeriksaan ulang konflik. Perubahan seri massal ditunda.

## 5. Persyaratan kualitas dan verifikasi

Target berikut adalah usulan untuk sizing pilot; harus ditinjau setelah infrastruktur dipilih.

| ID | Persyaratan | Cara memverifikasi |
|---|---|---|
| NFR-01 | Isolasi tenant berlaku pada API, basis data, file, cache, ekspor, dan pekerjaan latar. | Uji akses silang dua tenant pada setiap jalur tersebut |
| NFR-02 | HTTPS, password di-hash dengan algoritma adaptif, pembatasan percobaan login, token pemulihan sekali pakai dan kedaluwarsa; tidak ada rahasia di log. | Pemeriksaan konfigurasi dan tes autentikasi |
| NFR-03 | Sasaran p95 API kalender dan pembuatan booking ≤ 2 detik pada data 10.000 booking/tenant dengan 20 sesi aktif; integrasi eksternal dikecualikan. | Uji beban dengan dataset dan lingkungan terdokumentasi |
| NFR-04 | Tidak ada booking tumpang tindih atau pembayaran ganda akibat konkurensi maupun retry. | Tes integrasi permintaan serentak dan idempotensi |
| NFR-05 | Target backup harian, kehilangan data maksimum 24 jam dan pemulihan maksimum 8 jam. | Simulasi restore dan pencatatan waktu sebelum pilot |
| NFR-06 | Alur inti berfungsi pada lebar layar 360px dan desktop; formulir dapat dipakai dengan keyboard, label jelas, status tidak hanya berupa warna. | Pemeriksaan manual mobile dan aksesibilitas |
| NFR-07 | Kesalahan server memiliki ID korelasi; log menghindari password, token, dan kontak lengkap pelanggan. | Pemeriksaan log skenario gagal |
| NFR-08 | Ekspor CSV menetralkan nilai yang dapat dieksekusi sebagai formula spreadsheet. | Uji ekspor berisi awalan berbahaya |

## 6. Antarmuka dan batas integrasi

Antarmuka: halaman publik, dashboard pemilik/petugas, dan panel operator. Backend menjadi sumber otoritas jadwal, uang, dan entitlement. MVP tidak bergantung pada payment gateway atau WhatsApp. Mekanisme pengiriman undangan dan pemulihan akses perlu dipilih sebelum FR-01/FR-16 dibuat.

Kontrak endpoint, format error, skema request/response, migrasi, dan spesifikasi UI terperinci dibuat setelah keputusan lingkup dan teknologi; spesifikasi tersebut belum tersedia dalam versi ini.

## Implementasi FR-17 — blok jadwal (23 September 2026)

Blok satu lapangan/tanggal WIB dengan rentang [mulai,selesai), alasan wajib, status ACTIVE/RELEASED. Bentrok booking aktif atau blok aktif ditolak secara atomik di database. Booking baru dan pemindahan booking memeriksa blok. Pembukaan blok wajib alasan, mempertahankan histori dan audit. Tidak mengubah jam operasional atau pembayaran. Blok boleh sepanjang hari (0–1440 menit); tidak mengikuti unit tarif. Pengeditan rentang, pengulangan, lintas hari, dan multi-lapangan belum tersedia. Izin saat ini pemilik; peran petugas tetap pekerjaan berikutnya.

## Penegasan cakupan FR-01/FR-16 — D-008

Tidak tersedia pendaftaran akun/venue mandiri secara publik. Operator menyiapkan undangan pemilik untuk venue yang ditentukan; pemilik mengundang petugas dalam venue sendiri. Penerima undangan menentukan password sendiri melalui token sekali pakai yang kedaluwarsa. Form login memuat email, password, kontrol tampilkan/sembunyikan password, Masuk, dan Lupa password; keberhasilan mengarah ke Jadwal booking. Pesan gagal tidak membedakan email tidak dikenal dan password salah. Implementasi autentikasi komersial masih belum tersedia; detail penyedia serta hak pembatalan/blok untuk petugas tetap terbuka.

### Status implementasi login

UI login, lupa password, dan pengaturan password sudah tersedia. Jalur API provider serta membership OWNER sudah disiapkan, dengan tes simulasi. FR-01/FR-16 belum selesai end-to-end: aktivasi provider, pengiriman undangan/pemulihan nyata, UI manajemen petugas, dan validasi sesi produksi masih terbuka. Detail batas token dan setup ada di app/docs/AUTH.md.

## BR-23 — waktu booking mendatang (disepakati)

Booking baru dan target pemindahan wajib memiliki waktu mulai > waktu server saat validasi, dengan tanggal/jam diinterpretasikan sebagai WIB. Tepat waktu mulai ditolak. Retry booking yang sudah tersimpan dengan ID/payload sama tetap mengembalikan hasil lama tanpa membuat record baru. Tidak membatasi pembacaan histori atau penyelesaian pembayaran/refund.


## Pembaruan siklus booking, akses, dan plugin

Implementasi 24 September 2026: FR status booking menggunakan CONFIRMED/COMPLETED/CANCELLED; terminal tidak dapat dibuka kembali. STAFF hanya baca/buat/pindah/selesai/penerimaan, OWNER mengurus pembatalan/refund/pengaturan. Entitlement starts <= now < ends, operator allowlist, optimistic version dan retry idempoten wajib. Catatan konfigurasi dilindungi; modul plugin operasional belum tersedia. Rincian kontrak: ../app/docs/LIFECYCLE-ACCESS-PLUGINS.md.


## Tagihan booking — 27 September 2026

FR-BILL-01: total = snapshot biaya lapangan + item ACTIVE; saldo = total − net payments. FR-BILL-02: DP/PAYMENT/SETTLEMENT, nominal SETTLEMENT tepat saldo. FR-BILL-03: OPEN tetap dapat tambahan walau lunas; CLOSED hanya bila COMPLETED dan lunas. FR-BILL-04: reopen/void/refund OWNER dengan alasan koreksi; petugas add/payment/close. FR-BILL-05: idempotensi item/payment, version checking, audit dan isolasi venue wajib di server/database. FR-BILL-06: daftar piutang semua tanggal dan cetak privat. Rincian batas: ../app/docs/BILLING.md.


## Pesanan dan tagihan bersama — 28 September 2026

- Pesanan baru memiliki 1–20 booking dengan pelanggan yang sama; tanggal, lapangan dan durasi boleh berbeda.
- Validasi waktu mendatang, operasi, durasi, lapangan aktif dan konflik berlaku pada setiap rincian. Seluruh penulisan, bill dan audit atomik.
- ID pesanan dan payload identik bersifat idempoten; ID sama dengan data berbeda ditolak 409.
- Pembayaran/item/struk dari ID jadwal mana pun di-normalisasi ke pesanan setelah verifikasi venue. Tidak ada alokasi DP terpisah per lapangan.
- Pembatalan satu jadwal terkonfirmasi mengurangi sewa jika masih ada jadwal tidak batal. Jika paid melebihi total baru, refund selisih wajib lebih dahulu. Pembatalan jadwal terakhir ditolak selama item tambahan masih aktif.
- Pesanan seluruhnya batal mempertahankan nilai historis, dikeluarkan dari piutang, dan dananya dapat direfund. Tagihan dapat ditutup hanya jika tidak ada jadwal terkonfirmasi, ada jadwal selesai, dan total sama dengan pembayaran bersih.
- Laporan saldo dan daftar piutang menghitung satu kali per pesanan. Kalender dan jumlah booking tetap per jadwal.
