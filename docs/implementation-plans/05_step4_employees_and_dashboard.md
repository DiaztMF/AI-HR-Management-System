# Step 4: Manajemen Karyawan, Konversi `Hired`, & Dashboard Analitik

**Tujuan**: HR & Admin dapat mengelola direktori karyawan, mengonversi pelamar berstatus `Hired` menjadi karyawan (dengan pencegahan duplikasi & saran NIP), serta manajemen/HR/Admin dapat memantau KPI dan grafik analitik di Dashboard.

---

## Track Backend (`branch: be`)

1. **EmployeeController (`index`, `store`, `update`, `destroy`)**:
    - `index`: Daftar karyawan aktif (tidak termasuk soft-deleted), mendukung filter `department`, `employment_status`, `position`, dan search `full_name`/`employee_code`/`email`.
    - `store` & `update`: Validasi via `StoreEmployeeRequest` / `UpdateEmployeeRequest` (`employee_code` unique, `full_name`, `email`, `phone`, `department`, `position`, `employment_status` in `EmploymentStatus`, `join_date`, `is_active`). Catat `AuditLog` dan dispatch `SyncGoogleSheetsJob`.
    - `destroy`: `SoftDeletes` (`deleted_at`), set `is_active = false`, catat `AuditLog` dan dispatch `SyncGoogleSheetsJob`.
2. **Konversi Pelamar ke Karyawan (`ApplicationController@convertToEmployee`)**:
    - Otorisasi: `admin` & `hr_staff`.
    - Validasi:
        - `application.stage` harus `'hired'`.
        - Cek apakah `Employee::where('candidate_id', $application->candidate_id)->exists()` (cegah konversi ganda; jika sudah ada kembalikan error validasi).
        - `employee_code` wajib unik (jika tidak dikirim, backend dapat menyediakan helper saran format `EMP-YYYY-XXXX` pada props `jobs/applications` & `candidates/show`).
    - Buat record `Employee` dengan `candidate_id`, catat `AuditLog` (`action: convert_to_employee`), dispatch `SyncGoogleSheetsJob`.
3. **DashboardController (`index`)**:
    - Hitung & kembalikan prop `summary: DashboardSummary`:
        - `active_employees_count`: jumlah `employees` dengan `is_active = true` dan `deleted_at IS NULL`.
        - `open_jobs_count`: jumlah `job_vacancies` dengan `status = 'open'`.
        - `monthly_applications_count`: total `applications` bulan berjalan.
        - `interview_offering_count`: jumlah `applications` pada stage `interview` atau `offering`.
        - `recruitment_funnel`: array `{ stage: string, count: number }` untuk 6 stage.
        - `department_distribution`: array `{ department: string, count: number }` dari `employees` aktif.
        - `recent_activities`: 10 `audit_logs` terbaru (dengan `actor.name`, `source`: `'web' | 'telegram'`, `action`, `entity_type`, `created_at`).
4. **Pest Tests (`tests/Feature/EmployeeAndDashboardTest.php`)**:
    - CRUD karyawan & soft delete berhasil.
    - Konversi ke karyawan ditolak jika stage bukan `hired` atau jika kandidat sudah pernah dikonversi.
    - Dashboard mengembalikan angka KPI yang akurat.

---

## Track Frontend (`branch: fe`)

1. **Halaman Direktori Karyawan (`resources/js/pages/employees/index.tsx`)**:
    - Filter bar: search nama/NIP/email, dropdown `department`, `employment_status`.
    - Tabel karyawan (`@tanstack/react-table`) menampilkan `employee_code`, nama, email, departemen, jabatan, status badge (`Permanent`, `Contract`, `Probation`, `Intern`, `Resigned`), `join_date`.
    - Modal **Tambah / Edit Karyawan** & konfirmasi **Arsipkan (Soft Delete)** (disembunyikan untuk `management`).
2. **Alur Konversi `Hired` ke Karyawan (`jobs/applications.tsx` & `candidates/show.tsx`)**:
    - Jika `application.stage === 'hired'` dan `!application.has_employee`, tampilkan tombol **"Konversi ke Karyawan"**.
    - Klik tombol membuka modal form yang sudah terisi otomatis (`full_name`, `email`, `phone`, `department`, `position` dari lowongan, serta saran `employee_code` `EMP-YYYY-XXXX` yang bisa diedit HR) dan submit ke `ApplicationController.convertToEmployee()`.
3. **Halaman Dashboard (`resources/js/pages/dashboard.tsx`)**:
    - 4 Kartu KPI utama (Karyawan Aktif, Lowongan Aktif, Pelamar Bulan Ini, Tahap Interview/Offering).
    - Grafik **Recruitment Funnel** (BarChart/Funnel via `Recharts`).
    - Grafik **Distribusi Karyawan per Departemen** (BarChart/PieChart via `Recharts`).
    - Daftar **10 Aktivitas Terbaru** dengan badge pembeda sumber **`Web`** vs **`Telegram`**.
