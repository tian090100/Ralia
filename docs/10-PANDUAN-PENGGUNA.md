# Panduan fitur dan penggunaan Ralia

Diperbarui: 23 September 2026. Berlaku untuk prototipe yang tersedia saat ini. Panduan ini menjelaskan perilaku aplikasi yang sudah dibuat; alur rencana produk tercatat terpisah di [alur pengguna](03-USER-FLOWS.md). Semua waktu aplikasi memakai WIB.

## 1. Mulai menggunakan workspace

1. Buka aplikasi lalu pilih **Masuk ke workspace**.
2. Setelah masuk, buka **Pengaturan** untuk mengisi identitas venue.
3. Buka **Lapangan** dan sesuaikan konfigurasi sebelum mencatat booking.
4. Buka **Jadwal booking** untuk mulai menerima pesanan manual.

Versi evaluasi memakai akses pemilik melalui identitas platform. Lingkungan pengembangan lokal memakai identitas uji. Izin petugas telah tersedia; penggunaannya menunggu konfigurasi layanan akun email. Akun pelanggan booking publik belum tersedia. Setiap pemilik memiliki satu venue dengan data terpisah. Empat lapangan contoh awal dapat diubah atau dinonaktifkan; booking contoh tidak otomatis dibuat.

Pada layar kecil, buka tombol menu di kiri atas untuk berpindah halaman. Tombol **Muat ulang data** mengambil data terbaru. **Keluar** berada di bagian pengguna pada menu samping.

## 2. Pengaturan identitas venue

Fungsi: mengatur nama dan kontak venue yang dikelola.

1. Pilih **Pengaturan**.
2. Isi **Nama venue** (2–80 karakter), **Alamat** (opsional, maksimal 200 karakter), dan **Nomor kontak** (opsional, maksimal 30 karakter).
3. Pilih **Simpan pengaturan**. Nama venue pada bagian atas workspace diperbarui.

Zona waktu masih tetap Asia/Jakarta; belum dapat diubah dari formulir.

## 3. Menambah dan mengatur lapangan

Fungsi: menentukan lapangan yang bisa dipesan beserta harga dan aturan waktunya.

1. Pilih **Lapangan**, lalu **Tambah lapangan**.
2. Isi pengaturan pada tabel berikut.
3. Centang **Terima booking baru** jika lapangan siap digunakan.
4. Pilih **Simpan lapangan**; lapangan muncul dalam daftar.

Untuk mengubahnya, pilih **Atur lapangan** pada kartu lapangan terkait, ubah isian, lalu simpan.

| Isian | Arti dan contoh | Batas saat ini |
|---|---|---|
| Nama lapangan | Nama untuk mengenali lapangan, misalnya Lapangan 2 | 2–60 karakter; nama duplikat dalam venue ditolak |
| Olahraga | Jenis olahraga untuk lapangan tersebut | Badminton, Futsal, Padel, Minisoccer, Basket, Tenis, Voli; satu olahraga per lapangan |
| Tarif per unit (Rp) | Harga untuk satu unit durasi. Rp80.000 dengan unit 60 menit berarti Rp80.000 per jam | Bilangan bulat Rp1.000–Rp10.000.000 |
| Unit durasi (menit) | Kelipatan lama bermain sekaligus dasar harga. Unit 60 memungkinkan 60, 120, 180 menit | 15–120 menit |
| Durasi minimum (menit) | Lama bermain paling singkat yang dapat dipesan | 15–360 menit; harus kelipatan unit dan muat dalam jam buka |
| Interval mulai (menit) | Kelipatan jam mulai dihitung dari jam buka. Buka 08.00, interval 30: mulai 08.00, 08.30, 09.00, dan seterusnya | 15–120 menit; ini bukan jeda istirahat antarbooking |
| Jam buka | Waktu paling awal untuk mulai bermain | Waktu harian dalam WIB |
| Jam tutup | Booking harus selesai paling lambat pada waktu ini | Harus setelah jam buka; 00.00 pada formulir berarti akhir hari, dapat tampil sebagai 24.00 pada ringkasan |
| Terima booking baru | Mengizinkan atau menghentikan booking baru | Nonaktif tidak membatalkan booking yang sudah ada |

**Contoh lengkap:** tarif Rp80.000, unit 60, minimum 60, interval 30, buka 08.00. Booking 08.30–10.30 berdurasi 120 menit dan berharga Rp160.000, selama waktunya tersedia.

