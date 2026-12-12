# Backlog dan kriteria penerimaan

Status: usulan urutan kerja; belum estimasi waktu atau komitmen rilis.

## Tahapan

| Tahap | Hasil | Persyaratan | Syarat selesai |
|---|---|---|---|
| M0: baseline | Lingkup, aturan operasional, dan plugin pilot dipilih | PRD dan keputusan terbuka | Keputusan pemilik produk tercatat |
| M1: fondasi | Tenant, akun, profil, staf, jenis olahraga, lapangan dan konfigurasi durasi/tarif | FR-01–04, FR-15–16 | Isolasi tenant, konfigurasi per lapangan, dan otorisasi lulus |
| M2: operasional | Kalender lintas olahraga, booking, blok jadwal | FR-05–08, FR-17 | Konflik serentak pada unit fisik dan perubahan atomik lulus |
| M3: uang dan laporan | Pembayaran, refund, ekspor | FR-09–11 | Rekonsiliasi dan retry lulus |
| M4: fitur tambahan | Katalog, permintaan, entitlement, satu plugin | FR-12–14, FR-18 jika dipilih | Siklus hidup langganan lulus |
| M5: pilot | Pengerasan, panduan, restore, uji petugas | NFR-01–08 | Checklist kesiapan pilot selesai |

## Skenario penerimaan minimum

| ID | Sumber | Skenario dan hasil yang diharapkan |
|---|---|---|
| AC-01 | FR-01, NFR-02 | Setelah staf dinonaktifkan, sesi lama tidak bisa membaca/mengubah data; token pemulihan kedaluwarsa/terpakai ditolak. |
| AC-02 | FR-02, NFR-01 | Pengguna venue A mengirim ID booking/file/ekspor venue B; akses ditolak tanpa menampilkan data B. Ulangi melalui pekerjaan latar dan cache. |
| AC-03 | FR-03–04 | Pemilik menyiapkan profil/lapangan; halaman publik hanya menampilkan data publik. Tarif baru tidak mengubah harga booking lama. |
| AC-04 | FR-05–07, NFR-04 | Dua permintaan serentak memesan lapangan/waktu sama: tepat satu berhasil. Booking berdampingan pada 09–10 dan 10–11 sama-sama diizinkan. |
| AC-05 | FR-06–07 | Waktu di luar jam operasi, durasi tidak valid, atau lapangan nonaktif ditolak tanpa record booking baru. |
| AC-06 | FR-08 | Perubahan jadwal ke slot bentrok gagal dan jadwal asli tetap ada; versi data usang ditolak. |
| AC-07 | FR-08, FR-10 | Pembatalan membuka slot, tidak menghapus pembayaran, dan tidak mencatat refund otomatis. |
| AC-08 | FR-09, NFR-04 | Booking Rp100.000 dibayar Rp40.000: saldo Rp60.000. Retry dengan kunci sama tidak menambah pembayaran. Pembayaran di atas saldo ditolak. |
| AC-09 | FR-10 | Pembayaran Rp100.000 lalu refund Rp30.000 menghasilkan penerimaan bersih Rp70.000. Dua refund serentak tidak dapat melebihi uang tersisa. |
| AC-10 | FR-10–11 | Koreksi pembayaran menyimpan pembalik dan alasan; laporan tidak menghitung transaksi asal yang sudah dibalik dua kali. |
| AC-11 | FR-11 | Pembayaran dan refund pada tanggal berbeda muncul di hari masing-masing. Ekspor sama dengan filter laporan; booking batal tidak masuk piutang aktif. |
| AC-12 | FR-12–13 | Permintaan aktivasi belum membuka akses. Operator menetapkan periode dan menghasilkan audit; retry perpanjangan tidak menambah masa dua kali. |
| AC-13 | FR-14 | Tepat pada ends_at, API penulisan plugin ditolak meskipun tombol masih terbuka; baca riwayat tetap diizinkan. Aktivasi ulang memakai data lama. |
| AC-14 | FR-15 | Buat/ubah/batalkan booking, pembayaran/refund, perubahan staf, dan perubahan entitlement tercatat dengan pelaku serta waktu. |
| AC-15 | FR-16 | Alamat tenant duplikat ditolak; retry undangan tidak membuat venue kedua. |
| AC-16 | FR-17 | Blok penutupan berbenturan dengan booking ditolak. Permintaan penutupan dan booking serentak tidak bisa sama-sama menang. |
| AC-17 | FR-18 | Seri dengan satu konflik tidak dibuat sebagian; jika entitlement habis, seri baru ditolak tetapi booking lama tetap bisa dikelola sebagai booking inti. |
| AC-18 | NFR-03 | Uji beban sesuai dataset, sesi, dan target p95 SRS; simpan hasil serta spesifikasi lingkungan. |
| AC-19 | NFR-05 | Backup dipulihkan ke lingkungan terpisah; jumlah record, relasi, pembayaran, dan akses tenant diverifikasi; ukur kehilangan data dan durasi. |
| AC-20 | NFR-06 | Petugas menyelesaikan booking melalui layar 360px dan keyboard tanpa kontrol yang terpotong atau status hanya berbasis warna. |
| AC-21 | NFR-07–08 | Skenario error tidak mencetak rahasia/kontak penuh; ekspor input berawalan formula tidak dieksekusi sebagai formula. |

