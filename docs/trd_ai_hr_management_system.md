# Technical Requirements Document (TRD): AI-Powered HR Management & Recruitment System

Versi: 1.3 (Prototipe - Laravel 13 + Inertia.js v3 + React 19)
Status: Siap implementasi
Lingkup: Arsitektur teknis monolith SPA berbasis Laravel 13 + Inertia.js v3 + Fortify + Wayfinder + React 19 (Vite, TypeScript), database Neon PostgreSQL, Cloudflare R2, integrasi OpenAI-compatible via 9Router (`Nemotron Super 3.5 VL` + fallback `Gemini`), Google Sheets, Telegram Bot, dan konfigurasi deployment prototipe.

## 1. Ringkasan arsitektur sistem

Seluruh komponen terhubung melalui satu aplikasi monolith Laravel 13 (PHP 8.3/8.4+) dengan antarmuka SPA React 19 melalui Inertia.js v3 dan Laravel Wayfinder. PostgreSQL di Neon bertindak sebagai sumber kebenaran tunggal (Single Source of Truth), Cloudflare R2 menyimpan file CV PDF secara private melalui Laravel Filesystem S3 driver, Google Sheets menerima sinkronisasi satu arah untuk pelaporan, dan Telegram Bot melayani akses percakapan terautentikasi melalui Webhook. Seluruh pemanggilan AI diarahkan melalui protokol OpenAI-compatible API (via 9Router) dengan `Nemotron Super 3.5 VL` sebagai model utama dan `Gemini` sebagai model fallback.

| Lapisan              | Teknologi utama                                                                                                                       | Fungsi                                                                                                |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------- |
| Frontend             | React 19 (Vite, TypeScript), Inertia.js v3, Laravel Wayfinder, Tailwind CSS v4, `shadcn/ui`                                           | Antarmuka SPA web HR, Management, dan Admin                                                           |
| Backend & AI Service | Laravel 13 (PHP 8.3/8.4+), Laravel Fortify, Eloquent ORM, Laravel Queue                                                               | Inertia Controllers, RBAC, ekstraksi CV PDF hybrid, AI Matching, Webhook Telegram, Background Jobs    |
| Database             | PostgreSQL 15+ (Neon Serverless) + `pgcrypto` + `pgvector`                                                                            | Penyimpanan data relasional, antrean job, audit log, sync log, dan embedding kandidat                 |
| Object Storage       | Cloudflare R2 (Private Bucket, S3-compatible via `league/flysystem-aws-s3-v3`)                                                        | Penyimpanan file CV (PDF) dengan akses presigned URL                                                  |
| AI Engine            | OpenAI-compatible HTTP / `openai-php/client` via 9Router; model utama `Nemotron Super 3.5 VL`, fallback `Gemini` (`gemini-2.5-flash`) | Structured Output ekstraksi CV, pembacaan visual CV scan, scoring matching, dan Tool Calling Telegram |
| Integrasi Eksternal  | Google Sheets API v4 (`google/apiclient`, Service Account), Telegram Bot API                                                          | Sinkronisasi laporan spreadsheet dan asisten chat interaktif                                          |

## 2. Database dan indexing (PostgreSQL di Neon)

### Engine, ekstensi, dan koneksi Neon di Laravel

- Engine: PostgreSQL 15+ di Neon (free tier dengan fitur database branching untuk development/testing), diakses melalui driver `pdo_pgsql`.
- Ekstensi wajib diaktifkan (PostgreSQL):
    - `pgcrypto` untuk `gen_random_uuid()`.
    - `pgvector` untuk kolom nullable `profile_embedding` (`vector(768)`), disiapkan untuk tahap lanjutan (pengisian embedding & semantic search belum aktif di prototipe; pencarian prototipe memakai GIN index + `ILIKE`).
- Strategi Primary Key:
    - Tabel `users` tetap memakai `bigint` (`$table->id()`) bawaan Fortify/Starter Kit.
    - Seluruh tabel domain baru (`job_vacancies`, `candidates`, `applications`, `employees`, `sync_logs`, `audit_logs`, `telegram_bindings`, `telegram_pending_actions`, `integration_settings`) memakai **UUID (`HasUuids`)**.
- Konfigurasi koneksi Neon:
    - Gunakan Pooled Connection String (`-pooler`) dengan `DB_SSLMODE=require` untuk runtime Laravel. Jika memakai PgBouncer transaction pooling di Neon, aktifkan `PDO::ATTR_EMULATE_PREPARES => true` pada konfigurasi `config/database.php`.
    - Gunakan Direct Connection String (`DB_DIRECT_URL`, non-pooler) saat menjalankan `php artisan migrate` agar DDL migrasi berjalan stabil.

