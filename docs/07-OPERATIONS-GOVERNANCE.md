# Operasional dan tata kelola dokumentasi

Status: kerangka awal; bukan runbook produksi yang telah diuji.

## 1. Dokumen bertahap

| Tahap | Dokumen yang harus tersedia |
|---|---|
| Penemuan kebutuhan | PRD, SRS, alur, keputusan, backlog — draf tersedia |
| Sebelum coding tiap modul | Keputusan lingkup terkait, wireframe, skema data rinci, kontrak API, ADR teknologi |
| Selama implementasi | Panduan setup lokal, variabel konfigurasi tanpa nilai rahasia, migrasi, pengujian dan hasilnya |
| Sebelum pilot | Panduan pemilik/petugas, deploy/rollback, backup/restore yang diuji, pemantauan, proses dukungan, kebijakan akses dan data |
| Sebelum penjualan luas | Ketentuan layanan yang ditinjau, batas maintenance, onboarding, offboarding, kapasitas dan biaya operasional yang terukur |

Dokumen lanjutan dibuat dari implementasi nyata. Jangan mengisi contoh sebagai bukti pengujian atau mengklaim prosedur siap sebelum dicoba.

## 2. Tanggung jawab

- Pemilik produk: tujuan, prioritas, lingkup, kebijakan operasional, dan keputusan terbuka.
- Pengembang: desain teknis, keamanan, migrasi, dokumentasi implementasi, dan tes otomatis.
- Pemeriksa/QA: bukti penerimaan, alur gagal, dan regresi yang relevan.
- Operator: deployment, pemantauan, backup, insiden, dan aktivasi langganan yang dapat diaudit.

Satu orang boleh memegang beberapa peran pada tahap awal; setiap keputusan tetap memiliki penanggung jawab.

## 3. Template bukti pengujian

ID skenario; versi/commit; tanggal; lingkungan; data prasyarat; langkah; hasil yang diharapkan; hasil aktual; lulus/gagal; bukti; pemeriksa; referensi masalah.

## 4. Kerangka runbook yang harus dilengkapi

### Deployment dan rollback

Catat prasyarat, penanggung jawab, backup sebelum migrasi, perintah aktual, pengecekan kesehatan, smoke test login/booking/pembayaran/entitlement, pemicu rollback, dan cara menangani perubahan data. Jangan menganggap rollback kode otomatis membatalkan migrasi database.

### Backup dan pemulihan

Catat database/file yang dicadangkan, lokasi, enkripsi, pemegang akses, jadwal, retensi, alert kegagalan, perintah restore, pemeriksaan integritas, dan bukti waktu pemulihan. Retensi dan penyedia belum dipilih.

### Insiden

Catat dampak, waktu mulai, tenant terdampak, pelaksana, tindakan pembatasan, pemulihan, komunikasi ke pemilik, dan tindak lanjut. Jangan menyalin rahasia atau data pelanggan berlebihan ke tiket.

### Onboarding dan offboarding

Onboarding Ralia memeriksa profil venue, zona waktu, jenis olahraga per lapangan fisik, tarif per unit, durasi minimum/kelipatan, interval mulai, jam operasional efektif, akun, dan latihan booking untuk setiap konfigurasi lapangan. Offboarding membutuhkan kebijakan ekspor, masa akses, retensi, domain, dan penghapusan yang ditetapkan sebelum layanan komersial.

## 5. Checklist kesiapan pilot

- [ ] Lingkup inti dan plugin pertama disepakati.
- [ ] Keputusan terbuka yang relevan sudah ditutup.
- [ ] FR inti memiliki implementasi dan bukti penerimaan.
- [ ] Isolasi data antar-venue dan hak akses diuji.
- [ ] Konflik booking serta retry pembayaran diuji.
- [ ] Booking berbagai olahraga, durasi/tarif per lapangan, dan konflik pada lapangan serbaguna diuji.
- [ ] Aktivasi/kedaluwarsa plugin diuji.
- [ ] Backup berhasil dipulihkan, tidak hanya berhasil dibuat.
- [ ] Panduan pengguna dan jalur dukungan tersedia.
- [ ] Pemantauan dan prosedur rollback tersedia.
- [ ] Kebijakan penyimpanan, ekspor, dan penghentian layanan ditetapkan.

## 6. Pemeliharaan dokumentasi

Setiap perubahan fitur mengubah dokumen terkait dalam perubahan kode yang sama. Pertahankan ID persyaratan; jangan menggunakan ulang ID lama untuk arti berbeda. Tandai fitur dihapus/diganti dan hubungkan ke penggantinya. Perbarui changelog jika perilaku, lingkup, atau keputusan berubah. Pada tiap rilis, tinjau kesesuaian PRD, SRS, API, panduan pengguna, dan bukti pengujian.
