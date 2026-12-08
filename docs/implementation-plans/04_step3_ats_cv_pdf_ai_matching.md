# Step 3: ATS CV PDF Upload (R2), Hybrid Extraction, AI Matching & Split-View

**Tujuan**: Mengimplementasikan unggah CV PDF ke Cloudflare R2, ekstraksi teks lokal + fallback visual AI (`Nemotron Super 3.5 VL` + fallback `Gemini`), AI Candidate Matching skor 0–100, serta halaman split-view human-in-the-loop dengan `react-pdf`.

---

## Track Backend (`branch: be`)

1. **Upload CV PDF ke Cloudflare R2 (`CandidateUploadController@store`)**:
    - Otorisasi: hanya `admin` & `hr_staff` (`RateLimiter` diterapkan).
    - Validasi `UploadCvRequest`: `files` wajib array, min 1, **max 5 file per batch**; tiap file `mimes:pdf|max:5120` (khusus PDF, max 5 MB).
    - Untuk setiap file PDF:
        - Simpan ke R2 dengan key `cv/{job_vacancy_id}/{uuid}.pdf` (`Storage::disk('r2')->putFileAs(...)`).
        - Buat 1 record `Candidate` baru (`extraction_status: 'pending'`, `cv_storage_key`) + 1 record `Application` baru (`stage: 'applied'`). Tidak ada auto-merge by email.
        - Catat `AuditLog` (`action: upload_cv`).
        - Dispatch `ProcessCvExtractionJob($candidate->id, $application->id)`.
2. **AI Client Service (`app/Services/AiClientService.php`)**:
    - Memanggil endpoint OpenAI-compatible 9Router (`POST /chat/completions`) menggunakan `LLM_PRIMARY_MODEL` (`Nemotron Super 3.5 VL`).
    - Fallback otomatis ke `LLM_FALLBACK_MODEL` (`gemini-2.5-flash`) di 9Router, atau langsung ke `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` (`GEMINI_API_KEY`) jika timeout, HTTP 429, 5xx, atau gagal validasi skema JSON.
    - System prompt wajib menyertakan instruksi anti-prompt-injection (teks CV adalah data pasif).
3. **Jobs Ekstraksi & Matching (`$tries = 3`, `$backoff = [2, 4, 8]`)**:
    - **`ProcessCvExtractionJob`**:
        - Update `extraction_status = 'processing'`.
        - Unduh PDF sementara dari R2 ke `storage/app/temp/`.
        - Ekstrak teks lokal pakai `smalot/pdfparser`. Hitung jumlah halaman & karakter.
        - Jika rata-rata `< 100` karakter per halaman: render halaman PDF ke PNG 150 DPI menggunakan `Process::run(['pdftoppm', '-png', '-r', '150', $pdfPath, $outputPrefix])`, lalu kirim gambar base64 (`image_url`) ke `AiClientService` (mode vision). Jika cukup teks, kirim teks ke `AiClientService` (mode text) untuk distrukturkan ke JSON baku.
        - Validasi output JSON dengan `Validator` (`full_name`, `email`, `phone`, `education`, `experience`, `skills`, `certifications`).
        - Simpan ke `candidates` (`extraction_status = 'ready'`), hapus file temp, lalu dispatch `RunAiMatchingJob($application->id)`. Jika gagal total, set `extraction_status = 'failed'`.
    - **`RunAiMatchingJob`**:
        - Bandingkan profil kandidat vs `job_vacancies` (`must_have_skills`, `nice_to_have_skills`, `min_experience_years`, `description`).
        - Validasi JSON output (`ai_match_score` int 0–100, `ai_match_summary`, `matched_requirements`, `missing_requirements`).
        - Simpan ke `applications` (tanpa mengubah `stage` ke `Hired`/`Rejected`), lalu dispatch `SyncGoogleSheetsJob` untuk `candidate` & `application`.
4. **CandidateController (`show`, `update`, `destroy`, `reprocess`, `cvUrl`)**:
    - `show`: Kembalikan `candidate` beserta relasi `applications.jobVacancy` dan `employee` (jika sudah dikonversi).
    - `update`: HR/Admin mengedit field hasil ekstraksi + `hr_notes` pada `application`, catat `AuditLog`, dispatch `SyncGoogleSheetsJob`.
    - `destroy`: `SoftDeletes` kandidat, catat `AuditLog`.
    - `reprocess`: Reset `extraction_status = 'pending'`, dispatch ulang `ProcessCvExtractionJob`.
    - `cvUrl`: Generate presigned GET URL R2 berumur 5 menit (`Storage::disk('r2')->temporaryUrl($key, now()->addMinutes(5))`).
5. **Pest Tests (`tests/Feature/CvExtractionAndMatchingTest.php`)**:
    - Test upload validasi (tolak non-PDF/DOCX, tolak > 5 MB, tolak > 5 file/batch).
    - Test `ProcessCvExtractionJob` & `RunAiMatchingJob` dengan `Storage::fake('r2')` & `Http::fake()`, termasuk simulasi fallback model saat primary 429/500.

---

## Track Frontend (`branch: fe`)

1. **Modal Upload CV PDF (di `jobs/applications.tsx`)**:
    - Dropzone multi-file khusus `.pdf` (validasi client-side max 5 file & max 5 MB/file).
    - Kirim via Inertia `useForm` ke `CandidateUploadController.store(job.id)`.
2. **Polling Status Ekstraksi (`usePoll` Inertia v3)**:
    - Pada halaman `jobs/applications.tsx` dan `candidates/show.tsx`, aktifkan `usePoll(3000)` secara kondisional **hanya jika** ada kandidat berstatus `pending` atau `processing`, dan hentikan otomatis saat semua sudah `ready`/`failed`.
    - Tampilkan skeleton/spinner pada kartu yang masih `processing`, dan tombol "Proses Ulang" jika `failed`.
3. **Halaman Split-View Kandidat (`resources/js/pages/candidates/show.tsx`)**:
    - **Panel Kiri (Pratinjau CV Asli)**:
        - Ambil presigned URL dari `CandidateController.cvUrl(candidate.id)`.
        - Render PDF menggunakan `react-pdf` (`<Document>` + `<Page>`) lengkap dengan kontrol zoom, navigasi halaman, dan tombol Download PDF.
    - **Panel Kanan (Human-in-the-Loop & AI Matching)**:
        - Kartu **AI Match Score** (0–100), `ai_match_summary`, daftar `matched_requirements` (dengan bukti CV), dan `missing_requirements`.
        - Form edit hasil ekstraksi AI (`full_name`, `email`, `phone`, `skills_array`, `education_json`, `experience_json`, `certifications_json`, `hr_notes`) memakai `useForm` → `CandidateController.update()`.
        - Tombol **Proses Ulang AI** (`CandidateController.reprocess()`) dan **Arsipkan Kandidat** (`CandidateController.destroy()` dengan konfirmasi dialog).

---

## Acceptance Criteria & Checkpoint 2

- Upload PDF teks dan PDF scan/Canva berhasil diproses asinkron dan status UI otomatis berubah dari `Processing` ke `Ready`.
- Split-view `react-pdf` di kiri menampilkan PDF dari R2 presigned URL, dan HR dapat mengedit hasil ekstraksi di kanan.
- **Checkpoint**: PR `be` & `fe` ke `main`, lalu keduanya `pull` dari `main`.
