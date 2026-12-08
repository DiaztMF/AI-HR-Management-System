# Step 5: Integrasi Google Sheets, Audit/Sync Logs, & AI Telegram Bot

**Tujuan**: Menyinkronkan data satu arah ke 4 tab Google Sheets secara asinkron, menyediakan halaman Log Audit & Sync, dan mengaktifkan AI Telegram Bot terautentikasi dengan Tool Calling + konfirmasi inline dua langkah.

---

## Track Backend (`branch: be`)

1. **Google Sheets Service & Job (`app/Services/GoogleSheetsService.php`, `SyncGoogleSheetsJob`)**:
    - Autentikasi `google/apiclient` menggunakan `GOOGLE_SERVICE_ACCOUNT_JSON`.
    - Ambil `spreadsheet_id` dari `integration_settings` (`key = 'google_spreadsheet_id'`), fallback ke `config('services.google_sheets.spreadsheet_id')`.
    - Upsert pada 4 tab baku (`Employees`, `Jobs`, `Candidates`, `Applications`) berdasarkan kolom A `record_id` (UUID): cari baris `record_id` di kolom A; jika ada `update`, jika belum ada `append`.
    - `$tries = 3`, `$backoff = [2, 4, 8]`. Catat setiap hasil (`success` / `failed` + `error_message`) ke `sync_logs`.
    - Pastikan kegagalan sync **tidak** membatalkan transaksi database utama.
2. **IntegrationController, AuditLogController, SyncLogController**:
    - `IntegrationController@index`: Status koneksi Sheets (`spreadsheet_id`, `last_synced_at`), status tautan Telegram user saat ini (`is_linked`, `telegram_username`), dan kode aktif jika ada.
    - `IntegrationController@updateSheets`: Khusus `admin`; simpan `google_spreadsheet_id` ke `integration_settings` + catat `AuditLog`.
    - `IntegrationController@resyncSheets`: Khusus `admin`; dispatch batch `SyncGoogleSheetsJob` untuk seluruh data aktif.
    - `IntegrationController@generateTelegramCode`: Semua role aktif; buat kode 6 digit di `telegram_link_codes` (TTL 10 menit).
    - `AuditLogController@index` & `SyncLogController@index`: Khusus `admin` & `management`; paginated list dengan filter `source` (`web`/`telegram`), `entity_type`, `status`.
3. **AI Telegram Bot (`TelegramWebhookController` & `TelegramBotService`)**:
    - Middleware verifikasi wajib header `X-Telegram-Bot-Api-Secret-Token`.
    - Abaikan pesan selain `chat.type === 'private'`.
    - Perintah `/link KODE`: validasi `telegram_link_codes` (belum dipakai & belum expired), simpan ke `telegram_bindings`.
    - Cek `telegram_bindings` (`is_revoked = false`) & `user.is_active = true`. Jika tidak aktif, tolak dengan sopan.
    - Simpan **riwayat chat singkat per `telegram_user_id`** (maks 10 pesan terakhir, TTL 30 menit via `Cache`) untuk konteks pertanyaan lanjutan.
    - Definisikan OpenAI `tools`:
        - Read (`admin`, `hr_staff`, `management`): `get_employee_stats`, `get_recruitment_stats`, `search_employees`, `search_candidates`, `get_candidate_summary`.
        - Write (`admin`, `hr_staff` saja): `request_stage_update`. (Jika `management` meminta ubah data, bot menolak secara sopan).
    - **Disambiguasi & Konfirmasi 2 Langkah**:
        - Jika nama kandidat cocok > 1 orang, kirim pesan dengan tombol inline pilihan kandidat + posisi lowongan (`callback_data: select_app:{id}`).
        - Saat `request_stage_update` siap dieksekusi, simpan ke `telegram_pending_actions` (TTL 5 menit) dan kirim ringkasan aksi + tombol inline **"Konfirmasi"** & **"Batal"**.
        - Saat callback **"Konfirmasi"** ditekan dan belum expired: update `applications.stage`, catat `audit_logs` (`source: 'telegram'`), dispatch `SyncGoogleSheetsJob`, dan edit pesan Telegram menjadi status berhasil.
4. **Pest Tests (`tests/Feature/IntegrationAndTelegramTest.php`)**:
    - Test Google Sheets upsert & logging ke `sync_logs` (mock Google client).
    - Test Telegram webhook: tolak secret header salah (`401`/`403`), `/link KODE` berhasil, `management` ditolak saat minta ubah stage, `hr_staff` berhasil lewat 2-step confirmation dan tercatat di `audit_logs` dengan `source = 'telegram'`.

---

## Track Frontend (`branch: fe`)

1. **Halaman Integrasi (`resources/js/pages/integrations/index.tsx`)**:
    - **Kartu Google Sheets**:
        - Untuk `admin`: input `Spreadsheet ID` (`IntegrationController.updateSheets()`), panduan share Editor ke email Service Account & proteksi kolom A, serta tombol **"Sinkronisasi Ulang"** (`IntegrationController.resyncSheets()`).
        - Untuk `hr_staff` / `management`: tampilan read-only status koneksi Sheets.
    - **Kartu Telegram Bot**:
        - Status akun tertaut (`@username` jika sudah linked).
        - Tombol **"Buat Kode Verifikasi 6 Digit"** (`IntegrationController.generateTelegramCode()`) dengan tampilan kode besar + countdown timer 10 menit + instruksi kirim `/link KODE` ke bot.
2. **Halaman Audit Log (`resources/js/pages/logs/audit.tsx`)**:
    - Hanya dapat diakses `admin` & `management` (untuk `management`, tampilkan ringkasan sesuai matriks RBAC; untuk `admin`, tampilkan detail diff `before_json` vs `after_json` dalam modal/expandable row).
    - Filter `source` (`Web` / `Telegram`), `entity_type`, dan `action`.
3. **Halaman Sync Log (`resources/js/pages/logs/sync.tsx`)**:
    - Tabel riwayat sinkronisasi Google Sheets (`entity_type`, `operation`, `status` badge `Success`/`Failed`, `error_message`, `synced_at`).