## Strategi pengujian

### Tambahan penerimaan untuk venue berbagai olahraga

| ID | Sumber | Skenario dan hasil yang diharapkan |
|---|---|---|
| AC-22 | FR-04–06, BR-19 | Satu venue memiliki lapangan badminton, futsal, padel, dan minisoccer. Konfigurasi tarif/durasi masing-masing berlaku secara independen; filter olahraga menampilkan lapangan yang sesuai. |
| AC-23 | FR-04, FR-06, BR-03, BR-20 | Lapangan dengan unit 30 menit, minimum 60 menit, interval mulai 30 menit sejak buka 08.00, dan tarif Rp50.000/unit menerima booking 08.30–10.00 seharga Rp150.000. Durasi 45 menit atau mulai 08.15 ditolak. Ini data uji, bukan ketentuan cabang olahraga. |
| AC-24 | FR-07, BR-21 | Dua permintaan olahraga berbeda untuk lapangan serbaguna yang sama dan waktu tumpang tindih: hanya satu berhasil. Booking pada lapangan fisik berbeda boleh bersamaan. |
| AC-25 | FR-06, BR-22 | Olahraga yang tidak didukung lapangan ditolak. Perubahan tarif/unit/jam atau penonaktifan olahraga tidak mengubah booking dan rincian harga historis; booking mendatang yang terdampak ditampilkan. |
| AC-26 | FR-08, BR-20 | Pemindahan waktu dengan durasi sama mempertahankan harga dan memeriksa ulang konfigurasi; perubahan durasi/lapangan/olahraga tidak dapat disisipkan melalui API ubah jadwal. |

- Unit: perhitungan saldo, interval, masa entitlement, dan aturan transisi status.
- Integrasi dengan database nyata: transaksi konkurensi, isolasi tenant, relasi tenant, dan idempotensi.
- Ujung ke ujung: setup → booking → pembayaran → laporan; serta aktivasi → kedaluwarsa → aktivasi ulang plugin.
- Manual: kegunaan oleh petugas pilot, mobile, aksesibilitas, dan pemulihan backup.

Setiap hasil mencatat versi aplikasi, lingkungan, data uji, tanggal, pemeriksa, status, dan bukti. Hasil pengujian implementasi dicatat dalam [status implementasi](08-IMPLEMENTATION-STATUS.md).

## Definition of Ready

Cerita siap dikerjakan ketika referensi FR/BR jelas, keputusan terkait selesai, alur normal/gagal diketahui, kriteria penerimaan dapat diuji, dan perubahan izin/data dipahami.

## Definition of Done

Implementasi ditinjau; pengujian relevan lulus; izin dan isolasi tenant diperiksa; migrasi/rollback disiapkan jika perlu; dokumentasi, audit, dan changelog diperbarui; perilaku diverifikasi terhadap kriteria penerimaan. Fitur yang belum memenuhi ini tidak diberi status selesai.

## Urutan pengembangan yang dikonfirmasi

1. Pengelolaan lapangan — tersedia.
2. Blok jadwal — tersedia dalam lingkup satu lapangan/tanggal.
3. Siklus booking lengkap — berikutnya: selesai, riwayat perubahan, aturan pembatalan/pembayaran.
4. Akun pemilik dan petugas — berikutnya; pembahasan login ditunda.
5. Fondasi langganan plugin — berikutnya.

AC-16 diperiksa melalui tes database dan API blok jadwal: bentrok dua arah, permintaan bersamaan, berdampingan, retry, rentang invalid, pembukaan, dan batas tenant pada database. Hasil implementasi terkini mengacu ke dokumen 08.



## Pembaruan siklus booking, akses, dan plugin

Siklus selesai + riwayat, izin OWNER/STAFF, UI undangan/nonaktif dan fondasi entitlement telah diimplementasikan lokal. Acceptance teknis lulus dengan provider simulasi; acceptance email nyata masih menunggu konfigurasi. Modul plugin operasional, billing gateway dan koreksi transaksi tetap backlog. Pesanan multi-lapangan tersedia sejak 28 September 2026.


## Tagihan booking — 27 September 2026

DP dan tagihan gabungan manual tersedia. Acceptance contoh: sewa160k + cock50k + minum15k − DP50k = sisa175k; pelunasan membuat saldo0. Stale total, write ke CLOSED, koreksi oleh STAFF, overpayment/refund berlebih dan akses venue lain harus ditolak. Katalog/stok, pajak/diskon, salah-input jurnal tanpa uang tetap backlog. Satu invoice untuk beberapa jadwal dalam pesanan baru tersedia sejak 28 September 2026.


## Acceptance pesanan multi-lapangan

Dua lapangan × dua jam menghasilkan satu pesanan/tagihan. Konflik pada rincian kedua menggagalkan seluruh batch termasuk audit; retry identik tidak menambah data. DP dari rincian mana pun muncul pada saldo sama. Pembatalan sebagian menyesuaikan sewa dan menolak saldo berlebih. Root yang dibatalkan tidak menghalangi pelunasan jadwal lain. Tutup ditolak sebelum seluruh sesi selesai. Tes otomatis: app/scripts/test-orders.mjs.