### Strategi indexing

- B-Tree index pada seluruh foreign key (`job_vacancy_id`, `candidate_id`, `user_id`, `actor_user_id`), serta kolom filter utama (`stage`, `department`, `employment_status`, `is_active`).
- GIN index pada kolom `skills_array` (`TEXT[]`) dan kolom JSONB (`education_json`, `experience_json`) untuk mempercepat pencarian kandidat berdasarkan skill dari web maupun Telegram Bot.
- HNSW index pada kolom `profile_embedding` untuk pencarian kemiripan profil (tahap lanjutan).
- Unique constraint pada `users.email`, `employees.employee_code`, dan `telegram_bindings.telegram_user_id`.

### Daftar tabel inti

1. `users`: `id` (`bigint`), `name`, `email`, `password`, `role`, `is_active`, `created_at`, `updated_at`
2. `sessions`: Tabel bawaan Laravel untuk sesi login SPA Fortify
3. `jobs` & `failed_jobs`: Tabel antrean bawaan Laravel Queue (`QUEUE_CONNECTION=database`; tidak bentrok karena tabel lowongan memakai `job_vacancies`)
4. `telegram_bindings`: `id` (`UUID`), `user_id`, `telegram_user_id`, `telegram_username`, `verified_at`, `is_revoked`
5. `telegram_link_codes`: `code`, `user_id`, `expires_at`, `used_at`
6. `telegram_pending_actions`: `id` (`UUID`), `user_id`, `action_type`, `payload_json`, `status`, `expires_at`, `created_at`
7. `job_vacancies`: `id` (`UUID`), `title`, `department`, `location`, `employment_type`, `description`, `must_have_skills`, `nice_to_have_skills`, `min_experience_years`, `status`, `created_by`, `created_at`, `updated_at`
8. `candidates`: `id` (`UUID`), `full_name`, `email`, `phone`, `education_json`, `experience_json`, `skills_array`, `certifications_json`, `raw_cv_text`, `cv_storage_key`, `extraction_status`, `profile_embedding` (nullable), `created_at`, `updated_at`, `deleted_at`
9. `applications`: `id` (`UUID`), `job_vacancy_id`, `candidate_id`, `stage`, `ai_match_score`, `ai_match_summary`, `matched_requirements_json`, `missing_requirements_json`, `hr_notes`, `created_at`, `updated_at`
10. `employees`: `id` (`UUID`), `employee_code`, `candidate_id`, `full_name`, `email`, `phone`, `department`, `position`, `employment_status`, `join_date`, `is_active`, `created_at`, `updated_at`, `deleted_at`
11. `sync_logs`: `id` (`UUID`), `entity_type`, `entity_id`, `operation`, `status`, `error_message`, `synced_at`
12. `audit_logs`: `id` (`UUID`), `actor_user_id`, `source`, `action`, `entity_type`, `entity_id`, `before_json`, `after_json`, `created_at`
13. `integration_settings`: `id` (`UUID`), `key` (unik), `value`, `updated_by`, `created_at`, `updated_at`

## 3. Penyimpanan file (Cloudflare R2)

- Bucket: Satu private bucket (misalnya `hr-cv-files`) tanpa public access maupun custom public domain.
- Integrasi Laravel: Konfigurasikan disk `r2` di `config/filesystems.php` memakai driver `s3` (`composer require league/flysystem-aws-s3-v3`) dengan `endpoint` mengarah ke `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`, `region => 'auto'`, dan `use_path_style_endpoint => true`.
- Format dan batasan file: Validasi Laravel `mimes:pdf|max:5120` (khusus PDF, maksimal 5 MB per file, maksimal 5 file per batch unggah).
- Pola penamaan key: `cv/<job_vacancy_id>/<uuid>.pdf` menggunakan `Str::uuid()` agar aman dari path traversal dan bentrok nama file asli.
- Akses pratinjau CV: Setelah memvalidasi autentikasi dan role, backend membuat presigned GET URL berumur 5 menit menggunakan `Storage::disk('r2')->temporaryUrl($key, now()->addMinutes(5))` untuk dirender di frontend oleh `react-pdf`.
- Konfigurasi CORS di bucket R2: Izinkan method `GET` khusus untuk origin aplikasi web (`http://localhost:8000` saat development dan `APP_URL` saat produksi).