Perubahan harga dan jam operasional tidak mengubah harga atau jadwal booking lama. Formulir menampilkan jumlah booking aktif yang belum berakhir di seluruh tanggal; periksa booking tersebut sebelum mengubah aturan. Booking lama tetap dapat dilihat meskipun lapangan nonaktif. Pemindahan jadwal harus memenuhi aturan lapangan yang berlaku saat pemindahan. Belum ada tombol hapus lapangan atau jadwal operasional berbeda per hari.

## 4. Membaca kalender dan daftar booking

Fungsi: melihat jadwal harian, slot yang terisi, dan status pembayaran.

1. Pilih **Jadwal booking**.
2. Pilih tanggal melalui kolom tanggal, panah hari sebelumnya/berikutnya, atau **Hari ini**.
3. Pilih filter olahraga untuk membatasi kolom lapangan pada kalender.
4. Klik booking pada kalender atau tombol detail di daftar booking untuk melihat rinciannya.

Kalender menampilkan booking yang tidak dibatalkan. Daftar booking juga menyertakan booking yang dibatalkan. Status pembayaran: **Belum dibayar**, **Dibayar sebagian**, atau **Lunas**; booking batal berstatus **Dibatalkan**.

Filter olahraga saat ini hanya memengaruhi kalender. Angka ringkasan, daftar booking, dan ekspor tetap mencakup seluruh olahraga pada tanggal tersebut. Pada layar kecil, kalender dan tabel dapat digeser horizontal.

## 5. Membuat booking, termasuk lebih dari satu jam

1. Pilih **Booking baru**, atau klik tombol booking pada waktu kosong di kalender.
2. Pilih **Lapangan**, **Tanggal**, dan **Jam mulai**.
3. Isi **Durasi (menit)**: 60 untuk satu jam, 120 untuk dua jam, 180 untuk tiga jam. Durasi harus mengikuti minimum dan unit lapangan; formulir saat ini membatasi hingga 720 menit.
4. Isi **Nama pelanggan** (2–80 karakter) dan **Nomor kontak** jika ada (maksimal 30 karakter).
5. Periksa durasi dan total harga, lalu pilih **Simpan booking**.
6. Setelah tersimpan, buka detail untuk mencatat uang yang sudah diterima.

Biaya lapangan = durasi ÷ unit durasi × tarif per unit. Total tagihan menambahkan item tambahan yang aktif. Server memeriksa harga, lapangan aktif, jam operasional, kelipatan waktu, dan bentrok jadwal sebelum menyimpan. Booking baru belum otomatis dibayar.

Tombol kalender tersedia per jam. Untuk mulai pukul 08.30, gunakan **Booking baru** lalu isi **Jam mulai** secara langsung sesuai interval lapangan. Mengganti pilihan lapangan mengatur ulang jam mulai dan durasi ke nilai awal lapangan tersebut; periksa kembali sebelum menyimpan.

Satu formulir kini dapat memesan beberapa lapangan. Isi pelanggan sekali, pilih **Tambah lapangan / jadwal**, lalu isi durasi 120 menit pada masing-masing lapangan. Simpan sebagai satu pesanan dengan satu tagihan. Lihat bagian Pesanan beberapa lapangan di bawah.

## 6. Mencatat pembayaran dan pelunasan

Fungsi: mencatat uang yang sudah diterima di luar aplikasi, termasuk DP.

1. Buka detail booking, lalu pilih **Catat DP / pembayaran**.
2. Isi nominal yang sudah diterima.
3. Pilih metode **Transfer**, **Tunai**, atau **QRIS**; tambahkan catatan jika perlu.
4. Pilih **Konfirmasi**. Status dan saldo diperbarui.

Contoh: total Rp160.000, DP Rp50.000 menghasilkan status dibayar sebagian dan saldo Rp110.000. Catat pembayaran berikutnya Rp110.000 untuk melunasi. Nominal harus positif dan tidak melebihi saldo. Booking batal tidak dapat menerima pembayaran baru.

Pemilihan QRIS atau Transfer hanya mencatat metode; aplikasi belum memproses pembayaran atau memverifikasi penerimaan uang secara otomatis.

## 7. Mengubah jadwal

1. Buka detail booking, pilih **Ubah jadwal**.
2. Isi tanggal baru, jam mulai, dan alasan (3–250 karakter).
3. Pilih **Konfirmasi**.

Lapangan, olahraga, durasi, harga, dan pembayaran tetap sama. Jadwal baru harus tersedia dan sesuai aturan lapangan. Jika bentrok, jadwal lama dipertahankan. Booking batal, selesai, dan booking yang waktu selesainya sudah berlalu tidak dapat dipindahkan.

