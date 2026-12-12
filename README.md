# Ralia — Sistem Booking Venue Olahraga

Platform booking dan pengelolaan GOR atau venue olahraga, termasuk badminton, futsal, padel, minisoccer, dan olahraga lain berbasis sewa lapangan. Satu website mengelola satu venue yang dapat memiliki beberapa jenis olahraga, dengan data terpisah, fitur inti, dan fitur tambahan berlangganan.

**Tahap saat ini:** prototipe aplikasi untuk evaluasi lokal/privat. Kode ada di `app/`; lihat [status implementasi](docs/08-IMPLEMENTATION-STATUS.md).

Mulai dari [indeks dokumentasi](docs/README.md) dan [PRD](docs/01-PRD.md).

Dokumentasi berbahasa Indonesia. Nama produk: **Ralia**. Stack prototipe: React, TypeScript, Vinext, D1/SQLite, dan Drizzle.



## Pesanan multi-lapangan (28 September 2026)

Satu pelanggan dapat memesan beberapa jadwal dengan satu DP/tagihan/struk. Detail model/API/pengujian: [ORDERS](app/docs/ORDERS.md). Migrasi 0006 sudah diterapkan lokal; belum remote.
