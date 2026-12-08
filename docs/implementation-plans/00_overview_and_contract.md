# 00. Overview, Branching Strategy & Shared Contract (FE–BE)

Dokumen ini adalah kontrak bersama antara **Backend Developer (`branch: be`)** dan **Frontend Developer (`branch: fe`)** pada arsitektur monolith **Laravel 13 + Inertia.js v3 + Fortify + Wayfinder + React 19**.

---

## 1. Strategi Branching & Siklus Integrasi

1. **Step 0 dikerjakan di `main` terlebih dahulu** sebelum membuat branch `be` dan `fe`. Tujuannya agar migrasi DB, Enums, Models, Skeleton Routes/Controllers, hasil generate Wayfinder, dan TypeScript interfaces sudah tersedia di kedua branch.
2. Setelah Step 0 di-commit ke `main`:
    - BE Developer membuat branch `be` dari `main`.
    - FE Developer membuat branch `fe` dari `main`.
3. **Checkpoint Sinkronisasi**: Setiap selesai 1–2 step (minimal pada Checkpoint Step 1, Step 3, dan Step 5), masing-masing membuat **Pull Request ke `main`**, lalu melakukan `git pull origin main` (atau `rebase`) setelah kedua PR masuk.
4. **Quality Gate Wajib sebelum PR ke `main`**:
    ```bash
    composer run ci:check
    ```
    _(Menjalankan `npm run check`, `npm run types:check`, `pint --parallel --test`, `phpstan analyse`, dan `php artisan test`)._

---

## 2. Kepemilikan File (File Ownership)

| Area / Folder                                                                                                                 | Pemilik                 | Aturan                                                                                                           |
| :---------------------------------------------------------------------------------------------------------------------------- | :---------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `app/**`, `database/**`, `config/**`, `tests/**`, `routes/**`                                                                 | **BE Dev**              | Bebas menambah/mengubah controller, migration, service, job, policy, dan Pest test.                              |
| `resources/js/pages/**`, `resources/js/components/**`, `resources/js/layouts/**`, `resources/js/hooks/**`, `resources/css/**` | **FE Dev**              | Bebas membangun UI React, shadcn/ui, Kanban, Split-view PDF, grafik, dan tabel.                                  |
| `resources/js/actions/**`, `resources/js/routes/**`                                                                           | **Auto-generated (BE)** | Di-generate via `php artisan wayfinder:generate` setiap kali route/controller berubah. FE tidak mengedit manual. |
| `resources/js/types/**`                                                                                                       | **Kontrak Bersama**     | Didefinisikan di Step 0. Perubahan field wajib disepakati bersama dan di-PR ke `main`.                           |
| `composer.json`, `package.json`                                                                                               | **Koordinasi**          | Konfirmasi ke partner sebelum menambah dependency baru.                                                          |

---

## 3. Enum Baku (`app/Enums/` & `resources/js/types/hr.ts`)

| Enum               | Nilai Baku (String)                                                              |
| :----------------- | :------------------------------------------------------------------------------- |
| `UserRole`         | `'admin' \| 'hr_staff' \| 'management'`                                          |
| `JobStatus`        | `'open' \| 'closed' \| 'draft'`                                                  |
| `EmploymentType`   | `'full_time' \| 'part_time' \| 'contract' \| 'internship'`                       |
| `ExtractionStatus` | `'pending' \| 'processing' \| 'ready' \| 'failed'`                               |
| `ApplicationStage` | `'applied' \| 'screening' \| 'interview' \| 'offering' \| 'hired' \| 'rejected'` |
| `EmploymentStatus` | `'permanent' \| 'contract' \| 'probation' \| 'intern' \| 'resigned'`             |
| `AuditSource`      | `'web' \| 'telegram'`                                                            |
| `SyncStatus`       | `'pending' \| 'success' \| 'failed'`                                             |

---

## 4. Kontrak Route Inertia & Webhook

