# Alur pengguna

Status: usulan, mengikuti [SRS](02-SRS.md).

## UF-01 — Setup venue (FR-01, FR-03, FR-04, FR-16)

1. Operator membuat tenant dan alamat website unik.
2. Sistem membuat undangan untuk pemilik; undangan kedaluwarsa dan tidak dapat dipakai dua kali.
3. Pemilik menerima akses dan melengkapi profil, zona waktu, serta jam operasional.
4. Pemilik menambahkan jenis olahraga dan lapangan fisik, memilih olahraga yang didukung setiap lapangan, lalu mengatur tarif per unit durasi, durasi minimum, kelipatan durasi, interval waktu mulai, dan jam operasional efektif.
5. Sistem menandai setup lengkap setelah bidang wajib valid; pemilik memeriksa halaman publik.

Kegagalan: alamat sudah digunakan ditolak; pengiriman undangan gagal dapat diulang tanpa membuat tenant ganda. venue yang belum lengkap belum menerima booking.

## UF-02 — Booking manual (FR-05–FR-09)

1. Petugas membuka tanggal pada kalender venue.
2. Petugas dapat memfilter jenis olahraga, lalu memilih lapangan, olahraga yang didukung, dan jam kosong. Lapangan serbaguna tetap memakai satu kalender bersama.
3. Petugas mengisi nama pelanggan, kontak opsional, dan durasi.
4. Sistem menunjukkan jadwal, durasi, tarif per unit, dan total harga untuk diperiksa berdasarkan konfigurasi lapangan.
5. Petugas menyimpan; server memeriksa izin, jam operasional, lapangan aktif, dan konflik dalam transaksi.
6. Sistem menampilkan booking tersimpan dan saldo belum dibayar.
7. Jika uang sudah diterima, petugas menambahkan pembayaran dengan metode dan nominal.

Kegagalan: jika slot baru saja diambil orang lain, sistem tidak membuat booking dan meminta pilihan waktu baru. Jika pencatatan pembayaran gagal, booking tetap ada; status tidak boleh menyatakan lunas. Retry pembayaran menggunakan kunci operasi yang sama.

## UF-03 — Perubahan dan pembatalan (FR-08, FR-10)

1. Petugas membuka booking dan memilih ubah jadwal atau batal.
2. Sistem meminta alasan dan menampilkan dampak pada jadwal serta pembayaran.
3. Perubahan jadwal mempertahankan lapangan, olahraga, durasi, serta harga dan memeriksa konfigurasi serta konflik ulang; kegagalan mempertahankan jadwal lama. Perubahan lapangan/olahraga/durasi dilakukan melalui pembatalan dan booking baru; pembayaran tidak dipindahkan otomatis.
4. Pembatalan melepaskan slot dan menyimpan pembayaran sebelumnya.
5. Jika pemilik sudah mengembalikan uang di luar aplikasi, pemilik mencatat refund.

Booking selesai tidak dapat dipindah. Dana pada booking batal yang belum diselesaikan tetap tampak dalam laporan.

## UF-04 — Tutup jadwal (FR-17)

Pemilik memilih lapangan, waktu, dan alasan penutupan. Jika ada booking aktif, sistem menampilkan konflik dan menolak penutupan; pemilik menyelesaikan perubahan booking lebih dahulu. Sistem tidak membatalkan booking diam-diam.

## UF-05 — Rekap (FR-11)

Pemilik memilih rentang tanggal lokal. Sistem menampilkan nilai booking, penerimaan bersih berdasarkan tanggal transaksi, saldo booking aktif, dan dana booking batal secara terpisah. Pemilik dapat membuka rincian dan mengekspor hasil yang sesuai filter.

## UF-06 — Aktivasi plugin (FR-12–FR-14)

1. Pemilik membuka katalog dan membaca fungsi serta ketentuan layanan.
2. Pemilik meminta aktivasi. Permintaan belum memberikan akses.
3. Operator memverifikasi proses komersial di luar aplikasi lalu mencatat awal/akhir layanan.
4. Server memberikan akses sesuai entitlement dan izin pengguna.
5. Ketika periode habis, server menolak penulisan data plugin dan tetap mengizinkan baca riwayat.
6. Operator dapat memperpanjang; data lama langsung tersedia tanpa impor ulang.

Kegagalan: pencatatan aktivasi yang gagal tidak mengubah hak akses. Retry yang sama tidak menambah masa layanan dua kali. Menyembunyikan tombol di UI tidak menggantikan pemeriksaan server.

## UF-07 — Member dan jadwal rutin (bersyarat, FR-18)

Pemilik membuat data member, menentukan lapangan, olahraga yang didukung, durasi, hari/jam, dan rentang tanggal. Sistem menampilkan semua kejadian serta konflik. Pemilik mengubah pilihan hingga bebas konflik lalu mengonfirmasi. Server memeriksa konfigurasi dan seluruh slot ulang serta menyimpan semuanya secara atomik. Jika satu slot berubah menjadi bentrok, seluruh operasi gagal dan pratinjau diperbarui.

## Daftar layar awal

Halaman publik venue; login/pemulihan akses; panduan setup; kalender; formulir/detail booking; pencatatan pembayaran/refund; laporan; pengaturan venue/lapangan/staf; katalog/detail plugin; panel operator tenant/langganan. Layar member/seri hanya dibuat jika plugin tersebut dipilih.

Setiap layar operasional memerlukan keadaan memuat, kosong, sukses, gagal, tidak berizin, dan sesi habis. Wireframe serta teks antarmuka dibuat pada tahap desain.

Implementasi UF-04 sekarang tersedia untuk satu lapangan/tanggal. Lihat langkah aktual membuat dan membuka blok pada [panduan pengguna bagian 14](10-PANDUAN-PENGGUNA.md#14-blok-jadwal-untuk-maintenance-atau-acara).


## Pembaruan siklus booking, akses, dan plugin

Alur tambahan: detail booking → Tandai selesai setelah akhir → histori; pemilik → Pengguna & akses → undang petugas → email/password → login; pemilik → nonaktif → akses petugas ditolak pada request selanjutnya; operator → Fitur tambahan → periode/alasan → aktivasi/perpanjangan; kedaluwarsa → catatan hanya baca. Panduan lengkap: 10-PANDUAN-PENGGUNA.md.


## Tagihan booking — 27 September 2026

Booking → detail → Catat DP / pembayaran → DP → Tambah item selama bermain → Tandai selesai → Pelunasan seluruh sisa → Tutup tagihan → Cetak ringkasan. Menu Tagihan belum lunas mengakses booking lintas tanggal. Pemilik: Buka koreksi (alasan) → refund bila diperlukan → void item → tambah pengganti bila perlu → pelunasan/tutup kembali.


## Pesanan beberapa lapangan

Booking baru → isi pelanggan → atur jadwal pertama → Tambah lapangan / jadwal → periksa total sewa → Simpan pesanan → catat DP pada tagihan bersama → tambah barang selama bermain → selesaikan tiap jadwal atau seluruh jadwal yang waktunya sudah berakhir → pelunasan → tutup tagihan → cetak satu ringkasan. Jika salah satu rincian bentrok, perbaiki formulir; tidak ada jadwal tersimpan sebagian.
