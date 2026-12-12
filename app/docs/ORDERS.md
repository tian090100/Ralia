# Pesanan multi-lapangan

## Model

Migrasi 0006_multi_court_orders.sql menambah booking_orders dan bookings.order_id. Sudah diterapkan lokal, belum remote; jangan diterapkan ulang. Data lama menjadi satu order per booking dengan ledger tetap. ID order sama dengan booking pertama (root); ID rincian selanjutnya diberi suffix :N. booking_bills, booking_items, payments tetap menunjuk root. Seluruh read/write billing menormalisasi ID rincian setelah pemeriksaan venue.

booking_balances mengagregasi sewa rincian tidak batal, item ACTIVE, pembayaran net dan order_status. Bila seluruh rincian batal, sewa historis dipertahankan; pesanan dikecualikan dari piutang. order_status CONFIRMED jika ada rincian CONFIRMED, selain itu COMPLETED jika ada rincian COMPLETED, selain itu CANCELLED. bookings.total adalah snapshot biaya slot; response slot_total menjaga nilai ini, sedangkan total/court_total adalah tingkat pesanan.

## API

POST /api/workspace action book_order: id UUID, name 2–80 karakter, phone maksimal30, slots 1–20 objek court/day/start/duration. Durasi menit, tanggal WIB. Server memeriksa aturan tiap court dan waktu mendatang lalu D1 batch INSERT header + seluruh rincian. Trigger memeriksa overlap booking/blok; kegagalan rollback header, rincian, bill dan audit. Retry id/payload identik mengembalikan sukses; payload berbeda 409. Endpoint book lama tetap didukung dan membuat order tunggal otomatis.

POST complete_order menerima booking berupa ID salah satu rincian, menormalisasi scope venue, menolak bila ada sesi terkonfirmasi yang belum berakhir, lalu UPDATE seluruh sesi CONFIRMED ke COMPLETED dalam satu statement. Idempoten. STAFF diperbolehkan. cancel/reschedule/complete tetap hanya rincian terpilih dan mengikuti izin lama.

GET /api/billing?booking=ID mengembalikan booking root, allocations seluruh rincian (termasuk court_name), items, payments, venue. GET daftar hanya satu row root per order belum lunas. Root boleh dibatalkan sementara rincian lain aktif; gunakan order_status untuk aturan tagihan, jangan status root. Pembacaan memakai batch snapshot.

## Pembatalan dan konsistensi

Pembatalan sebagian menurunkan sewa. Trigger menolak jika paid akan melebihi total baru; refund selisih harus dicatat lebih dulu. Item bersama tetap aktif. Pembatalan terakhir menolak item ACTIVE. Penutupan tagihan mensyaratkan order_status COMPLETED dan paid=total; CLOSED menolak koreksi sampai owner reopen. Perubahan waktu/status rincian menaikkan version bill. API item/pembayaran memakai version untuk stale-write guard. Tidak ada pembagian DP per rincian.

History merangkum seluruh booking order dan transaksi root; court_label hanya untuk event jadwal. Kalender dan booking table menampilkan per rincian. Saldo/piutang dideduplikasi berdasarkan order_id. CSV mengisi total/paid sekali per order dalam file, dengan slot_total pada setiap baris. Pesanan lintas tanggal dapat muncul pada beberapa ekspor; deduplikasi kembali diperlukan jika file digabung.

## Verifikasi dan batasan

node scripts/test-orders.mjs menjalankan handler HTTP dengan auth simulasi di SQLite bermigrasi: dua lapangan dua jam, satu bill, retry, rollback konflik termasuk audit, konflik blok/internal, tenant lain, DP via child, item bersama, piutang dedup, pembatalan root, settlement via root batal, complete/close, larangan refund yang belum dilakukan. Regresi database, blok, lapangan, lifecycle dan billing lama tetap diuji.

Browser lokal memverifikasi pembuatan dua lapangan, DP100k, saldo bersama220k dari total320k, navigasi rincian dan satu struk berisi dua lapangan. Uang/data uji bersifat sintetis; setelah verifikasi dicatat refund dan pembatalan, tanpa hard-delete.

Belum tersedia merge booking lama, split bill, append rincian ke order tersimpan, preview ketersediaan realtime per baris, invoice publik, stok atau gateway pembayaran. Playwright+Cucumber belum dipasang.

Uji konkurensi melalui server lokal juga lulus: dua request multi-lapangan untuk interval sama menghasilkan 200/409, tepat satu order dan dua rincian; seluruh data sintetis dibatalkan setelah pengujian. TypeScript, build, test-api dan test-blocks-api lulus setelah migrasi0006.
