# PRD — Product Requirements Document

Versi 0.2 | Status: draf usulan | Pemilik produk: pendiri (nama belum ditentukan).

## 1. Konteks dan visi

**Ralia** adalah platform booking dan pengelolaan GOR atau venue olahraga: badminton, futsal, padel, minisoccer, dan olahraga lain berbasis sewa lapangan. Setiap website mengelola satu venue; satu venue dapat memiliki lapangan untuk beberapa jenis olahraga. Tersedia fitur standar dan fitur tambahan yang diaktifkan melalui langganan masing-masing. Model komersial awal adalah biaya setup, maintenance bulanan, dan langganan fitur tambahan; perhitungan serta penetapan biaya ditunda.

Istilah **venue** berarti satu tempat olahraga, termasuk lapangan indoor maupun outdoor. **Lapangan** adalah unit fisik yang dipesan secara eksklusif per interval waktu. Versi awal berfokus pada penyewaan lapangan, bukan tiket per orang, kelas, atau pemesanan seluruh gedung sekaligus.

Visi: pemilik dan petugas dapat mengelola jadwal lapangan, booking, serta pembayaran melalui satu sumber data, kemudian menambah kemampuan sesuai kebutuhan.

Hipotesis masalah yang perlu divalidasi melalui wawancara: pencatatan manual menyebabkan jadwal sulit diperiksa, bentrok booking, dan kesulitan merekap pembayaran. Belum ada hasil riset pelanggan atau bukti pasar dalam dokumen ini.

## 2. Pengguna

| Peran | Kebutuhan utama |
|---|---|
| Pemilik venue | Melihat operasional dan pendapatan, mengatur staf dan fitur tambahan |
| Petugas venue | Memeriksa jadwal, mencatat booking serta pembayaran |
| Operator platform | Menyiapkan venue, membantu operasional, mengelola akses plugin |
| Pelanggan pemain | Mengetahui lokasi, fasilitas, dan kontak; booking mandiri tergantung keputusan lingkup |

Usulan awal: pemilik dan petugas adalah pengguna utama MVP. Pelanggan belum memerlukan akun pada fitur inti.

## 3. Tujuan versi awal

1. Petugas dapat memasukkan booking, pembayaran, dan pembatalan dengan riwayat yang jelas.
2. Sistem mencegah dua booking aktif memakai lapangan pada waktu yang tumpang tindih.
3. Pemilik dapat melihat ringkasan penerimaan dan pembayaran yang belum lunas.
4. Satu venue tidak dapat membaca atau mengubah data venue lain.
5. Platform dapat mengaktifkan dan menonaktifkan satu plugin berdasarkan masa langganan tanpa menghapus riwayat.

## 4. Cakupan yang diusulkan

### MVP inti

- Identitas venue: nama, alamat, kontak, zona waktu, logo, jam operasional.
- Halaman publik sederhana berisi profil, fasilitas, dan kontak venue.
- Akun pemilik dan petugas dengan hak akses berbeda.
- Data lapangan beserta jenis olahraga yang didukung, status aktif, tarif per unit durasi, jam operasional, dan penutupan jadwal.
- Durasi booking serta interval waktu mulai yang dapat dikonfigurasi per lapangan, tanpa aturan durasi tetap berdasarkan jenis olahraga.
- Kalender harian/mingguan dengan filter olahraga/lapangan dan input booking manual.
- Kontak pelanggan minimal tanpa akun pelanggan.
- Pencatatan pembayaran manual, pembayaran sebagian, dan pengembalian dana yang telah dilakukan di luar sistem.
- Pembatalan serta perubahan jadwal dengan alasan dan catatan perubahan.
- Ringkasan penerimaan, saldo booking, dan ekspor CSV.
- Katalog fitur tambahan, status langganan, dan pemeriksaan hak akses di server.
- Panel operator platform minimal untuk membuat venue dan mengelola langganan secara manual.
- Catatan audit, backup, dan pengujian pemulihan.

### Pilot plugin — pilih satu

Usulan kandidat: **Member & Jadwal Rutin**. Pemilik mencatat member, masa keanggotaan, dan rangkaian booking mingguan dengan pemeriksaan bentrok per kejadian. Kuota, kredit sesi, dan perpanjangan pembayaran otomatis tidak termasuk usulan pilot.

Pilihan plugin masih terbuka. Jika Booking Online dipilih, perlu spesifikasi lanjutan untuk penahanan slot, kedaluwarsa pemesanan, identifikasi pelanggan, dan pembayaran sebelum implementasi.

### Ditunda

