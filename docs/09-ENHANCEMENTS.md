# Backlog enhancement Ralia

## ENH-01 — Satu pesanan untuk beberapa lapangan

Status: diimplementasikan lokal, 28 September 2026. Masukan awal 23 September 2026.

Admin mengisi pelanggan sekali, menambahkan 1–20 rincian lapangan/tanggal/jam/durasi, dan menyimpan satu pesanan. Dua lapangan masing-masing dua jam menghasilkan dua jadwal dan satu tagihan, DP, saldo, serta struk. Tanggal dan durasi boleh berbeda antar rincian.

Server memvalidasi semua rincian dan menyimpannya dalam satu transaksi. Satu bentrok membatalkan seluruh penyimpanan. Pengiriman ulang ID dan isi sama tidak menggandakan pesanan. Kalender tetap per lapangan; pembayaran, item, dan riwayat dibaca dari pesanan bersama. Pembatalan sebagian mengurangi biaya sewa; saldo berlebih harus direfund terlebih dahulu. Penutupan menunggu semua sesi selesai dan pembayaran lunas.

Booking lama menjadi pesanan satu jadwal. Menggabungkan booking yang sudah ada, memisah tagihan, serta menambah jadwal ke pesanan yang sudah disimpan belum tersedia. Deteksi bentrok di server tersedia; preview ketersediaan langsung per baris dan penunjuk rinci baris konflik dapat dikembangkan berikutnya.

Panduan: [Pesanan beberapa lapangan](10-PANDUAN-PENGGUNA.md). Teknis dan pengujian: [ORDERS](../app/docs/ORDERS.md).

## Kesiapan automation testing

Playwright + Cucumber tetap rencana berikutnya. Form memakai label aksesibel dan test ID order-slot-N. Validasi dan repository pesanan terpisah dari UI. Tes integritas SQLite dan handler API mencakup pesanan atomik, retry, saldo bersama, pembatalan sebagian dan isolasi venue.
