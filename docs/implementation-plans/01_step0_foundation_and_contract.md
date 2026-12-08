# Step 0: Foundation & Shared Contract (Dikerjakan di `main`)

**Target**: Mengunci seluruh fondasi database, enum, skeleton routes/controllers, Wayfinder types, dan TypeScript interfaces di branch `main` sebelum branch `be` dan `fe` dibuat.

---

## 1. Checklist Eksekusi di `main`

### A. Dependencies & Konfigurasi Dasar

1. **Composer packages** (jalankan di root):
    - `league/flysystem-aws-s3-v3` (Cloudflare R2 S3 driver)
    - `smalot/pdfparser` (ekstraksi teks PDF lokal)
    - `google/apiclient` (Google Sheets API v4)
2. **NPM packages**:
    - `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (Kanban board)
    - `@tanstack/react-table` (tabel filter/sort/pagination)
    - `react-pdf` (pratinjau PDF di split-view)
    - `recharts` (grafik dashboard)
3. **Konfigurasi Fortify (`config/fortify.php`)**:
    - Nonaktifkan `Features::registration()` agar registrasi publik tidak tersedia.
4. **Konfigurasi R2 (`config/filesystems.php`) & Services (`config/services.php`)**:
    - Tambahkan disk `r2` (driver `s3`, `use_path_style_endpoint => true`).
    - Tambahkan konfigurasi `services.llm`, `services.gemini`, `services.google_sheets`, `services.telegram`.

### B. Enums (`app/Enums/`)

Buat PHP 8.1+ backed string enums (TitleCase keys):

- `UserRole`: `Admin = 'admin'`, `HrStaff = 'hr_staff'`, `Management = 'management'`
- `JobStatus`: `Open = 'open'`, `Closed = 'closed'`, `Draft = 'draft'`
- `EmploymentType`: `FullTime = 'full_time'`, `PartTime = 'part_time'`, `Contract = 'contract'`, `Internship = 'internship'`
- `ExtractionStatus`: `Pending = 'pending'`, `Processing = 'processing'`, `Ready = 'ready'`, `Failed = 'failed'`
- `ApplicationStage`: `Applied = 'applied'`, `Screening = 'screening'`, `Interview = 'interview'`, `Offering = 'offering'`, `Hired = 'hired'`, `Rejected = 'rejected'`
- `EmploymentStatus`: `Permanent = 'permanent'`, `Contract = 'contract'`, `Probation = 'probation'`, `Intern = 'intern'`, `Resigned = 'resigned'`
- `AuditSource`: `Web = 'web'`, `Telegram = 'telegram'`
- `SyncStatus`: `Pending = 'pending'`, `Success = 'success'`, `Failed = 'failed'`

### C. Database Migrations & Models

- Pastikan `users` (`bigint` PK) memiliki kolom `role` (default `'hr_staff'`) dan `is_active` (boolean, default `true`).
- Buat migrasi untuk 10 tabel domain baru dengan **UUID (`$table->uuid('id')->primary()`)** dan trait `HasUuids` pada Model:
    1. `job_vacancies`
    2. `candidates` (termasuk `softDeletes()` dan `profile_embedding` `vector(768)` nullable jika `pgsql`)
    3. `applications`
    4. `employees` (termasuk `softDeletes()`, `candidate_id` nullable FK, `employee_code` unique)
    5. `telegram_bindings`
    6. `telegram_link_codes`
    7. `telegram_pending_actions`
    8. `sync_logs`
    9. `audit_logs`
    10. `integration_settings`
- Pada migrasi PostgreSQL (`if (DB::getDriverName() === 'pgsql')`): aktifkan `pgcrypto`, `pgvector`, GIN index pada `skills_array` & JSONB, serta HNSW index pada `profile_embedding`.

### D. Seeders (`database/seeders/DatabaseSeeder.php`)

- Seed 3 akun demo:
    - `admin@hr.local` (role: `admin`)
    - `hr@hr.local` (role: `hr_staff`)
    - `management@hr.local` (role: `management`)
- Seed 2 `JobVacancy`, 4 `Candidate` + `Application` (berbagai stage & skor), dan 5 `Employee` agar FE langsung memiliki data dummy saat development.

### E. Skeleton Controllers, Routes & Wayfinder

1. Buat semua Controller di `app/Http/Controllers/` dengan method stub yang me-return `Inertia::render('...', [...])` sesuai tabel kontrak di `00_overview_and_contract.md`.
2. Daftarkan seluruh route di `routes/web.php` dan route webhook di `routes/api.php`.
3. Update `HandleInertiaRequests.php` untuk membagikan `flash` (`success`, `error`) dan `auth.user` (`role`, `is_active`).
4. Jalankan `php artisan wayfinder:generate`.

### F. Kontrak TypeScript (`resources/js/types/`)

1. Update `resources/js/types/auth.ts` (tambah `UserRole`, `role`, `is_active`).
2. Buat `resources/js/types/hr.ts` berisi seluruh interface entity (`JobVacancy`, `Candidate`, `Application`, `Employee`, `AuditLog`, `SyncLog`, `IntegrationSettings`, `DashboardSummary`, `PaginatedResponse<T>`).

---

## 2. Kriteria Selesai Step 0 (Before Branch Split)

- `php artisan migrate --seed` berjalan sukses.
- `composer run ci:check` lulus 100%.
- Commit ke `main`, lalu buat branch `be` dan branch `fe` dari commit ini.
