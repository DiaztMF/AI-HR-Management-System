# Step 6: Integrasi Final & Verifikasi DoD di `main`

**Tujuan**: Menggabungkan hasil akhir branch `be` dan `fe` ke `main`, memastikan seluruh automated checks lulus, dan memverifikasi 6 skenario Definition of Done (DoD) dari PRD secara end-to-end.

---

## 1. Proses Merge Final ke `main`

1. Pastikan baik branch `be` maupun `fe` sudah melakukan `git pull origin main` dan menyelesaikan seluruh checklist Step 1–5.
2. Jalankan `composer run ci:check` di masing-masing branch hingga 0 error.
3. Merge PR branch `be` ke `main`, lalu merge PR branch `fe` ke `main`.
4. Di branch `main`:
    - Jalankan `php artisan wayfinder:generate` untuk memastikan seluruh route & action TS sinkron.
    - Jalankan `npm run build` dan `composer run ci:check`.

---

## 2. Checklist Verifikasi 6 Skenario DoD (PRD §7)

- [ ] **Skenario 1 (RBAC & Auth)**: Admin membuat akun `HR Staff` dan `Management`. Keduanya login dengan batasan akses sesuai matriks RBAC; halaman `/register` tidak dapat diakses.
- [ ] **Skenario 2 (ATS PDF & AI Matching)**: HR membuat 1 lowongan, mengunggah minimal 3 CV PDF (termasuk PDF teks standar dan PDF hasil scan/desain Canva). Seluruhnya tersimpan di Cloudflare R2, diekstrak menjadi data terstruktur, mendapat `ai_match_score` (0–100) + alasan, dan dapat disunting di split-view `react-pdf`.
- [ ] **Skenario 3 (Pipeline, Konversi Karyawan & Google Sheets)**: HR memindahkan stage kandidat di Kanban/Tabel, mengonversi 1 kandidat `Hired` menjadi karyawan, dan seluruh perubahan otomatis tersinkron ke 4 tab Google Sheets tanpa duplikasi `record_id` di kolom A.
- [ ] **Skenario 4 (Telegram Bot Read & Write)**: HR menautkan akun via `/link KODE`, menanyakan jumlah karyawan per departemen, mencari kandidat berdasarkan skill, dan mengubah status kandidat lewat tombol konfirmasi inline.
- [ ] **Skenario 5 (Konsistensi Lintas Kanal)**: Perubahan status dari Telegram Bot langsung terlihat di website, masuk ke Google Sheets, dan tercatat di `audit_logs` dengan `source = 'telegram'`.
- [ ] **Skenario 6 (Proteksi Role Telegram)**: Akun `Management` yang mencoba mengubah status kandidat lewat Telegram Bot ditolak secara sopan oleh sistem.