## 4. Spesifikasi backend (Laravel 13 + Inertia.js v3)

- Runtime & framework: PHP 8.3/8.4+ dengan Laravel 13, Laravel Fortify, Inertia.js v3 (`inertiajs/inertia-laravel`), dan Laravel Wayfinder (`laravel/wayfinder`).
- Akses database & migrasi: Eloquent ORM + Laravel Migrations (`php artisan migrate`).
- Validasi data: Laravel Form Request (`app/Http/Requests`) untuk seluruh input endpoint dan `Illuminate\Support\Facades\Validator` untuk memvalidasi struktur JSON output dari AI.
- Pemrosesan latar belakang (Laravel Queue):
    - Tahap prototipe: `QUEUE_CONNECTION=database` (memakai PostgreSQL Neon tanpa perlu server Redis tambahan) untuk `ProcessCvExtractionJob`, `RunAiMatchingJob`, dan `SyncGoogleSheetsJob`, dengan `$tries = 3` dan `$backoff = [2, 4, 8]`.
    - Jalur skala lanjut: Beralih ke Upstash Redis + Laravel Horizon.
- HTTP client: Laravel `Http` facade (`Illuminate\Support\Facades\Http` berbasis Guzzle) dengan konfigurasi timeout dan retry.

### Kontrak route web (Inertia + Wayfinder) dan webhook

| Grup             | Route utama                                                                                                                    | Deskripsi singkat                                                                   |
| :--------------- | :----------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| Auth (Fortify)   | `/login`, `/logout` (registrasi publik dinonaktifkan)                                                                          | Autentikasi sesi SPA Laravel Fortify                                                |
| Dashboard        | `GET /dashboard`                                                                                                               | Kartu KPI, funnel rekrutmen, distribusi departemen, 10 aktivitas terbaru            |
| Users (Admin)    | `GET/POST /users`, `PATCH /users/{user}`                                                                                       | Manajemen akun, role, dan status `is_active`                                        |
| Jobs             | `GET/POST /jobs`, `GET/PATCH /jobs/{job}`                                                                                      | Manajemen lowongan dan syarat penilaian AI                                          |
| Candidates & ATS | `POST /jobs/{job}/cv-upload`, `GET/PATCH/DELETE /candidates/{candidate}`, `GET /candidates/{candidate}/cv-url`                 | Unggah CV PDF ke R2, dispatch ekstraksi AI, edit manual, soft delete, presigned URL |
| Applications     | `GET /jobs/{job}/applications`, `PATCH /applications/{application}/stage`, `POST /applications/{application}/convert-employee` | Pipeline Kanban/tabel, pindah tahap, konversi `Hired` ke karyawan                   |
| Employees        | `GET/POST /employees`, `GET/PATCH/DELETE /employees/{employee}`                                                                | Direktori karyawan dengan filter dan soft delete (`SoftDeletes`)                    |
| Integrations     | `GET /integrations`, `PUT /integrations/sheets`, `POST /integrations/sheets/resync`, `POST /integrations/telegram/link-code`   | Konfigurasi Sheets (`integration_settings`), retry sync, dan kode tautan Telegram   |
| Logs             | `GET /audit-logs`, `GET /sync-logs`                                                                                            | Pemantauan audit trail dan riwayat sinkronisasi                                     |
| Webhook (API)    | `POST /api/v1/webhooks/telegram`                                                                                               | Endpoint stateless penerima update dan callback tombol inline Telegram              |

## 5. Spesifikasi frontend web (React 19 + Inertia.js v3 + Vite)

- Runtime & build tool: React 19, Vite, Node.js 20+, TypeScript (`strict: true`).
- Routing & navigasi: Inertia.js v3 (`<Link>`, `useForm`, `router`) + **Laravel Wayfinder** (`@/actions/` & `@/routes/`) untuk type-safe controller/route calls.
- Proteksi halaman & polling: Middleware autentikasi/role di Laravel + polling status ekstraksi CV (`Processing` ke `Ready`) menggunakan `usePoll` bawaan Inertia v3.
- UI & komponen inti:
    - Tailwind CSS v4 dan `shadcn/ui` untuk sistem desain komponen.
    - TanStack Table v8 untuk tabel karyawan, kandidat, dan log (filter, sortir, pagination).
    - `@dnd-kit` untuk tampilan Kanban board tahapan seleksi pelamar.
    - `react-pdf` (`pdf.js`) untuk pratinjau PDF di layout split-view halaman detail kandidat.
    - Recharts untuk grafik funnel rekrutmen dan distribusi karyawan per departemen.