Penggantian lapangan atau durasi belum tersedia melalui fitur ini. Jika perlu, batalkan booking lama dan buat booking baru; pembayaran tidak otomatis dipindahkan.

## 8. Membatalkan booking

1. Buka detail booking, pilih **Batalkan booking**.
2. Isi alasan (3–250 karakter), lalu pilih **Konfirmasi**.
3. Booking ditandai dibatalkan dan slot dapat dipesan kembali. Riwayat tetap ada dalam daftar.

Pembatalan tidak otomatis mengembalikan uang. Jika uang dikembalikan, catat refund pada booking lama. Belum tersedia pembukaan kembali booking yang dibatalkan.

## 9. Mencatat refund

1. Setelah uang dikembalikan di luar aplikasi, buka detail booking yang masih memiliki pembayaran bersih positif.
2. Pilih **Catat refund**.
3. Isi nominal, metode, dan catatan, lalu pilih **Konfirmasi**.

Refund tidak boleh melebihi pembayaran bersih yang masih tercatat. Pemilik dapat mencatat refund pada booking terjadwal, selesai, atau batal. Pada booking aktif, refund mengurangi pembayaran bersih dan dapat membuat status kembali belum lunas. Pada booking batal, refund mengurangi dana yang belum dikembalikan. Aplikasi tidak mengirim uang ke pelanggan.

## 10. Laporan harian dan ekspor CSV

1. Pilih **Laporan** dan tentukan tanggal.
2. Periksa ringkasan, transaksi, dan daftar booking.
3. Pilih **Ekspor booking CSV** untuk mengunduh daftar booking pada tanggal bermain tersebut. Ekspor juga tersedia di halaman Jadwal booking.

| Informasi | Makna |
|---|---|
| Booking aktif | Jumlah booking berstatus Terjadwal pada tanggal bermain terpilih; Tandai selesai dilakukan manual setelah akhir bermain |
| Penerimaan bersih | Pembayaran dikurangi refund yang dicatat pada tanggal transaksi terpilih, dalam WIB |
| Belum lunas / Saldo | Jumlah dan sisa tagihan booking aktif pada tanggal bermain terpilih |
| Dana booking batal | Pembayaran bersih yang masih tercatat pada booking batal dengan tanggal bermain terpilih |
| Tabel transaksi | Waktu pencatatan, jenis, metode, nominal, dan catatan transaksi pada hari tersebut |

Contoh: pelanggan membayar pada 23 September untuk bermain 25 September. Penerimaan tampil pada laporan transaksi 23 September; booking dan saldo tampil pada tanggal bermain 25 September.

CSV berisi tanggal bermain, pelanggan, lapangan, olahraga, jam mulai/selesai, nilai booking, pembayaran bersih, dan status. CSV mencakup booking batal dan seluruh olahraga pada satu tanggal; bukan ekspor rincian transaksi atau laporan rentang tanggal. Kolom total kini mencakup biaya lapangan dan item tambahan.

## 11. Fitur tambahan dan pengajuan minat

1. Pilih **Fitur tambahan** untuk membaca rencana Member & Jadwal Rutin, Booking Online, Kasir & Stok, dan Pengingat WhatsApp.
2. Pilih **Ajukan minat** pada fitur yang dibutuhkan.
3. Tombol berubah menjadi **Minat tercatat**.

Tindakan ini hanya menyimpan minat. Plugin belum dipasang atau diaktifkan, belum ada tagihan, dan harga langganan belum ditetapkan. Belum tersedia pembatalan minat dari antarmuka.

## 12. Bantuan ketika terjadi kendala

| Kendala | Tindakan |
|---|---|
| Nama lapangan sudah digunakan | Pakai nama berbeda atau edit lapangan yang sudah ada |
| Durasi minimum ditolak | Gunakan kelipatan unit, misalnya unit 60 → minimum 60 atau 120, dan pastikan muat dalam jam buka |
| Jam/durasi tidak sesuai aturan | Periksa jam buka/tutup, interval mulai, minimum, dan kelipatan unit |
| Jadwal bentrok | Muat ulang jadwal lalu pilih waktu atau lapangan lain |
| Nominal melebihi saldo | Periksa saldo untuk pembayaran, atau pembayaran bersih untuk refund |
| Semua lapangan nonaktif | Aktifkan lapangan melalui menu Lapangan sebelum membuat booking |
| Data belum tersedia | Gunakan Coba lagi atau Muat ulang data; periksa aplikasi/server lokal berjalan |
| Penyimpanan tidak jelas akibat koneksi | Periksa data terbaru sebelum membuat formulir baru. Retry dengan data sama dari formulir yang sama memakai identitas operasi yang sama untuk pembuatan booking, lapangan, dan pembayaran |
| Sesi berakhir | Masuk kembali lalu periksa data terakhir |

