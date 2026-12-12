# Siklus booking, hak akses, dan langganan

## Cakupan dan kontrak

Migrasi 0004 menambahkan actor pada bookings/payments, email/actor pada auth_memberships, plugin_subscriptions, subscription_operations, dan plugin_settings. Terapkan sekali setelah 0000–0003. Data lama dipertahankan; actor legacy berarti belum diketahui. Jangan menerapkan ulang migrasi yang sudah berjalan. Lokal sudah dimigrasi; remote belum.

POST /api/workspace menerima action complete dengan booking. Transisi CONFIRMED → COMPLETED hanya sesudah ends_at. Retry COMPLETED sukses tanpa audit duplikat; CANCELLED menolak. Pembayaran tetap dapat diterima untuk COMPLETED. POST cancel dan reschedule tidak berlaku pada terminal state. Pengurangan refund dan batas pembayaran tetap dilindungi trigger transaksi. Tidak ada pembatalan uang otomatis.

GET /api/manage?booking=ID memberikan history hanya untuk booking venue aktif dan transaksi terkait. GET /api/manage tanpa booking khusus OWNER, memberikan accounts dan settings. POST /api/manage menggunakan validasi Zod dan origin sama:

- invite: email; role selalu STAFF, menggunakan admin provider. Identitas yang sudah terikat tidak dipindahkan otomatis.
- account: id, active boolean; hanya STAFF di venue aktif, tidak dapat mengubah OWNER atau dirinya sendiri.
- subscribe: id UUID idempoten, code (member/online/pos/whatsapp), starts/ends ISO UTC, expectedVersion integer, reason. Hanya actor dalam RALIA_OPERATOR_IDS. Batas akhir harus di masa depan; mulai tidak berubah ketika memperpanjang. UI beroperasi pada venue akun operator yang sedang dibuka, bukan panel lintas semua pelanggan.
- plugin_note: code, note maksimal 500 karakter; OWNER saja. Database menolak bila tidak ada entitlement aktif, termasuk saat kedaluwarsa antara halaman dibuka dan tombol ditekan.

Kesalahan: 401 tanpa sesi, 403 izin/origin/entitlement, 404 objek di luar venue atau tidak ditemukan, 409 konflik status/versi/periode, 400 input, 503 konfigurasi/backend. Balasan tidak di-cache.

## Jaminan transaksi dan waktu

Ledger subscription_operations memakai UUID operasi dan payload kanonis. Trigger memeriksa expectedVersion lalu menerapkan perubahan entitlement dalam satu transaksi SQLite. Kegagalan versi/periode menggagalkan ledger dan perubahan. Retry identik tidak memperpanjang dua kali; penggunaan ulang kunci dengan isi berbeda ditolak. Perubahan entitlement diaudit dengan actor dan alasan. Timestamp disimpan UTC, UI WIB. Status ACTIVE berlaku starts <= now < ends; expiry dihitung saat penggunaan, tidak memerlukan cron. Data tidak dihapus ketika kedaluwarsa.

Hak STAFF terpusat di lib/auth/permissions.ts. Server membaca membership aktif setiap permintaan dan memakai actorId asli untuk audit, sedangkan userId legacy dipakai untuk pemetaan venue. Role tidak diambil dari form/browser. Owner email belum otomatis operator; allowlist server terpisah.

## Operasional dan batas integrasi

RALIA_AUTH_ADMIN_KEY adalah secret admin provider, hanya Worker. RALIA_OPERATOR_IDS adalah daftar ID identitas terverifikasi dipisah koma, kosong berarti tidak ada operator. Jangan mengirim kedua binding ke browser. Mode evaluasi memiliki role OWNER tetapi tidak otomatis memiliki hak operator. Setup owner pertama dan mapping venue masih dikerjakan operator. Lihat AUTH.md, termasuk template email token hash dan larangan signup publik.

Email dan D1 bukan satu transaksi: bila provider mengirim undangan tetapi penyimpanan membership gagal, akses tetap ditolak. Operator harus memeriksa user provider/email dan audit sebelum mengikat akun ke venue yang benar, lalu mengirim ulang undangan/recovery melalui provider. Jangan otomatis mengambil alih akun dari venue lain. Pengiriman email, timeout, SMTP dan keseluruhan alur provider masih perlu uji live sebelum pilot. Modul plugin operasional serta billing gateway belum dibuat; catatan konfigurasi adalah permukaan pertama untuk menguji pembatasan akses.

## Validasi

node scripts/test-lifecycle.mjs menjalankan route HTTP dengan identitas/provider simulasi dan database SQLite nyata bermigrasi: batas penyelesaian, terminal status, retry audit, izin STAFF, pembayaran sesudah selesai, isolasi akun/riwayat, operator-only activation, optimistic version, extension dan expiry gate. node scripts/test-auth.mjs menguji cookie dan membership aktif dengan provider simulasi. Tes ini tidak mengirim email dan tidak menggantikan uji Supabase nyata. Playwright + Cucumber belum ditambahkan.


## Tagihan booking — 27 September 2026

Increment 27 September: COMPLETED masih terpisah dari bill OPEN/CLOSED. DP/pelunasan dan batas bayar kini memakai total tagihan termasuk items ACTIVE. Refund pada CLOSED harus didahului reopen pemilik. Pembatalan booking yang memiliki items ACTIVE ditolak. Lihat BILLING.md; aturan payment sebelumnya dibaca bersama perubahan ini.
