# Product Requirements Document (PRD): AI-Powered HR Management & Recruitment System

Versi: 1.2 (Prototipe - Laravel 13 + Inertia.js v3 + React)
Status: Siap pengembangan
Stack utama: Laravel 13 + Inertia.js v3 + Fortify + Wayfinder (Monolith SPA dengan React 19 + Vite), Neon Serverless PostgreSQL (`pgvector`), Cloudflare R2 (Private Object Storage untuk file CV), Google Sheets (sinkronisasi laporan via Service Account pada akun Gmail personal), dan Telegram Bot API.

## 1. Ringkasan produk

### Latar belakang masalah

Proses rekrutmen dan administrasi karyawan di banyak perusahaan masih tersebar di beberapa tempat: file CV menumpuk di folder atau email, pelacakan pelamar dilakukan manual di spreadsheet, dan permintaan data cepat dari tim HR atau manajemen harus dicari satu per satu. Akibatnya, penyaringan CV memakan waktu lama, data antar file sering tidak sinkron, dan risiko kesalahan input tinggi.

### Tujuan produk

Membangun satu ekosistem HR berbasis web untuk prototipe yang menggabungkan:

1. Website HR Management (React SPA) sebagai pusat pengelolaan lowongan, kandidat, karyawan, dan dashboard.

2. AI yang terhubung langsung ke backend Laravel untuk membaca CV, menilai kecocokan kandidat dengan syarat lowongan, serta melayani pencarian dan pembaruan data lewat percakapan.

3. Sinkronisasi otomatis dari database utama ke Google Sheets untuk kebutuhan filter dan pelaporan.

4. AI Telegram Bot sebagai antarmuka cepat bagi HR dan manajemen untuk mengakses serta memperbarui data sesuai hak akses.

### Ruang lingkup dan batasan prototipe

Termasuk dalam prototipe (in-scope):

- Manajemen lowongan, pipeline pelamar, dan data karyawan (CRUD lengkap).

- ATS CV Scanner untuk file PDF dengan pendekatan hybrid (ekstraksi teks lokal + fallback AI multimodal untuk PDF scan atau desain Canva).

- AI Candidate Matching dengan skor 0 sampai 100 beserta alasan kecocokan dan kekurangannya.

- Sinkronisasi satu arah otomatis dari PostgreSQL ke Google Sheets.

- AI Telegram Bot terverifikasi akun untuk pencarian data, ringkasan kandidat, statistik, dan ubah status kandidat dengan konfirmasi tombol inline.

- Autentikasi, RBAC (4 peran), dan pencatatan audit log.

Di luar ruang lingkup prototipe (out-of-scope):

- Sistem penggajian (payroll), perhitungan PPh 21, BPJS, dan absensi harian.

- Sinkronisasi dua arah dari Google Sheets balik ke database.

- Portal karir publik bagi pelamar untuk melamar mandiri tanpa melalui HR.

- Pengiriman email atau WhatsApp otomatis ke kandidat.

## 2. Pengguna dan matriks hak akses (RBAC)

Setiap pengguna wajib memiliki akun di website. Akses Telegram Bot tidak berdiri sendiri, melainkan mewarisi hak akses dari akun website yang ditautkan.

| Modul / Aksi                         | Administrator | HR Staff                      | Management                    | Telegram User                             |
| ------------------------------------ | ------------- | ----------------------------- | ----------------------------- | ----------------------------------------- |
| Kelola user & role                   | Penuh         | Tidak ada                     | Tidak ada                     | Tidak ada                                 |
| Konfigurasi integrasi (Sheets & Bot) | Penuh         | Tautkan akun Telegram sendiri | Tautkan akun Telegram sendiri | Tidak ada                                 |
| Lowongan & Rekrutmen                 | Penuh         | Buat, baca, ubah              | Baca saja                     | Mengikuti role akun web                   |
| Unggah & ekstraksi CV                | Penuh         | Penuh                         | Tidak ada                     | Tidak ada (via web)                       |
| Ubah status pelamar                  | Penuh         | Penuh                         | Tidak ada                     | Ya, jika role Admin/HR (wajib konfirmasi) |
| Data karyawan                        | Penuh         | Buat, baca, ubah              | Baca ringkasan & direktori    | Mengikuti role akun web                   |
| Dashboard & statistik                | Penuh         | Penuh                         | Penuh                         | Mengikuti role akun web                   |
| Audit log & sync log                 | Baca penuh    | Tidak ada                     | Baca ringkasan                | Tidak ada                                 |

