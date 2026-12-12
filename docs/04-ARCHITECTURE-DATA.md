# Rancangan arsitektur dan data

Status: usulan konseptual; belum menentukan framework, penyedia hosting, atau mesin database.

## 1. Struktur awal

Usulan: satu platform dengan aplikasi modular dan database relasional bersama. Setiap venue memiliki alamat website dan tenant tersendiri. Modul inti menangani booking/pembayaran; modul plugin memakai layanan inti dengan pemeriksaan entitlement.

Ralia mendukung satu atau beberapa olahraga dalam satu venue. Identitas lapangan mewakili unit fisik, bukan pasangan olahraga/lapangan; semua olahraga pada unit yang sama berbagi ketersediaan.

```mermaid
flowchart TD
    A[Website venue dan dashboard] --> B[Backend: autentikasi dan konteks tenant]
    C[Panel operator platform] --> B
    B --> D[Modul inti: lapangan, booking, pembayaran]
    B --> E[Modul plugin resmi]
    E --> F[Pemeriksaan entitlement]
    E --> D
    D --> G[(Database dengan batas tenant)]
    F --> G
    B --> H[Audit dan penyimpanan file]
```

Mulai dari satu aplikasi modular untuk memudahkan transaksi booking dan operasional. Pemisahan menjadi banyak layanan belum dibutuhkan oleh cakupan yang diusulkan. Ini belum keputusan teknologi final.

## 2. Batas keamanan tenant

- Domain/subdomain dipetakan ke tenant yang terdaftar; permintaan host yang tidak dikenal ditolak.
- Backend memverifikasi keanggotaan pengguna pada tenant, bukan mempercayai tenant_id dari browser.
- Tabel milik venue memiliki tenant_id; relasi antar-record harus memastikan tenant cocok, termasuk foreign key atau mekanisme setara.
- Cache, file, laporan ekspor, dan pekerjaan latar membawa konteks tenant eksplisit.
- Database menggunakan perlindungan tingkat baris jika mesin yang dipilih mendukungnya; ini melengkapi pemeriksaan aplikasi.
- Operator memiliki izin platform terpisah. Akses data operasional untuk dukungan memerlukan rancangan akses khusus dengan audit.

## 3. Model data konseptual

| Entitas | Bidang penting | Aturan |
|---|---|---|
| Tenant | id, slug, name, timezone, status | Satu venue, slug unik |
| VenueProfile | tenant_id, address, public_contact, hours, logo_key | Pisahkan data publik dari internal |
| User | id, identity, auth_reference, status | Akun global; mekanisme autentikasi TBD |
| TenantUser | tenant_id, user_id, role, status | Unik per pasangan tenant/pengguna |
| SportType | id, tenant_id, code, name, active | Katalog olahraga per venue; contoh badminton, futsal, padel, minisoccer; tidak hard-delete setelah dipakai |
| CourtSport | tenant_id, court_id, sport_type_id | Relasi olahraga yang didukung lapangan; unik per pasangan, tenant harus cocok |
| Court | id, tenant_id, name, rate_per_unit, duration_unit_minutes, minimum_duration_minutes, start_step_minutes, hours_override, active | Satu unit fisik, satu tarif/aturan durasi untuk semua olahraga yang didukung; hours_override kosong berarti mengikuti venue |
| Customer | id, tenant_id, name, contact_optional | Kontak bukan identitas global |
| Booking | id, tenant_id, court_id, sport_type_id, sport_name_snapshot, customer_id, start_at, end_at, status, price_snapshot, version | End > start; olahraga didukung lapangan saat pemesanan; price_snapshot mencakup unit, tarif, durasi, total; relasi dalam tenant sama |
| ScheduleBlock | id, tenant_id, court_id, start_at, end_at, reason | Konflik dengan booking aktif ditolak |
| PaymentEntry | id, tenant_id, booking_id, kind, amount, occurred_at, method, source_entry_id, idempotency_key | Entri append-only; kind membedakan pembayaran, refund, dan pembalik |
| Plugin | id, code, description, available | Katalog tingkat platform |
| PluginRequest | id, tenant_id, plugin_id, status, requested_by | Permintaan bukan entitlement |
| Subscription | id, tenant_id, plugin_id, starts_at, ends_at, status | Satu entitlement efektif per pasangan tenant/plugin |
| SubscriptionEvent | id, subscription_id, actor, action, previous_period, new_period, operation_key | Audit aktivasi/perpanjangan idempoten |
| AuditEvent | id, tenant_id, actor_id, action, entity_ref, occurred_at, changes | Hilangkan rahasia dan data pribadi yang tidak perlu |
| Member | id, tenant_id, customer_id, valid_from, valid_until, status | Hanya jika plugin member dipilih |
| BookingSeries | id, tenant_id, member_id, court_id, sport_type_id, duration_minutes, date_range, weekday, local_time | Booking konkret memiliki series_id opsional; validasi aturan lapangan pada semua kejadian |