## 13. Batas fitur dan pemeliharaan panduan

Belum tersedia booking lintas tengah malam, pemesanan beberapa lapangan sekaligus, booking mandiri pelanggan, tarif berbeda per jam, payment gateway, serta plugin berlangganan operasional. Audit booking dan pembayaran tersedia pada Riwayat perubahan di detail booking.

Lihat [status implementasi](08-IMPLEMENTATION-STATUS.md) untuk cakupan teknis dan [API](../app/docs/API.md) untuk pengembangan. Setiap perubahan fitur perlu memperbarui bagian panduan yang sesuai, contoh penggunaan, batasan, dan tanggal dokumen. Panduan ini disusun dengan mencocokkan UI dan validasi kode; bukan laporan pengujian ulang semua langkah pada browser.

## 14. Blok jadwal untuk maintenance atau acara

Fungsi: menutup waktu tertentu agar tidak dapat dipesan, tanpa menonaktifkan seluruh lapangan.

1. Buka **Jadwal booking**, pilih tanggal, lalu lihat bagian **Blok jadwal** di bawah kalender.
2. Pilih **Blok jadwal**; tentukan lapangan, tanggal, jam mulai, jam selesai, dan alasan penutupan (3–250 karakter).
3. Gunakan format 24 jam `HH:mm`. Contoh `12:00` adalah siang; jam selesai `00:00` berarti akhir hari. `00:00–00:00` memblokir satu hari penuh.
4. Pilih **Simpan blok**. Pada tanggal yang sesuai, kalender menampilkan area abu-abu bertuliskan **Diblokir**; rinciannya tampil pada daftar blok. Jika memilih tanggal berbeda dari kalender, pindah ke tanggal tersebut untuk melihat hasilnya.
5. Untuk membuka kembali, pilih **Buka blok** pada daftar, isi alasan, lalu **Konfirmasi buka blok**. Riwayat penutupan tetap tersimpan.

Contoh: maintenance 10:00–12:00 menolak booking 11:00–12:00, tetapi mengizinkan booking mulai 12:00 jika memenuhi aturan lapangan. Blok yang berbenturan dengan booking aktif atau blok aktif lain ditolak. Booking baru dan pemindahan booking ke waktu yang diblokir juga ditolak, termasuk permintaan bersamaan. Pembatalan booking tidak membuka blok.

Satu blok berlaku untuk satu lapangan pada satu tanggal WIB. Blok boleh di luar jam operasional atau pada lapangan nonaktif, dan tidak harus mengikuti unit sewa/interval mulai. Membuka blok tidak mengaktifkan lapangan atau memperpanjang jam operasional. Penutupan beberapa hari/lapangan dibuat satu per satu. Untuk mengganti waktu blok, buka blok lama dan buat blok baru; dua langkah ini tidak atomik. Blok tidak menghasilkan tagihan, tidak masuk angka booking/pendapatan, dan tidak masuk CSV booking. Daftar blok mencakup seluruh olahraga pada tanggal terpilih; filter olahraga hanya membatasi kalender.


## 15. Halaman login Ralia

Buka `/login`. Isi email dan password dari akun undangan, lalu **Masuk**. Ikon mata menampilkan/menyembunyikan password. Tidak tersedia tombol Daftar. Jika belum memiliki akun, hubungi pemilik venue atau tim Ralia.

**Status saat ini:** tampilan dan jalur API sudah dibuat; login email serta pengiriman undangan/pemulihan belum aktif sampai layanan autentikasi dikonfigurasi. Pesan tersebut ditampilkan ketika layanan belum disiapkan. Tautan **Buka workspace evaluasi** hanya tersedia dalam mode evaluasi lama tanpa konfigurasi auth.

Setelah layanan diaktifkan: **Lupa password?** membuka form email. Hasil permintaan tidak mengungkap apakah email terdaftar. Tautan email menuju **Atur password Anda**; pilih **Lanjutkan**, isi password 12–128 karakter beserta konfirmasi, lalu simpan dan masuk kembali. Tautan yang sudah dipakai/kedaluwarsa ditolak. Halaman mengatur password bukan pendaftaran publik.