## 3. Kebutuhan fungsional

### Modul 1: Autentikasi, pengguna, dan audit log

- FR-01 Autentikasi pengguna: Sistem menyediakan login berbasis email dan kata sandi menggunakan sesi SPA aman melalui Laravel Fortify (registrasi publik dinonaktifkan; akun dibuat oleh Administrator).

- FR-02 Manajemen akun dan role: Administrator dapat membuat akun baru, mengubah role, dan menonaktifkan akun. Akun yang dinonaktifkan otomatis kehilangan akses di website dan Telegram Bot.

- FR-03 Audit log: Setiap aksi tambah, ubah, hapus data kandidat, karyawan, lowongan, dan konfigurasi wajib menyimpan `actor_user_id`, sumber aksi (`web` atau `telegram`), jenis aksi, snapshot data sebelum dan sesudah, serta timestamp.

### Modul 2: Recruitment management

- FR-04 Manajemen lowongan: HR dapat membuat, mengubah, dan menutup lowongan pekerjaan dengan field judul posisi, departemen, tipe kerja, lokasi, deskripsi, syarat wajib (list), syarat opsional (list), dan minimal tahun pengalaman.

- FR-05 Pipeline seleksi: Setiap lamaran kandidat memiliki tahapan baku: `Applied`, `Screening`, `Interview`, `Offering`, `Hired`, dan `Rejected`.

- FR-06 Tampilan pelamar: HR dapat melihat daftar pelamar per lowongan dalam mode Kanban (pindah tahap via drag-and-drop atau dropdown) maupun mode tabel yang dapat diurutkan berdasarkan skor kecocokan AI, tanggal masuk, atau tahap seleksi.

### Modul 3: ATS CV scanner dan AI candidate matching

- FR-07 Unggah CV: HR dapat mengunggah file CV berformat PDF (batas maksimal 5 MB per file, maksimal 5 file per batch) ke lowongan tertentu. Setiap CV yang diunggah membuat 1 record kandidat baru dan 1 record lamaran baru (tanpa auto-merge). File disimpan di Cloudflare R2 Private Bucket dan hanya bisa diakses melalui presigned URL berumur pendek atau proxy backend.

- FR-08 Ekstraksi CV hybrid: Backend mencoba membaca teks secara lokal menggunakan parser PDF PHP (`smalot/pdfparser`). Jika teks yang terbaca kurang dari 100 karakter per halaman (indikasi PDF scan atau ekspor gambar), backend merender halaman dokumen menjadi gambar PNG dan mengirimkannya ke model AI multimodal utama (dengan fallback otomatis ke model cadangan bila terjadi kegagalan). Output AI wajib mengikuti skema JSON baku berisi: `full_name`, `email`, `phone`, `education` (institusi, jurusan, tahun), `experience` (perusahaan, jabatan, durasi, ringkasan), `skills` (array), dan `certifications` (array).

- FR-09 AI Candidate Matching: Setelah ekstraksi selesai, sistem membandingkan profil kandidat dengan syarat lowongan dan menghasilkan:

    - `ai_match_score` (angka bulat 0 sampai 100).

    - `ai_match_summary` (ringkasan kecocokan 2 sampai 4 kalimat).

    - `matched_requirements` (daftar syarat yang terpenuhi disertai bukti singkat dari CV).

    - `missing_requirements` (daftar syarat yang belum terlihat di CV).