Skema fisik, tipe kolom lengkap, indeks, ERD rinci, dan migrasi menyusul setelah pemilihan database. Tabel di atas bukan skema siap produksi.

## 4. Konsistensi dan transaksi

- Booking baru, perubahan booking, dan penutupan jadwal harus memakai mekanisme penguncian yang sama per lapangan. Lock harus mencakup pemeriksaan dan penulisan; constraint interval dapat menjadi perlindungan tambahan.
- Penulisan pembayaran/refund mengunci saldo booking dan memeriksa kunci idempotensi, sehingga dua permintaan tidak melewati batas saldo/refund.
- Perubahan booking memakai version untuk mendeteksi pembaruan dari layar yang sudah usang.
- Booking rutin menggunakan transaksi yang membuat semua kejadian atau tidak satu pun.
- Entitlement diperiksa kembali di sisi server saat penulisan. Pekerjaan latar tidak boleh memakai hak akses lama yang sudah kedaluwarsa.

## 5. Batas plugin

Plugin resmi disertakan dalam rilis aplikasi. Aktivasi tidak menjalankan unggahan kode pengguna. Modul memiliki kode unik, daftar kemampuan, pemeriksaan entitlement, migrasi data yang dapat dilacak, dan aturan akses baca sesudah kedaluwarsa.

Booking yang berasal dari plugin adalah booking inti. Mematikan plugin tidak menghapus booking, pembayaran, atau member. Fitur baru tidak boleh mengubah catatan historis tanpa migrasi eksplisit dan pengujian.

## 6. Keputusan teknis sebelum coding

Pilih stack dan database, autentikasi dan pengiriman undangan, format API, strategi lock konflik, hosting dan backup, pemetaan domain, serta strategi observabilitas. Catat masing-masing keputusan sebagai ADR dengan opsi, alasan, konsekuensi, dan tanggal. Tidak ada ketergantungan vendor yang disepakati saat ini.

Implementasi blok jadwal: tabel schedule_blocks menyimpan id, venue, court, day, start, end, reason, status, release_reason, created. Trigger dua arah menjaga konflik dengan bookings; audit mencatat pembuatan/pembukaan. Status RELEASED mempertahankan histori tanpa menghapus record.


## Pembaruan siklus booking, akses, dan plugin

Migrasi 0004: actor booking/payment; email/actor membership; plugin_subscriptions unique venue+code dengan periode/version; subscription_operations ledger idempoten; plugin_settings unique venue+code. Trigger menjaga terminal booking, audit pelaku, versi langganan, dan expiry pada write. Role dicek server. Diagram/model konseptual sebelumnya adalah target; lihat ../app/docs/LIFECYCLE-ACCESS-PLUGINS.md untuk skema runtime.


## Tagihan booking — 27 September 2026

Migrasi 0005 menambah booking_bills, booking_items dan payments.purpose; booking_balances view menjadi perhitungan tagihan. bookings.total tetap nilai sewa; API total kini gabungan dan court_total memuat sewa. D1 batch untuk snapshot baca dan trigger untuk version/audit/validasi. Detail: ../app/docs/BILLING.md.


## Model pesanan multi-lapangan — migrasi 0006

booking_orders menyimpan id, venue, pelanggan, jumlah rincian dan payload retry. bookings.order_id menghubungkan jadwal. ID pesanan sama dengan booking pertama; booking_bills, booking_items dan payments tetap memakai booking root sebagai anchor agar ledger lama tetap utuh. View booking_balances kini agregasi tingkat pesanan. Semua booking lama diberi order sendiri. Detail: [ORDERS](../app/docs/ORDERS.md).