Payment gateway, penagihan plugin otomatis, WhatsApp otomatis, kasir dan stok, aplikasi mobile native, marketplace antar-venue, banyak cabang dalam satu website, turnamen, akuntansi lengkap, tarif promosi kompleks, serta instalasi kode plugin pihak ketiga.

Penyewaan per kursi/pemain, kelas pelatihan, gabungan atau pembagian lapangan fisik menjadi beberapa unit yang saling tumpang tindih, dan tarif berbeda per olahraga pada lapangan fisik yang sama juga ditunda. Satu lapangan dapat mendukung beberapa olahraga dengan satu aturan tarif/durasi dan satu kalender ketersediaan bersama.

## 5. Konsep fitur tambahan

“Install” pada versi awal berarti mengaktifkan modul resmi yang sudah tersedia di platform. Pemilik melihat katalog dan meminta aktivasi; operator mencatat masa layanan setelah proses komersial di luar sistem. Langganan otomatis dapat ditambahkan kemudian.

Hak akses diperiksa di server. Sesudah masa layanan habis, fitur plugin berhenti membuat atau mengubah data plugin, tetapi riwayat tetap dapat dibaca dan diekspor oleh pengguna yang berhak. Booking inti yang sebelumnya dibuat plugin tetap dapat dikelola sebagai booking biasa.

## 6. Indikator keberhasilan pilot

Target awal berikut perlu disetujui dan dibuktikan, bukan klaim kondisi saat ini:

- Tidak ada bentrok booking aktif akibat permintaan bersamaan pada pengujian penerimaan.
- Seluruh pengujian pemisahan data antar-venue lulus.
- Satu venue dapat mengelola beberapa olahraga dengan tarif/durasi berbeda per lapangan, dan konflik tetap diperiksa pada unit fisik yang sama.
- Petugas pilot dapat mencatat booking dan pembayaran tanpa bantuan setelah pelatihan.
- Rekap penerimaan cocok dengan transaksi uji termasuk pembayaran sebagian dan refund.
- Satu siklus aktivasi, kedaluwarsa, dan pengaktifan ulang plugin berhasil tanpa kehilangan data.
- Backup berhasil dipulihkan dalam simulasi sebelum penggunaan data nyata.

Catat waktu penyelesaian booking dan jumlah koreksi selama pilot sebagai baseline sebelum menetapkan target produktivitas.

## 7. Risiko dan dependensi

Risiko utama: lingkup plugin melebar, aturan pembatalan belum jelas, salah pemisahan data, dan petugas tetap memakai pencatatan terpisah. Mitigasi: satu plugin pilot, aturan tertulis, tes isolasi data, dan uji alur dengan calon petugas.

Sebelum pengembangan booking, putuskan durasi slot, pembayaran sebagian, dan aturan perubahan/pembatalan. Sebelum membuat plugin, tetapkan plugin pilot. Infrastruktur dan teknologi dipilih setelah lingkup perilaku disepakati.

## Keputusan akses versi awal

Sesuai D-008: tanpa pendaftaran publik. Akun pemilik disiapkan melalui onboarding venue, kemudian pemilik mengundang petugas. Login email/password dan pemulihan akses menjadi target pengembangan; akses prototipe saat ini belum diganti.


## Increment 24 September 2026

Siklus booking selesai dan riwayat, pembagian izin pemilik/petugas, serta fondasi masa langganan telah dibangun lokal. Modul plugin bisnis dan billing otomatis masih di luar increment ini. Undangan email memerlukan aktivasi provider sebelum dapat dipakai. Aturan implementasi dan panduan aktual tersedia pada 08-IMPLEMENTATION-STATUS.md dan 10-PANDUAN-PENGGUNA.md.


## Tagihan booking — 27 September 2026

Fitur dasar kini mencakup satu booking/satu tagihan: DP dan pembayaran bertahap, tambahan item manual, pelunasan, piutang lintas tanggal, ringkasan cetak dan penguncian/koreksi oleh pemilik. Plugin Kasir & Stok tetap untuk katalog, stok dan penjualan mandiri yang belum dibangun.


## Pesanan beberapa lapangan — 28 September 2026

Pelanggan cukup dicatat sekali untuk 1–20 jadwal dalam satu pesanan. Tagihan merangkum sewa setiap lapangan dan barang tambahan, dengan satu ledger DP/pembayaran/refund dan satu struk. Kalender tetap menampilkan masing-masing jadwal. Semua rincian harus berhasil bersama; konflik tidak menghasilkan pesanan parsial. Booking lama tetap satu pesanan per booking, tanpa penggabungan otomatis.
