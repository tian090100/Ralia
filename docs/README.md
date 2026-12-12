# Ralia — Indeks dokumentasi

Versi dokumen: 0.2 — 16 September 2026.

Cakupan: booking dan pengelolaan GOR/venue olahraga, termasuk badminton, futsal, padel, dan minisoccer. Satu website melayani satu venue; satu venue dapat menyediakan beberapa jenis olahraga.

Status: **draf untuk ditinjau bersama pendiri**. Dokumen ini mengusulkan cakupan; belum menjadi janji fitur, harga, jadwal, atau arsitektur final.

## Urutan baca

| Dokumen | Fungsi |
|---|---|
| [PRD](01-PRD.md) | Masalah, pengguna, manfaat, dan batas produk |
| [SRS](02-SRS.md) | Persyaratan fungsional, aturan bisnis, dan kualitas sistem |
| [Alur pengguna](03-USER-FLOWS.md) | Cara pengguna menyelesaikan pekerjaan dan kondisi gagal |
| [Arsitektur dan data](04-ARCHITECTURE-DATA.md) | Rancangan awal sistem, pemisahan venue, dan model data |
| [Backlog dan penerimaan](05-BACKLOG-ACCEPTANCE.md) | Tahapan implementasi dan skenario pemeriksaan |
| [Keputusan dan pertanyaan](06-DECISIONS.md) | Fakta yang disepakati, usulan, dan keputusan terbuka |
| [Operasional dan tata kelola](07-OPERATIONS-GOVERNANCE.md) | Pembaruan dokumentasi, rilis, dukungan, dan pemulihan |
| [Riwayat perubahan](CHANGELOG.md) | Perubahan cakupan dan dokumentasi |

## Cara membaca status

- **Disepakati:** dinyatakan atau disetujui pengguna dalam percakapan.
- **Usulan:** rancangan untuk dibahas; boleh berubah sebelum implementasi.
- **Terbuka:** membutuhkan keputusan; pekerjaan yang bergantung padanya belum dikunci.
- **Ditunda:** tidak masuk target versi awal yang diusulkan.

Seluruh persyaratan dan target numerik dalam draf berstatus usulan kecuali dirujuk sebagai keputusan disepakati pada register keputusan.

## Sumber kebenaran

PRD mengatur lingkup dan tujuan; SRS mengatur perilaku terperinci; register keputusan menjelaskan alasan dan status. Backlog dan pengujian harus merujuk ID persyaratan SRS. Jika terjadi konflik, catat dan selesaikan dalam register keputusan lalu perbarui dokumen terkait sebelum mengimplementasikan bagian tersebut.

Dokumentasi disimpan bersama kode dalam Git agar perubahan produk dan dokumen bisa ditinjau dalam perubahan yang sama. Dokumen hidup: kelengkapan awal tidak menggantikan pembaruan selama pengembangan.

## Implementasi dan tindak lanjut

- [Status implementasi](08-IMPLEMENTATION-STATUS.md)
- [Backlog enhancement](09-ENHANCEMENTS.md)

## Panduan penggunaan aplikasi saat ini

Baca [Panduan fitur dan penggunaan Ralia](10-PANDUAN-PENGGUNA.md) untuk arti isian, langkah penggunaan, contoh, dan penanganan kendala. Dokumen alur pengguna memuat rancangan produk; panduan ini memuat perilaku yang sudah tersedia.

- [Aktivasi dan batas autentikasi](../app/docs/AUTH.md)

- [Kontrak siklus booking, akses, dan langganan](../app/docs/LIFECYCLE-ACCESS-PLUGINS.md)

- [Kontrak tagihan booking dan DP](../app/docs/BILLING.md)