Sesi login email maksimal satu jam, kemudian perlu masuk kembali. Tombol **Keluar** berada pada bagian pengguna di menu samping. Integrasi mendukung pemilik dan petugas; menu undangan tersedia bagi pemilik setelah layanan email diaktifkan. Panduan teknis aktivasi: [AUTH](../app/docs/AUTH.md).

## 16. Warna antarmuka

Header kalender dan kartu lapangan memakai aksen per olahraga: badminton hijau, futsal biru, padel ungu, minisoccer amber, basket jingga, tenis zaitun, voli teal. Warna ini menunjukkan jenis olahraga. Status booking tetap mengikuti label: lunas hijau, sebagian biru, belum dibayar amber, dibatalkan merah muda, blok abu-abu berpola. Selalu baca label status; warna olahraga bukan indikator pembayaran.

## 17. Booking hanya untuk waktu mendatang

Tanggal yang sudah lewat tetap dapat dibuka untuk melihat riwayat, tetapi tombol Booking baru dan slot tambah booking dinonaktifkan. Pada hari ini, waktu mulai harus setelah waktu sekarang dalam WIB. Tepat pada waktu mulai, slot tidak lagi dapat dipesan. Formulir yang dibiarkan terbuka memperbarui batas waktunya; server memeriksa ulang saat disimpan.

Booking baru otomatis memilih jam mulai mendatang sesuai interval lapangan, selama durasi minimum masih muat sebelum tutup. Ketersediaan terhadap booking/blok tetap diperiksa saat penyimpanan. Jika tidak ada waktu mulai yang memenuhi aturan pada hari tersebut, pilih tanggal berikutnya. Pemindahan booking juga tidak boleh menargetkan waktu lampau. Riwayat, pencatatan pembayaran, refund, dan pembatalan tetap mengikuti aturan sebelumnya.


## Siklus booking, akses petugas, dan langganan — 24 September 2026

### Menyelesaikan booking dan melihat riwayat

1. Buka **Jadwal booking**, pilih tanggal bermain, lalu buka detail pelanggan.
2. Setelah jam bermain berakhir, pilih **Selesaikan jadwal ini**. Sebelum waktu selesai, tombol tidak dapat dipakai; server juga memeriksanya.
3. Status **Selesai** terpisah dari status pembayaran. Booking yang selesai masih dapat memiliki sisa tagihan. Catat pelunasan melalui **Catat DP / pembayaran**.
4. Bagian **Riwayat perubahan** memuat pembuatan, perpindahan, penyelesaian/pembatalan, pembayaran dan refund beserta waktu WIB, alasan/catatan, dan identitas pelaku yang tersedia. Catatan lama mungkin belum memiliki pelaku.

Aturan: booking terjadwal dapat diselesaikan atau dibatalkan; selesai dan dibatalkan adalah status akhir. Tidak ada pembukaan kembali. Booking selesai tetap muncul pada kalender historis. Pembatalan memerlukan alasan minimal 3 karakter, hanya oleh pemilik, dan tidak otomatis mengembalikan uang. Pemilik mencatat refund yang benar-benar sudah dibayar kepada pelanggan, maksimal saldo pembayaran bersih. Pembayaran masuk ditolak untuk booking dibatalkan dan tidak boleh melebihi sisa tagihan. Transaksi tidak dapat dihapus; koreksi pembukuan khusus belum tersedia. Tidak ada potongan pembatalan otomatis atau payment gateway.

### Mengelola petugas

Buka **Pengguna & akses** sebagai pemilik. Masukkan email lalu **Undang petugas**. Penerima membuka email, mengatur password, lalu login. Tidak ada pendaftaran publik dan undangan selalu menghasilkan role Petugas. Gunakan **Nonaktifkan** untuk menghentikan akses pada permintaan berikutnya atau **Aktifkan** untuk mengembalikannya. Akun pemilik tidak dapat dinonaktifkan atau diubah rolenya dari menu ini.

| Kemampuan | Pemilik | Petugas |
|---|---|---|
| Baca jadwal/detail/riwayat dan nominal booking | Ya | Ya |
| Buat/pindah/selesaikan booking | Ya | Ya |
| Catat penerimaan pembayaran | Ya | Ya |
| Batalkan booking dan catat refund | Ya | Tidak |
| Blok jadwal, atur lapangan/profil | Ya | Tidak |
| Laporan, ekspor, pengguna dan langganan | Ya | Tidak |
| Aktivasi/perpanjangan plugin | Hanya jika operator Ralia | Tidak secara default |