- FR-10 Verifikasi manusia (human-in-the-loop): Halaman detail kandidat menampilkan pratinjau CV asli berdampingan dengan form hasil ekstraksi AI. HR dapat menyunting field hasil ekstraksi yang kurang tepat dan menambahkan catatan internal. Sistem tidak pernah mengubah status ke `Hired` atau `Rejected` secara otomatis tanpa persetujuan manusia.

### Modul 4: Employee management

- FR-11 Direktori karyawan: HR dapat menambah, melihat, mencari, memfilter (berdasarkan departemen, jabatan, status kerja), dan memperbarui data karyawan meliputi kode karyawan (NIP), nama lengkap, email, telepon, departemen, jabatan, status kerja (`Permanent`, `Contract`, `Probation`, `Intern`, `Resigned`), dan tanggal bergabung.

- FR-12 Konversi pelamar ke karyawan: Saat status pelamar diubah menjadi `Hired`, sistem menyediakan tombol "Konversi ke Karyawan" yang otomatis mengisi formulir karyawan baru dari data kandidat (nama, email, telepon, tautan `candidate_id`, serta saran `employee_code` otomatis berformat `EMP-YYYY-XXXX` yang dapat disunting HR sebelum disimpan). Sistem mencegah konversi ganda (1 kandidat maksimal 1 karyawan aktif).

- FR-13 Soft delete: Penghapusan data karyawan maupun kandidat menggunakan mekanisme nonaktif/arsip (`SoftDeletes` dengan kolom `deleted_at`) agar jejak histori dan audit log tetap utuh.

### Modul 5: Dashboard dan analitik

- FR-14 Kartu ringkasan utama: Menampilkan jumlah karyawan aktif, jumlah lowongan aktif, total pelamar bulan berjalan, dan jumlah kandidat pada tahap `Interview` atau `Offering`.

- FR-15 Visualisasi dan aktivitas: Menampilkan grafik jumlah pelamar per tahap (recruitment funnel), distribusi karyawan per departemen, serta 10 log aktivitas terbaru yang membedakan aksi dari website dan Telegram Bot.

### Modul 6: Integrasi Google Sheets

- FR-16 Koneksi spreadsheet: Administrator memasukkan Spreadsheet ID pada halaman Pengaturan (disimpan di tabel `integration_settings`, dengan nilai `.env` `GOOGLE_SPREADSHEET_ID` sebagai fallback awal). File Google Sheets dibuat di akun Gmail personal dan dibagikan (Share sebagai Editor) ke alamat email Google Service Account.

- FR-17 Struktur tab baku: Sistem menyinkronkan data secara satu arah (PostgreSQL ke Google Sheets) ke empat tab terpisah: `Employees`, `Jobs`, `Candidates`, dan `Applications`. Kolom A pada setiap tab wajib berisi `record_id` (UUID dari PostgreSQL) sebagai kunci pembaruan agar baris tidak duplikat.

- FR-18 Sinkronisasi asinkron dan pemulihan: Setiap perubahan data dari website maupun Telegram Bot memicu job sinkronisasi di latar belakang (Laravel Queue). Status sinkronisasi dicatat di `sync_logs`. Jika terjadi kegagalan (misalnya rate limit Google API), sistem melakukan percobaan ulang otomatis maksimal 3 kali dan menyediakan tombol "Sinkronisasi Ulang" manual di halaman Integrasi.

### Modul 7: AI Telegram Bot

- FR-19 Penautan akun: Pengguna menghasilkan kode verifikasi 6 digit (berlaku 10 menit) dari menu Integrasi di website, lalu mengirim `/link KODE` ke Telegram Bot. Bot hanya merespons pesan di private chat dari `telegram_user_id` yang sudah tertaut dan aktif.

- FR-20 Pencarian dan ringkasan berbasis Tool Calling: AI di backend tidak boleh membuat query SQL mentah. Setiap pertanyaan bahasa alami dipetakan ke daftar fungsi backend yang sudah diizinkan sesuai role pengguna:

    - `get_employee_stats(department, status)` untuk pertanyaan statistik karyawan.

    - `get_recruitment_stats(job_id, stage)` untuk statistik rekrutmen.

    - `search_employees(query, department, position)` untuk mencari karyawan.

    - `search_candidates(query, skills, job_id, stage, min_score)` untuk mencari kandidat.

    - `get_candidate_summary(candidate_id)` untuk merangkum profil kandidat dan skor AI-nya.