## 6. Pipeline AI dan pemrosesan dokumen

### Client dan routing model (OpenAI-compatible via 9Router)

- Client di Laravel: Gunakan `openai-php/client` atau Laravel `Http::withToken(config('services.llm.api_key'))` yang memanggil endpoint OpenAI-compatible 9Router (`POST /chat/completions`), bukan SDK Anthropic/Claude.
- Model utama: `Nemotron Super 3.5 VL` (dikonfigurasi lewat `LLM_PRIMARY_MODEL`) untuk seluruh tugas ekstraksi CV, pembacaan visual CV scan, AI Candidate Matching, dan Tool Calling Telegram Bot.
- Model fallback: `Gemini` (`gemini-2.5-flash`, dikonfigurasi lewat `LLM_FALLBACK_MODEL`). Mekanisme fallback otomatis di dalam `AiClientService` aktif apabila pemanggilan ke model utama mengalami timeout, HTTP 429 (rate limit), error 5xx, atau gagal lolos validasi skema JSON Laravel Validator.
- Opsi direct fallback: Jika gateway 9Router sedang tidak dapat dijangkau, `AiClientService` dapat langsung beralih memanggil endpoint OpenAI-compatible Gemini (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`) memakai `GEMINI_API_KEY` dengan format payload yang tetap sama.

### Ekstraksi CV hybrid (teks lokal PDF + vision multimodal)

- Ekstraksi teks lokal di PHP:
    - PDF: `smalot/pdfparser` (pure PHP) atau `spatie/pdf-to-text` (memakai binary `pdftotext` dari `poppler-utils`).
- Ambang mode visual: Jika teks hasil ekstraksi lokal kurang dari 100 karakter per halaman (indikasi PDF hasil scan atau ekspor gambar Canva), backend merender tiap halaman PDF menjadi gambar PNG (150 DPI) menggunakan `pdftoppm -png -r 150` (`poppler-utils`) lewat Laravel `Process::run(...)` (atau ekstensi PHP `imagick`), lalu mengirimnya sebagai array `image_url` (base64) ke `Nemotron Super 3.5 VL` (atau fallback ke Gemini) tanpa engine OCR terpisah.
- Structured Outputs: Pemanggilan ekstraksi CV dan AI Matching memakai `response_format => ['type' => 'json_object']` disertai validasi ketat menggunakan Laravel Validator di backend.
- Tool Calling Telegram: Daftar fungsi backend didefinisikan dalam format `tools` standar OpenAI Chat Completions (`type: "function"`), sehingga kompatibel langsung antara model utama dan model fallback.
- Mitigasi prompt injection: System prompt secara eksplisit memperlakukan teks CV hanya sebagai data pasif dan mengabaikan instruksi apa pun yang tertulis di dalam dokumen kandidat.

## 7. Spesifikasi integrasi eksternal

### Google Sheets API v4

- Library: `google/apiclient` (Composer).
- Autentikasi: Google Service Account. File spreadsheet dibuat di akun Gmail personal lalu dibagikan (Share sebagai Editor) ke alamat email Service Account.
- Struktur sinkronisasi: Satu arah (PostgreSQL ke Sheets) pada 4 tab baku (`Employees`, `Jobs`, `Candidates`, `Applications`). Kolom A menyimpan `record_id` (UUID) dan dikunci menggunakan Protected Range.
- Mekanisme upsert & retry: Dijalankan oleh `SyncGoogleSheetsJob` (membaca Spreadsheet ID dari tabel `integration_settings`, dengan fallback `.env` `GOOGLE_SPREADSHEET_ID`). Job membaca kolom A untuk mencari indeks baris `record_id`; jika ada dilakukan `spreadsheets_values->update`, jika belum ada dilakukan `spreadsheets_values->append`. Jika gagal karena rate limit (HTTP 429), Laravel Queue otomatis melakukan retry 3 kali (`$backoff = [2, 4, 8]`) dan mencatat hasil ke tabel `sync_logs`.

### Telegram Bot API

- Library: Laravel `Http` facade langsung ke Telegram Bot API (`https://api.telegram.org/bot<TOKEN>/...`) atau package `nutgram/laravel`.
- Mekanisme penerimaan pesan: Webhook ke `POST /api/v1/webhooks/telegram` dengan middleware verifikasi wajib header `X-Telegram-Bot-Api-Secret-Token`.
- Pembatasan chat: Bot hanya memproses `chat.type === "private"` dari `telegram_user_id` yang terdaftar aktif di `telegram_bindings`.
- Tool Calling berbasis role:
    - Role baca (`management`, `hr_staff`, `admin`): `get_employee_stats`, `get_recruitment_stats`, `search_employees`, `search_candidates`, `get_candidate_summary`.
    - Role tulis (`hr_staff`, `admin`): Ditambah `request_stage_update`.
- Alur konteks, disambiguasi & konfirmasi dua langkah: Bot menyimpan riwayat percakapan singkat per `telegram_user_id` (maksimal 10 pesan terakhir ber-TTL via Cache/DB) untuk mendukung pertanyaan lanjutan. Jika nama kandidat cocok dengan lebih dari satu orang, bot mengirim tombol inline pilihan kandidat beserta lowongannya. Saat `request_stage_update` dipanggil, backend menyimpan rencana perubahan di `telegram_pending_actions` (TTL 5 menit) dan mengirim tombol inline "Konfirmasi" dan "Batal". Perubahan di PostgreSQL, pencatatan `audit_logs` (`source="telegram"`), dan dispatch `SyncGoogleSheetsJob` hanya dijalankan setelah callback "Konfirmasi" tervalidasi.

## 8. Keamanan dan autentikasi

- Autentikasi web: Laravel Fortify (session-based SPA auth dengan proteksi CSRF bawaan; registrasi publik dinonaktifkan).
- Password hashing: `Hash::make()` dengan driver `argon2id` atau `bcrypt` di `config/hashing.php`.
- Otorisasi RBAC: Menggunakan kolom `role` (Enum `admin`, `hr_staff`, `management`) dan `is_active` pada tabel `users` yang dikombinasikan dengan Laravel Policies dan custom middleware role (`role:admin,hr_staff`) pada setiap route dan setiap fungsi Tool Calling Telegram.
- Proteksi API: Rate limiting diterapkan memakai `RateLimiter::for(...)` bawaan Laravel pada endpoint login, unggah CV, dan webhook Telegram.

## 9. Environment variables (`.env`)

- `APP_ENV`, `APP_KEY`, `APP_URL`
- `DB_CONNECTION=pgsql`
- `DB_URL`: Pooled connection string Neon PostgreSQL
- `DB_DIRECT_URL`: Direct connection string Neon PostgreSQL (khusus `php artisan migrate`)
- `DB_SSLMODE=require`
- `QUEUE_CONNECTION=database`
- `FILESYSTEM_DISK=r2`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ENDPOINT`
- `LLM_BASE_URL`: Endpoint OpenAI-compatible 9Router (misalnya `https://.../v1`)
- `LLM_API_KEY`: API key 9Router
- `LLM_PRIMARY_MODEL`: Nama/ID model Nemotron Super 3.5 VL di 9Router
- `LLM_FALLBACK_MODEL`: Nama/ID model Gemini fallback di 9Router (misalnya `gemini-2.5-flash`)
- `GEMINI_API_KEY`: Opsional, untuk direct fallback ke endpoint OpenAI-compatible Google AI Studio jika 9Router down
- `GOOGLE_SERVICE_ACCOUNT_JSON`: String JSON (atau base64) credential Google Service Account
- `GOOGLE_SPREADSHEET_ID`: Fallback awal ID file Google Sheets target (dapat ditimpa lewat UI Pengaturan di tabel `integration_settings`)
- `TELEGRAM_BOT_TOKEN`: Token bot dari `@BotFather`
- `TELEGRAM_WEBHOOK_SECRET`: Secret token acak untuk validasi header webhook Telegram

## 10. Deployment prototipe

- Aplikasi Monolith (Laravel 13 + Inertia.js v3 + React Vite build): Deploy sebagai satu container Docker (PHP 8.3/8.4 + Nginx atau FrankenPHP) di Laravel Cloud, Render, Koyeb, atau Railway dengan paket sistem `poppler-utils` terpasang di `Dockerfile` untuk mendukung konversi PDF scan ke PNG. Jalankan worker `php artisan queue:work` (via Supervisor di container atau scheduler cron). Saat sesi demo langsung, Laravel juga bisa dijalankan lokal (`composer run dev` + `php artisan queue:work`) bersama `ngrok` untuk webhook Telegram.
- Database: Neon Serverless PostgreSQL (free tier, dengan database branching untuk pengembangan paralel).
- Object Storage: Cloudflare R2 (free tier 10 GB, egress gratis).