Petugas tetap melihat nilai dan saldo per booking untuk pekerjaan kasir. Ini bukan pembatasan kerahasiaan seluruh angka operasional. Server memeriksa izin setiap tindakan; menyembunyikan menu hanya membantu penggunaan.

**Kondisi lokal saat ini:** layanan email belum dikonfigurasi, sehingga undangan nyata belum dapat digunakan. Mode evaluasi hanya memiliki akses pemilik. Implementasi akun diuji dengan provider simulasi; tidak ada email dikirim atau password dummy dibuat. Pengaturan oleh operator tersedia di app/docs/AUTH.md.

### Langganan plugin

Di **Fitur tambahan**, lihat bagian **Langganan plugin**. Status dapat berupa Belum aktif, Terjadwal, Aktif, atau Kedaluwarsa. Waktu akhir bersifat eksklusif: tepat pada jam berakhir, akses tulis berhenti. Data catatan konfigurasi tetap dapat dibaca. Pemilik tidak dapat mengaktifkan langganan sendiri; hubungi operator Ralia.

Operator yang didaftarkan secara eksplisit melihat formulir **Aktivasi / perpanjangan** untuk venue yang sedang dibuka. Pilih plugin, isi batas akhir WIB dan alasan/referensi, lalu simpan. Aktivasi dari UI mulai saat membuka panel; perpanjangan mempertahankan tanggal mulai dan wajib menambah tanggal akhir. Langganan kedaluwarsa dapat diaktifkan kembali dengan memperpanjang akhir ke masa mendatang. Tidak ada penarikan uang, tagihan otomatis atau auto-renew.

Ini fondasi lisensi: fitur yang sudah dilindungi saat ini adalah **catatan konfigurasi plugin**. Member, booking online publik, kasir/stok, dan pengiriman WhatsApp belum diimplementasikan. Status Aktif tidak berarti modul operasional tersebut sudah tersedia. Pengajuan minat tetap terpisah dari aktivasi.


## Tagihan gabungan, DP, dan pembelian tambahan — 27 September 2026

### Alur kasir

1. Simpan booking seperti biasa, lalu buka detailnya. Bagian **Tagihan pesanan** menampilkan biaya lapangan dan sisa pembayaran. Booking boleh disimpan tanpa DP; DP dicatat sesudah booking tersimpan.
2. Pilih **Catat DP / pembayaran**, jenis **DP / uang muka**, isi uang yang sudah diterima, metode dan catatan, lalu **Simpan**. Tidak ada persentase DP wajib atau pemotongan otomatis.
3. Saat pelanggan membeli barang, pilih **Tambah item**. Isi nama (misalnya Shuttlecock), jumlah bulat, dan harga satuan rupiah. Simpan. Ulangi untuk barang lain. Tambahan ini manual dan tidak mengurangi stok.
4. Setelah waktu bermain berakhir, pilih **Tandai selesai**. Ini mengubah status sesi bermain, bukan menganggap tagihan sudah dibayar.
5. Periksa semua item, pilih **Catat DP / pembayaran** → **Pelunasan seluruh sisa**. Nominal otomatis mengikuti sisa terbaru. Catat hanya setelah uang benar-benar diterima. **Pembayaran bertahap** dapat dipakai bila pelanggan baru membayar sebagian.
6. Setelah booking selesai dan saldo nol, pilih **Tutup tagihan** untuk mengunci rincian dan transaksi.
7. Pilih **Lihat / cetak ringkasan** → **Cetak / simpan PDF**. Ringkasan terbuka ditandai sementara; yang ditutup ditandai final. Halaman ini memerlukan akun venue, bukan tautan publik pelanggan. File/PDF dapat diberikan sendiri setelah dicetak; aplikasi tidak otomatis mengirimkannya.

Contoh: lapangan 2 jam Rp160.000 + 2 shuttlecock × Rp25.000 + 3 air mineral × Rp5.000 = Rp225.000. DP Rp50.000 menghasilkan sisa pelunasan Rp175.000. Setelah pelunasan, pembayaran bersih Rp225.000 dan saldo Rp0.

### Lunas berbeda dengan ditutup

**Lunas** berarti jumlah pembayaran bersih sama dengan total saat itu. Sebelum tagihan ditutup, petugas masih boleh menambah pembelian meskipun biaya lapangan sudah dibayar penuh. **Ditutup** berarti sesi sudah selesai dan rincian final telah diperiksa. Tagihan ditutup menolak penambahan item, pembayaran, refund, dan pembatalan item sampai pemilik membuka koreksi.