- FR-21 Pembaruan data melalui chat: Untuk perintah tulis (seperti "Perbarui status kandidat Andi menjadi Interview"), backend mengecek apakah role pengguna memiliki izin tulis. Jika tidak punya izin (misalnya Management), bot menolak secara sopan.

- FR-22 Disambiguasi dan konfirmasi dua langkah: Bot menyimpan riwayat percakapan singkat per `telegram_user_id` (maksimal 10 pesan terakhir ber-TTL) untuk pertanyaan lanjutan. Jika nama kandidat cocok dengan lebih dari satu orang, bot mengirim daftar kandidat beserta posisi yang dilamar menggunakan tombol inline agar pengguna memilih. Sebelum mengeksekusi perubahan, bot mengirim pesan ringkasan aksi disertai tombol inline "Konfirmasi" dan "Batal" (berlaku 5 menit).

- FR-23 Konsistensi lintas kanal: Setelah pengguna menekan "Konfirmasi" di Telegram, backend memperbarui PostgreSQL, mencatat audit log dengan sumber `telegram`, dan memicu sinkronisasi ke Google Sheets. Perubahan langsung terlihat saat website dimuat ulang.

## 4. Kebutuhan non-fungsional (NFR)

### Performa

- Waktu respons API CRUD standar website di bawah 500 ms.

- Proses ekstraksi CV dan AI Matching selesai di bawah 15 detik per dokumen (dijalankan asinkron dengan indikator status `Processing`, `Ready`, atau `Failed` di UI).

- Waktu respons Telegram Bot untuk pertanyaan pencarian di bawah 5 detik.

- Sinkronisasi ke Google Sheets selesai di bawah 10 detik setelah data tersimpan di database.

### Keamanan dan privasi data

- Seluruh lalu lintas web dan webhook menggunakan HTTPS.

- Kata sandi di-hash menggunakan `Argon2id` (atau `bcrypt`) bawaan Laravel.

- Webhook Telegram diverifikasi menggunakan header `X-Telegram-Bot-Api-Secret-Token`.

- File CV disimpan di bucket private, tidak pernah dipublikasikan secara terbuka, dan tidak dikirim mentah ke grup Telegram.

- Prompt AI menyertakan instruksi tegas agar mengabaikan perintah mencurigakan di dalam teks CV (mitigasi prompt injection).

### Keandalan

- Validasi skema input ketat di backend menggunakan Laravel Form Request dan Validator untuk mencegah data rusak masuk ke database atau Sheets.

- Kegagalan sinkronisasi Google Sheets tidak boleh menggagalkan penyimpanan data utama di PostgreSQL.

## 5. Struktur data utama

### Entitas inti PostgreSQL (Neon)

1. `users`: `id` (`bigint`), `name`, `email`, `password`, `role`, `is_active`, `created_at`, `updated_at`

2. `telegram_bindings`: `id` (`UUID`), `user_id`, `telegram_user_id`, `telegram_username`, `verified_at`, `is_revoked`

3. `telegram_link_codes`: `code`, `user_id`, `expires_at`, `used_at`

4. `telegram_pending_actions`: `id` (`UUID`), `user_id`, `action_type`, `payload_json`, `status`, `expires_at`, `created_at`

5. `job_vacancies`: `id` (`UUID`), `title`, `department`, `location`, `employment_type`, `description`, `must_have_skills`, `nice_to_have_skills`, `min_experience_years`, `status`, `created_by`, `created_at`, `updated_at`

6. `candidates`: `id` (`UUID`), `full_name`, `email`, `phone`, `education_json`, `experience_json`, `skills_array`, `certifications_json`, `raw_cv_text`, `cv_storage_key`, `extraction_status`, `profile_embedding` (nullable, disiapkan untuk tahap lanjutan), `created_at`, `updated_at`, `deleted_at`