| Method & URI                                        | Controller & Action                          | Nama Route                        | Halaman Inertia (`resources/js/pages/...`)      | Akses Role             |
| :-------------------------------------------------- | :------------------------------------------- | :-------------------------------- | :---------------------------------------------- | :--------------------- |
| `GET /dashboard`                                    | `DashboardController@index`                  | `dashboard`                       | `dashboard`                                     | Semua role aktif       |
| `GET /users`                                        | `UserController@index`                       | `users.index`                     | `users/index`                                   | `admin`                |
| `POST /users`                                       | `UserController@store`                       | `users.store`                     | _(redirect back + flash)_                       | `admin`                |
| `PATCH /users/{user}`                               | `UserController@update`                      | `users.update`                    | _(redirect back + flash)_                       | `admin`                |
| `GET /jobs`                                         | `JobVacancyController@index`                 | `jobs.index`                      | `jobs/index`                                    | Semua role aktif       |
| `POST /jobs`                                        | `JobVacancyController@store`                 | `jobs.store`                      | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `GET /jobs/{job}`                                   | `JobVacancyController@show`                  | `jobs.show`                       | `jobs/show`                                     | Semua role aktif       |
| `PATCH /jobs/{job}`                                 | `JobVacancyController@update`                | `jobs.update`                     | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `POST /jobs/{job}/cv-upload`                        | `CandidateUploadController@store`            | `jobs.cv-upload`                  | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `GET /jobs/{job}/applications`                      | `ApplicationController@index`                | `jobs.applications.index`         | `jobs/applications`                             | Semua role aktif       |
| `PATCH /applications/{application}/stage`           | `ApplicationController@updateStage`          | `applications.stage.update`       | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `POST /applications/{application}/convert-employee` | `ApplicationController@convertToEmployee`    | `applications.convert-employee`   | _(redirect to `employees.index` + flash)_       | `admin`, `hr_staff`    |
| `GET /candidates/{candidate}`                       | `CandidateController@show`                   | `candidates.show`                 | `candidates/show`                               | Semua role aktif       |
| `PATCH /candidates/{candidate}`                     | `CandidateController@update`                 | `candidates.update`               | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `DELETE /candidates/{candidate}`                    | `CandidateController@destroy`                | `candidates.destroy`              | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `POST /candidates/{candidate}/reprocess`            | `CandidateController@reprocess`              | `candidates.reprocess`            | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `GET /candidates/{candidate}/cv-url`                | `CandidateController@cvUrl`                  | `candidates.cv-url`               | _(JSON `{ url: string, expires_at: string }`)_  | Semua role aktif       |
| `GET /employees`                                    | `EmployeeController@index`                   | `employees.index`                 | `employees/index`                               | Semua role aktif       |
| `POST /employees`                                   | `EmployeeController@store`                   | `employees.store`                 | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `PATCH /employees/{employee}`                       | `EmployeeController@update`                  | `employees.update`                | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `DELETE /employees/{employee}`                      | `EmployeeController@destroy`                 | `employees.destroy`               | _(redirect back + flash)_                       | `admin`, `hr_staff`    |
| `GET /integrations`                                 | `IntegrationController@index`                | `integrations.index`              | `integrations/index`                            | Semua role aktif       |
| `PUT /integrations/sheets`                          | `IntegrationController@updateSheets`         | `integrations.sheets.update`      | _(redirect back + flash)_                       | `admin`                |
| `POST /integrations/sheets/resync`                  | `IntegrationController@resyncSheets`         | `integrations.sheets.resync`      | _(redirect back + flash)_                       | `admin`                |
| `POST /integrations/telegram/link-code`             | `IntegrationController@generateTelegramCode` | `integrations.telegram.link-code` | _(redirect back / JSON `{ code, expires_at }`)_ | Semua role aktif       |
| `GET /audit-logs`                                   | `AuditLogController@index`                   | `audit-logs.index`                | `logs/audit`                                    | `admin`, `management`  |
| `GET /sync-logs`                                    | `SyncLogController@index`                    | `sync-logs.index`                 | `logs/sync`                                     | `admin`, `management`  |
| `POST /api/v1/webhooks/telegram`                    | `TelegramWebhookController@handle`           | `webhooks.telegram`               | _(JSON `200 OK`)_                               | Telegram Secret Header |

---

## 5. Kontrak Shared Props & TypeScript (`resources/js/types/`)

- **`HandleInertiaRequests` Shared Props**:
    - `auth.user`: `User` (`id: number`, `name`, `email`, `role: UserRole`, `is_active: boolean`, `email_verified_at`, `created_at`, `updated_at`)
    - `flash`: `{ success?: string; error?: string }`
- **`resources/js/types/hr.ts`**:
    - `JobVacancy`, `Candidate`, `Application`, `Employee`, `AuditLog`, `SyncLog`, `IntegrationSettings`, `DashboardSummary`, `PaginatedResponse<T>`.
- **Daftar Implementation Plan per Step**:
    1. [01_step0_foundation_and_contract.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/01_step0_foundation_and_contract.md)
    2. [02_step1_auth_rbac_users.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/02_step1_auth_rbac_users.md)
    3. [03_step2_jobs_and_applications.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/03_step2_jobs_and_applications.md)
    4. [04_step3_ats_cv_pdf_ai_matching.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/04_step3_ats_cv_pdf_ai_matching.md)
    5. [05_step4_employees_and_dashboard.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/05_step4_employees_and_dashboard.md)
    6. [06_step5_integrations_logs_telegram.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/06_step5_integrations_logs_telegram.md)
    7. [07_step6_integration_and_dod_verification.md](file:///D:/Project/Web%20Project/Private%20Web/AI-HR-Management-System/docs/implementation-plans/07_step6_integration_and_dod_verification.md)
