# Login Ralia — implementasi dan aktivasi

## Status

Halaman `/login`, `/lupa-password`, dan `/atur-password` tersedia. Tidak ada pendaftaran publik. Integrasi server disiapkan untuk Supabase Auth, tetapi **belum aktif tanpa konfigurasi proyek dan email**. Ini pilihan integrasi sementara; belum ada proyek Supabase dibuat atau akun/undangan nyata dikirim oleh implementasi ini. Workspace evaluasi lama tetap tersedia jika seluruh konfigurasi auth belum diisi.

## Aktivasi oleh pengelola

1. Siapkan proyek Supabase untuk identitas pengguna saja; data operasional tetap pada D1.
2. Di pengaturan Auth, nonaktifkan **Allow new users to sign up**, anonymous login, dan provider lain yang tidak digunakan. Tidak adanya tombol daftar saja tidak cukup; pengaturan provider wajib menolak pendaftaran publik.
3. Siapkan email/SMTP produksi, rate limit, dan kebijakan password minimal 12 karakter. Uji pengiriman ke alamat pengelola yang disetujui sebelum mengundang pengguna.
4. Atur Site URL dan redirect allowlist hanya untuk origin Ralia yang benar. Jangan memakai wildcard untuk produksi.
5. Isi binding Worker `RALIA_AUTH_URL` (HTTPS project URL), `RALIA_AUTH_PUBLIC_KEY` (publishable/anon key; bukan service-role key), dan `RALIA_APP_ORIGIN` (origin website). Lokal: gunakan berkas `.dev.vars` yang diabaikan Git, lalu restart server. Jangan menaruh secret admin di kode/browser. Konfigurasi parsial menolak akses, bukan beralih ke identitas platform.
6. Terapkan migrasi 0003 setelah 0000–0002. Daftarkan pengguna melalui admin Supabase, lalu petakan ID pengguna tersebut ke venue yang sudah ada pada `auth_memberships` dengan role `OWNER` dan active `1`. Tidak ada endpoint publik untuk membuat pemetaan. Venue kosong harus disiapkan lewat onboarding operator; login tidak dipakai sebagai pendaftaran venue.
7. Template email invite/recovery harus mengarah ke halaman Ralia dengan token hash di fragmen, bukan tautan implicit bawaan:
   - Invite: `{{ .SiteURL }}/atur-password#token_hash={{ .TokenHash }}&type=invite`
   - Recovery: `{{ .SiteURL }}/atur-password#token_hash={{ .TokenHash }}&type=recovery`
   Fragmen dibersihkan dari address bar setelah dibaca, lalu token diverifikasi melalui POST saat pengguna memilih Lanjutkan. Token tidak dikirim pada GET halaman atau sebagai referrer.
8. Uji invite → atur password → login → workspace → logout; kemudian recovery → password baru → login. Akun provider tanpa pemetaan venue harus ditolak. Jangan aktifkan ke pengguna nyata sebelum uji integrasi provider selesai.

Contoh SQL operator (ganti placeholder, jangan jalankan mentah):

```sql
INSERT INTO auth_memberships(user_id,venue,role,active)
VALUES ('ID_AUTH_PEMILIK','ID_VENUE_YANG_SUDAH_ADA','OWNER',1);
```

Owner pertama dibuat dari admin provider. Menu Pengguna & akses kini mengundang STAFF melalui server; konfigurasikan secret RALIA_AUTH_ADMIN_KEY dan terapkan migrasi 0004. Pastikan pemetaan dibuat sebelum penerima menyelesaikan undangan. Jangan mengubah owner venue lama menjadi email/ID provider: pemetaan menjaga data venue evaluasi tetap terkait pemiliknya.

## Cara kerja dan batas sesi

- Password diperiksa provider, tidak disimpan di D1 atau localStorage.
- Token akses disimpan pada cookie HttpOnly, SameSite=Lax; Secure pada HTTPS. Respons login tidak mengembalikan token ke JavaScript.
- Sesi maksimal satu jam atau usia token provider, mana yang lebih pendek. Refresh token tidak disimpan; pengguna masuk lagi ketika sesi habis.
- API memvalidasi token ke provider dan membaca pemetaan aktif setiap permintaan. Menonaktifkan membership menghentikan akses pada permintaan berikutnya.
- Konfigurasi lengkap menggantikan identitas platform. Login gagal tidak beralih ke akses platform.
- Token untuk mengatur password berada pada cookie terpisah, maksimal sepuluh menit, dan tidak memberi akses workspace.
- Logout membersihkan cookie browser dan meminta pencabutan sesi provider. JWT yang sudah disalin dapat tetap valid sampai kedaluwarsa; ini batas model token saat ini. Untuk memutus akses segera, nonaktifkan membership. Verifikasi pencabutan semua sesi dan kebijakan provider sebelum pilot.
- OWNER dan STAFF didukung; pemilik dapat mengundang/nonaktifkan STAFF. Panel onboarding pemilik dan audit keamanan menyeluruh masih lanjutan. RALIA_OPERATOR_IDS menentukan operator langganan secara terpisah.

## Pengujian

`node scripts/test-auth.mjs` menguji API dengan provider simulasi: konfigurasi kosong, origin berbeda, input invalid, akun tanpa membership, password salah, rate limit provider, atribut cookie, pencabutan membership, dan logout. Tidak mengirim email nyata. TypeScript/build diperiksa terpisah. Pengujian live Supabase, deliverability email, serta alur undangan/recovery end-to-end masih menunggu konfigurasi.

Referensi: [Supabase Auth configuration](https://supabase.com/docs/guides/auth/general-configuration), [users dan undangan](https://supabase.com/docs/guides/auth/users), [sessions](https://supabase.com/docs/guides/auth/sessions).