7. `applications`: `id` (`UUID`), `job_vacancy_id`, `candidate_id`, `stage`, `ai_match_score`, `ai_match_summary`, `matched_requirements_json`, `missing_requirements_json`, `hr_notes`, `created_at`, `updated_at`

8. `employees`: `id` (`UUID`), `employee_code`, `candidate_id`, `full_name`, `email`, `phone`, `department`, `position`, `employment_status`, `join_date`, `is_active`, `created_at`, `updated_at`, `deleted_at`

9. `sync_logs`: `id` (`UUID`), `entity_type`, `entity_id`, `operation`, `status`, `error_message`, `synced_at`

10. `audit_logs`: `id` (`UUID`), `actor_user_id`, `source`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`

11. `integration_settings`: `id` (`UUID`), `key` (unik, misal `google_spreadsheet_id`), `value`, `updated_by`, `created_at`, `updated_at`

### Pemetaan kolom Google Sheets

- Tab `Employees`: `record_id`, `employee_code`, `full_name`, `email`, `phone`, `department`, `position`, `employment_status`, `join_date`, `updated_at`

- Tab `Jobs`: `record_id`, `title`, `department`, `status`, `min_experience_years`, `created_at`

- Tab `Candidates`: `record_id`, `full_name`, `email`, `phone`, `skills`, `extraction_status`, `created_at`

- Tab `Applications`: `record_id`, `job_title`, `candidate_name`, `stage`, `ai_match_score`, `ai_match_summary`, `updated_at`

## 6. Risiko prototipe dan mitigasi

| Risiko                                                             | Dampak                                           | Mitigasi                                                                                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Rate limit atau gangguan pada model AI utama saat unggah banyak CV | Ekstraksi CV tertunda atau gagal                 | Terapkan mekanisme fallback otomatis ke model cadangan, batasi unggah maksimal 5 CV per batch, dan sediakan tombol proses ulang per kandidat |
| Ekstraksi CV meleset pada desain yang sangat kompleks              | Data nama, email, atau skill tidak akurat        | Sediakan tampilan split-view (CV asli di kiri, form edit di kanan) agar HR mudah memperbaiki data                                            |
| HR mengubah atau menghapus kolom `record_id` di Google Sheets      | Baris jadi duplikat saat sinkronisasi            | Kunci kolom A dengan fitur Protected Range di Google Sheets dan beri panduan agar formula laporan dibuat di tab baru                         |
| Cold start pada hosting backend gratis (seperti Render)            | Webhook Telegram timeout saat lama tidak dipakai | Gunakan keep-alive ping ringan saat sesi demo, atau jalankan lokal dengan ngrok untuk presentasi prototipe                                   |

## 7. Kriteria keberhasilan prototipe (Definition of Done)

Prototipe dinyatakan selesai dan siap didemokan apabila seluruh skenario berikut berjalan mulus end-to-end:

1. Admin membuat akun HR Staff dan Management, lalu masing-masing login dengan batasan akses yang sesuai.

2. HR membuat satu lowongan pekerjaan, mengunggah minimal 3 CV PDF (termasuk PDF teks standar dan PDF hasil scan atau desain Canva), dan seluruhnya berhasil diekstrak serta mendapat skor kecocokan AI beserta alasannya.

3. HR memindahkan status kandidat di website, mengonversi 1 kandidat menjadi karyawan, dan seluruh perubahan otomatis muncul di tab Google Sheets terkait tanpa duplikasi baris.

4. HR menautkan akun Telegram, menanyakan jumlah karyawan per departemen, mencari kandidat berdasarkan skill, dan mengubah status kandidat lewat tombol konfirmasi inline.

5. Perubahan status dari Telegram Bot langsung terlihat di website, masuk ke Google Sheets, dan tercatat di tabel audit log dengan sumber `telegram`.

6. Akun Management yang mencoba mengubah status kandidat lewat Telegram Bot ditolak oleh sistem.