Booking lama dimigrasikan menjadi tagihan terbuka, dengan biaya dan pembayaran tetap. Pembayaran historis diberi kategori Pembayaran, bukan ditebak sebagai DP. Biaya lapangan tetap memakai harga saat booking; harga satuan item disimpan saat ditambahkan. Perubahan tarif lapangan tidak mengubah nilai historis.

### Tagihan lintas tanggal

Menu **Tagihan belum lunas** tersedia untuk pemilik dan petugas. Daftar memuat semua tanggal, termasuk booking masa depan tanpa DP dan booking selesai yang belum lunas. Pilih **Buka tagihan [nama]** untuk menerima pembayaran tanpa mencari tanggal kalender. Booking dibatalkan tidak masuk daftar piutang ini; dana booking batal dipantau melalui laporan/refund. Daftar diperbarui setelah transaksi atau dengan **Muat ulang tagihan**.

### Koreksi dan refund oleh pemilik

- Jika tagihan sudah ditutup, pilih **Buka koreksi tagihan** dan isi alasan minimal 3 karakter. Tagihan menjadi terbuka kembali; petugas boleh melanjutkan pekerjaan kasir sampai ditutup kembali.
- Harga/nama/jumlah item yang sudah disimpan tidak diedit langsung. Pilih **Batalkan item [nama]**, beri alasan, lalu buat item pengganti bila diperlukan. Baris lama tetap terlihat sebagai dibatalkan dan tidak dihitung dalam total.
- Jika pembatalan item akan membuat pembayaran melebihi total baru, kembalikan uang selisih kepada pelanggan dan catat **Refund** terlebih dahulu. Sistem kemudian mengizinkan pembatalan item. Contoh total Rp225.000 sudah lunas dan air mineral Rp15.000 dibatalkan: catat refund Rp15.000, lalu batalkan air mineral; total dan pembayaran bersih menjadi Rp210.000.
- Refund di sini mencatat uang yang benar-benar dikembalikan, bukan cara menghapus pembayaran yang salah input. Koreksi salah pencatatan transaksi tanpa pergerakan uang tetap belum tersedia.
- Pembatalan jadwal terakhir dalam pesanan yang masih memiliki item tambahan aktif ditolak. Pemilik harus meninjau dan membatalkan item serta menyelesaikan refund yang diperlukan terlebih dahulu. Tidak ada penghapusan otomatis barang yang sudah dikonsumsi; untuk sesi yang telah digunakan, gunakan status selesai.
- Refund/pembatalan/koreksi selalu tercatat di riwayat. Transaksi uang tidak dapat diedit atau dihapus.

### Hak akses dan kendala

Petugas boleh membaca tagihan/riwayat/struk, menambah item, mencatat DP/pembayaran, dan menutup tagihan yang sudah selesai serta lunas. Pemilik memiliki tambahan hak membatalkan item, refund, dan membuka koreksi. Tidak perlu plugin untuk fitur-fitur tersebut.

Jika muncul **Tagihan berubah**, ada perubahan sejak tampilan dibuka. Muat ulang dan periksa rincian sebelum menyimpan kembali. Sistem memakai versi tagihan dan identitas operasi untuk mencegah pembayaran berdasarkan total lama serta duplikasi saat retry. Jenis **Pelunasan seluruh sisa** wajib sama dengan sisa server. Jumlah item 1–1000, harga bilangan bulat positif, subtotal per baris maksimal Rp100 juta. Belum ada diskon, pajak, katalog barang, stok, penggabungan booking lama ke pesanan lain, atau payment gateway.


## Pesanan beberapa lapangan — 28 September 2026

1. Pilih **Booking baru**. Isi nama dan kontak pelanggan sekali.
2. Pilih lapangan, tanggal, jam mulai dan durasi jadwal pertama. Misalnya 120 menit untuk dua jam.
3. Klik **Tambah lapangan / jadwal**. Atur lapangan berikutnya; tanggal/jam/durasinya boleh berbeda. Maksimal 20 jadwal. Gunakan **Hapus jadwal N** sebelum menyimpan jika tidak diperlukan.
4. Periksa total sewa, lalu **Simpan pesanan**. Jika satu rincian bentrok, seluruh pesanan ditolak; sesuaikan jadwal lalu simpan ulang.
5. Detail membuka **Tagihan pesanan**, berisi semua lapangan. DP, tambahan barang, pelunasan dan struk digabung. Membuka dari lapangan mana pun menampilkan saldo yang sama.
6. Gunakan **Lihat jadwal [lapangan]** untuk beralih ke rincian lain. **Ubah jadwal**, **Selesaikan jadwal ini**, dan **Batalkan jadwal ini** hanya memengaruhi rincian terpilih. **Selesaikan semua jadwal** tersedia setelah waktu semua sesi terkonfirmasi berakhir.
7. Setelah semua sesi selesai dan lunas, **Tutup tagihan** lalu **Lihat / cetak ringkasan** untuk satu struk.

