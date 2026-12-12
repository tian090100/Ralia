# Tagihan pesanan dan DP

Sejak migrasi 0006, satu tagihan dapat memuat beberapa booking. Lihat [ORDERS](ORDERS.md) untuk model terbaru dan aturan pembatalan sebagian. Detail 0005 di bawah adalah fondasi ledger yang tetap dipakai.

## Model dan migrasi

0005_booking_bills.sql menambah booking_bills (booking PK, venue, state OPEN/CLOSED, version, actor, reason), booking_items (id, venue/booking, snapshot name/quantity/price, ACTIVE/VOID, actor/reason/created), dan payments.purpose (DP/PAYMENT/SETTLEMENT, default PAYMENT). Semua booking lama mendapat tagihan OPEN; transaksi lama tetap utuh dan tidak ditebak sebagai DP. Migrasi hanya diterapkan lokal. Jangan menerapkan ulang 0005.

bookings.total tetap snapshot biaya lapangan. View booking_balances menghitung extras aktif dan total, paid net serta versi/status. Respons workspace/billing memetakan total menjadi total tagihan dan menyediakan court_total serta extras terpisah. CSV dan indikator lunas kini menggunakan total tagihan. View/triggers adalah SQL yang dipelihara manual bersama migrasi; tabel/kolom tercatat pada schema Drizzle.

## API

Semua rute perlu membership/identitas venue aktif; POST memerlukan origin sama. Respons GET no-store.

- GET /api/billing: satu baris root per pesanan non-CANCELLED dengan total > paid, urut tanggal/waktu. OWNER dan STAFF boleh membaca untuk penagihan.
- GET /api/billing?booking=ID: booking root, allocations seluruh rincian (dengan court_name), items (termasuk VOID), payments dan venue. Satu D1 batch menyediakan snapshot konsisten. Booking di luar venue menghasilkan 404.
- POST /api/billing add_item: id UUID, booking, version integer, name 1–100 karakter, quantity integer 1–1000, price integer > 0. Subtotal <=100 juta. OWNER/STAFF. Versi berubah 409; retry ID dengan isi sama sukses tanpa baris/audit baru; isi berbeda 409.
- POST /api/billing void_item: id item, booking, version, reason 3–250 karakter. OWNER saja. VOID tidak dihitung; tidak ada hard-delete atau edit harga. Retry VOID dengan alasan sama sukses tanpa audit tambahan.
- POST /api/billing close: booking, version. OWNER/STAFF, hanya COMPLETED dan total=paid. Tidak otomatis menandai selesai atau menerima uang.
- POST /api/billing reopen: booking, version, reason 3–250 karakter. OWNER saja. Versi stale/status sudah berubah 409. Membuka kembali tagihan juga mengembalikan izin operasional petugas; pemilik perlu menutup kembali setelah koreksi.
- POST /api/workspace payment: tambahan purpose DP/PAYMENT/SETTLEMENT dan version opsional demi kompatibilitas API lama. UI baru selalu mengirim version. Refund memakai purpose PAYMENT. SETTLEMENT harus persis sisa terbaru. Nominal tetap positif; jenis REFUND menentukan pengurangan, bukan angka negatif.
- GET /tagihan/:id: halaman cetak privat. Menggunakan pembacaan dan otorisasi billing yang sama; belum tersedia permalink publik, pengiriman email/WhatsApp, arsip PDF immutable, ataupun nomor faktur pajak.

## Integritas

Trigger database memeriksa batas bayar terhadap biaya lapangan + extras, saldo refund, status tagihan, subtotal integer, serta batas total setelah void. Insert item/payment dan penambahan version/audit atomik. Insert dengan versi menggunakan INSERT SELECT; perubahan versi di antara load/save menolak 409 tanpa mencatat transaksi. Menutup/membuka memakai UPDATE conditional version. Pelunasan tanpa version dari klien lama tetap wajib tepat saldo melalui trigger. Baris payment immutable.

CLOSED menolak add_item/payment/refund/void. Lunas ketika OPEN masih boleh tambahan item: diperlukan bila pelanggan membayar lapangan penuh sebelum bermain lalu membeli minuman. Status bermain tidak disamakan dengan status uang. Pembatalan jadwal terakhir dalam pesanan yang memiliki item ACTIVE ditolak BILL_ITEMS_PENDING agar barang tidak hilang dari piutang tanpa tinjauan. Bila void membuat total baru lebih kecil daripada paid, lakukan refund uang nyata terlebih dahulu; koreksi jurnal tanpa uang belum didukung.

Audit baru BILL_ITEM_ADDED, BILL_ITEM_VOIDED, BILL_CLOSED, BILL_REOPENED memakai entity booking ID. Riwayat payment memuat purpose. Pembacaan history tetap terbatas venue dan daftar action yang diizinkan.

## Verifikasi

node scripts/test-billing.mjs: SQLite bermigrasi dan handler HTTP dengan identitas simulasi; contoh 160k + 65k - 50k = 175k, settlement gabungan, retry, stale version, validasi nominal/jumlah, hak petugas/pemilik, penutupan, buka koreksi/refund/void, perubahan harga, piutang lintas tanggal, isolasi venue dan transaksi immutable. Tes lifecycle/courts/database/blocks serta API booking/blok/batas waktu menjadi regresi.

Browser lokal: booking sintetis 2098-12-25, DP50k, dua item total65k, pelunasan175k dan ringkasan225k berhasil. Setelah pengujian, uang sintetis direfund, item di-void dan booking dibatalkan lewat API; tidak ada data pengguna dihapus. Pengujian printer fisik, provider pembayaran dan auth email live tidak termasuk. Playwright+Cucumber tetap rencana terpisah.
