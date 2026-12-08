# Step 2: Manajemen Lowongan & Pipeline Lamaran (Kanban & Tabel)

**Tujuan**: HR & Admin dapat mengelola lowongan pekerjaan beserta syarat AI-nya, serta memantau dan memindahkan tahap lamaran kandidat melalui tampilan Kanban drag-and-drop maupun Tabel.

---

## Track Backend (`branch: be`)

1. **JobVacancyController & Policy**:
    - Buat `JobVacancyPolicy`: `viewAny`/`view` untuk semua role aktif; `create`/`update` hanya `admin` & `hr_staff`.
    - `index`: List lowongan dengan `withCount('applications')`, filter `status` (`open`, `closed`, `draft`), `department`, dan search `title`.
    - `store` & `update`: Validasi via `StoreJobVacancyRequest` / `UpdateJobVacancyRequest` (`title`, `department`, `location`, `employment_type`, `description`, `must_have_skills` array of string, `nice_to_have_skills` array of string, `min_experience_years` integer >= 0, `status`).
    - Catat `AuditLog` dan dispatch `SyncGoogleSheetsJob` (entity `job_vacancy`) pada setiap create/update.
2. **ApplicationController (`index`, `updateStage`)**:
    - `index(JobVacancy $job)`: Kembalikan detail `job` dan daftar `applications` (eager load `candidate` & cek apakah `candidate` sudah punya `employee` aktif). Mendukung query param `sort` (`ai_match_score`, `created_at`, `stage`), `direction` (`asc`/`desc`), dan `stage` filter.
    - `updateStage(Application $application)`: Hanya `admin` & `hr_staff`. Validasi `stage` (`ApplicationStage` enum). Simpan perubahan, catat `AuditLog` (`before_json`, `after_json`), dan dispatch `SyncGoogleSheetsJob`.
3. **Pest Tests (`tests/Feature/JobAndApplicationTest.php`)**:
    - CRUD lowongan oleh HR Staff & Admin berhasil; Management ditolak (`403`).
    - Pindah stage lamaran berhasil, mencatat `audit_logs`, dan men-dispatch `SyncGoogleSheetsJob`.

---

## Track Frontend (`branch: fe`)

1. **Halaman Daftar Lowongan (`resources/js/pages/jobs/index.tsx`)**:
    - Grid/Tabel lowongan menampilkan judul, departemen, lokasi, tipe kerja, status badge, jumlah pelamar, dan minimal pengalaman.
    - Filter berdasarkan `status`, `department`, dan search input.
    - Modal/Drawer **Buat & Edit Lowongan** (hanya muncul jika `role !== 'management'`) dengan input tag/list untuk `must_have_skills` dan `nice_to_have_skills`.
2. **Halaman Pipeline Pelamar (`resources/js/pages/jobs/applications.tsx`)**:
    - Header ringkasan lowongan + tombol **Upload CV PDF** (trigger modal Step 3) + toggle mode tampilan: **Kanban** vs **Tabel**.
    - **Mode Kanban (`@dnd-kit`)**:
        - 6 kolom baku: `Applied`, `Screening`, `Interview`, `Offering`, `Hired`, `Rejected`.
        - Kartu pelamar menampilkan: nama kandidat, `ai_match_score` badge (warna hijau >= 75, kuning 50–74, merah < 50, atau status `Processing`/`Failed`), ringkasan singkat, dan tombol cepat buka detail kandidat.
        - Drag-and-drop antar kolom (hanya aktif untuk `admin` & `hr_staff`) memanggil `ApplicationController.updateStage()` via `router.patch` dengan optimistic UI.
    - **Mode Tabel (`@tanstack/react-table`)**:
        - Kolom: Nama, Skor AI, Tahap (dropdown ubah tahap), Status Ekstraksi, Tanggal Masuk, Aksi (Lihat Detail).
        - Sortir berdasarkan `ai_match_score`, `created_at`, atau `stage`.
3. **Halaman Detail Lowongan (`resources/js/pages/jobs/show.tsx`)**:
    - Menampilkan deskripsi lengkap, `must_have_skills`, `nice_to_have_skills`, dan tautan ke pipeline pelamar.