Contoh: dua lapangan × dua jam × Rp80.000/jam = Rp320.000. Tambahan minum Rp20.000 membuat total Rp340.000. DP Rp100.000 menyisakan Rp240.000 untuk seluruh pesanan.

Pembatalan sebagian mengurangi sewa jadwal terpilih; item barang tetap milik pesanan. Jika total baru lebih kecil daripada pembayaran bersih, pemilik harus mengembalikan dan mencatat refund selisih dahulu. Jadwal terakhir tidak dapat dibatalkan selama ada item aktif. Pesanan yang seluruhnya dibatalkan menyimpan nilai historis dan tidak masuk daftar piutang.

Daftar tagihan belum lunas menampilkan satu baris per pesanan. Kalender/jumlah booking tetap per jadwal; saldo dihitung sekali per pesanan yang terkait tanggal terpilih. CSV memuat biaya tiap lapangan, ID pesanan, serta total/paid hanya pada baris pertama pesanan dalam file. Pesanan lintas tanggal dapat muncul lagi pada ekspor tanggal lain; jangan menjumlahkan total beberapa file tanpa deduplikasi ID pesanan.

Booking lama tetap pesanan terpisah. Belum ada penggabungan booking lama, pemisahan tagihan atau penambahan jadwal setelah pesanan disimpan.

## Pembaruan UI alur booking — 28 September 2026

Kalender, formulir booking, detail pesanan, dan pembayaran memakai tampilan baru untuk evaluasi pengguna. Klik Booking baru untuk membuka form Atur waktu bermain. Form dibagi menjadi Pelanggan dan Lapangan & jadwal; total sewa ditampilkan dalam ringkasan dan tombol simpan tetap tersedia saat scroll. Detail menampilkan kartu jadwal, rincian tagihan, serta sisa pelunasan yang lebih menonjol. Klik Riwayat perubahan pesanan untuk membuka histori; Riwayat pembayaran tetap dapat dibuka terpisah. Aturan bisnis dan endpoint tidak berubah. Halaman lain belum mengikuti desain percobaan ini.

Saran uji pengguna: booking satu/dua lapangan, ubah durasi, validasi bentrok, catat DP, tambah item, pelunasan, buka riwayat dan struk; periksa navigasi keyboard serta kenyamanan scroll pada ponsel.

## Desain seluruh halaman dan input angka — 28 September 2026

Gaya alur booking diperluas ke sidebar, lapangan, tagihan belum lunas, laporan, pengguna, plugin, pengaturan, login/pemulihan akun, dialog dan ringkasan cetak. Navigasi dan aturan bisnis tetap sama. Kartu lapangan menggunakan aksen olahraga, sementara status pembayaran tetap memiliki arti warna sendiri.

Kolom angka (tarif, harga item, nominal pembayaran/refund, jumlah dan durasi) kini bisa dikosongkan selama pengeditan. Angka 0 abu-abu pada kolom kosong adalah petunjuk, bukan angka yang perlu dihapus. Langsung ketik nominal, misalnya 25000. Kolom wajib yang kosong tidak dapat disimpan; batas minimum/maksimum tetap berlaku. Pelunasan otomatis tetap hanya baca. Mengosongkan kolom bukan menyimpan tarif nol.

### Batas nominal DP dan pembayaran

DP dan pembayaran bertahap maksimal sebesar sisa tagihan (total sewa + item aktif − pembayaran bersih sebelumnya). Jika nominal melebihi batas, pesan kesalahan langsung tampil dan tombol Simpan dinonaktifkan. Angka tidak otomatis dipotong agar kasir memeriksa nominal yang benar-benar diterima. Nominal kosong, nol, negatif atau pecahan juga tidak bisa disimpan. Server/database tetap memeriksa batas terbaru dan versi tagihan untuk mencegah pembayaran berlebih saat ada perubahan bersamaan.
