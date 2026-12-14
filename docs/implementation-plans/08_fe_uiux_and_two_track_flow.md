# 08. Arsitektur 2 Jalur Web Flow & Rencana UI/UX Frontend (Kontrak Bersama FE–BE)

Dokumen ini menjadi kesepakatan bersama antara **Backend Developer (`branch: be`)** dan **Frontend Developer (`branch: fe`)** mengenai pemisahan jalur akses web, pengalaman per role (RBAC), dan struktur layar UI/UX **JMK Group (PT Jaya Mandiri Konstruksi) — AI-HR Management System**.

---

## 1. Kesepakatan Arsitektur 2 Jalur (0 Perubahan Backend)

Untuk menjaga keamanan data internal sekaligus tetap 100% selaras dengan PRD (`docs/prd_ai_hr_management_system.md`) dan kontrak route saat ini (`routes/web.php`), aplikasi dipisahkan secara tegas menjadi **2 jalur**:

### Jalur 1 — Eksternal: Visitor & Pelamar (`GET /`)

- **Halaman**: `welcome.tsx` — **Mini Company Profile JMK Group (PT Jaya Mandiri Konstruksi)**.
- **Audiens**: Klien, mitra, pengunjung umum, dan calon pelamar kerja (tanpa login).
- **Kebijakan Rekrutmen Publik (Opsi A + Pola 1 — Disepakati)**:
    - Menampilkan **Section Pengumuman Rekrutmen / Karir (_We Are Hiring_)** berisi daftar posisi terbuka; klik **"Kirim CV (PDF) ke HR"** membuka **Modal Panduan Lamar** (email `recruitment@jmkgroup.co.id` + _Salin Email_, format subjek otomatis per posisi + _Salin Subjek_, syarat PDF ≤ 5 MB, dan _Buka Aplikasi Email_).
    - **Tidak ada form lamar mandiri / upload CV publik** di Backend (sesuai ruang lingkup PRD: CV diterima HR lalu diunggah batch oleh HR Staff ke sistem ATS).
    - Fitur internal rahasia (Google Sheets Sync, AI Telegram Bot, Audit Log) **tidak diekspos** pada halaman publik.
- **Pintu Masuk Jalur Internal (Pola 1)**: Hero & Navbar 100% fokus pada visitor/pelamar; akses Admin/HR/Management melalui link teks halus **`Staff / HR Login →`** di Footer atau akses langsung ke `/login` (atau otomatis ke `/dashboard` bila sesi aktif).

### Jalur 2 — Internal: Tim Perusahaan (`GET /login` → Workspace RBAC)

- **Audiens**: Hanya akun internal resmi yang dibuat oleh Administrator (registrasi publik dinonaktifkan; diproteksi middleware `auth`, `verified`, `active`, dan `role`).
- **Tampilan**: Memakai **Dark Steel Navy Sidebar (`240px`)** berbasis 3 role dengan perilaku UI sebagai berikut:

| Role                          | Menu Sidebar yang Tampil                                                                                  | Perilaku UI                                                                                                                                                                                                        |
| :---------------------------- | :-------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Administrator (`admin`)**   | `Dashboard`, `Lowongan`, `Karyawan`, `Manajemen User`, `Integrasi`, `Audit Log`, `Sync Log`, `Pengaturan` | Akses penuh: CRUD seluruh data, konfigurasi Spreadsheet ID & Resync, lihat detail diff JSON `before_json`/`after_json` di Audit Log.                                                                               |
| **HR Staff (`hr_staff`)**     | `Dashboard`, `Lowongan`, `Karyawan`, `Integrasi`, `Pengaturan`                                            | Fokus operasional harian: CRUD lowongan, unggah batch CV PDF (maks 5 file, 5 MB), Kanban 6 tahap, Split-View CV PDF + AI Match, konversi _Hired → Karyawan_, tautkan Telegram sendiri (Google Sheets _read-only_). |
| **Management (`management`)** | `Dashboard`, `Lowongan`, `Karyawan`, `Integrasi`, `Audit Log`, `Sync Log`, `Pengaturan`                   | **Read-only monitoring**: seluruh tombol mutasi (Tambah, Edit, Arsip, Upload CV, Drag Kanban) disembunyikan/dinonaktifkan; dapat memantau ringkasan Audit/Sync Log dan menautkan Telegram sendiri.                 |

---

## 2. Alur End-to-End (Pelamar → Karyawan)

```mermaid
flowchart LR
    V["Visitor / Pelamar di / (Company Profile)"] -->|"Lihat Pengumuman Karir → Kirim CV PDF ke HR"| HR["HR Staff Login (/login)"]
    HR -->|"auth + verified + active"| D["/dashboard (KPI, Funnel, Dept, Recent Logs)"]
    D --> J["/jobs (Daftar Lowongan)"]
    J --> JA["/jobs/{job}/applications (Kanban 6 Tahap & Tabel)"]
    JA -->|"Modal Dropzone (max 5 PDF)"| UP["POST /jobs/{job}/cv-upload → AI Extract & Match (usePoll)"]
    JA -->|"Klik Kandidat"| CS["/candidates/{id} (Split-View PDF + AI Review)"]
    JA -->|"Stage = Hired → Konversi ↗"| E["/employees (Direktori Karyawan)"]
    D --> U["/users (Admin Only)"]
    D --> I["/integrations (Sheets + Telegram Link 6-Digit)"]
    D --> L["/audit-logs & /sync-logs (Admin & Management)"]
```

---

## 3. Struktur Layar UI/UX & Kontrak Route FE

Seluruh layar dirancang lebih dulu di FigCraft sebelum implementasi React/Inertia di branch `fe`:

### Page 1 — Portal Masuk (Jalur Eksternal & Auth)

1. **`welcome` (`GET /`)**: Mini Company Profile JMK Group (9 section editorial anti-monoton: Hero, Profil & 4-Col KPI, Asymmetric Bento Lini Bisnis, Pengumuman Karir _We Are Hiring_, Proyek Unggulan, SDM & Budaya K3, Snapshot Skala Bisnis, Timeline Sejarah, dan Corporate Footer).
2. **`auth/login` (`GET /login`)**: Split-Screen 50/50 — panel kiri fotografi konstruksi + logo vector transparan JMK Group + kutipan brand; panel kanan form login Fortify bersih dengan catatan akses khusus internal.

### Page 2 — Core Workspace (Jalur Internal)

3. **`dashboard` (`GET /dashboard`)**: 4 KPI Stat Cards (`DashboardSummary`), grafik Recruitment Funnel (6 tahap) & Distribusi Karyawan per Departemen (`Recharts`), serta tabel 10 Aktivitas Terbaru dengan pembeda sumber `Web App` vs `Telegram Bot`.
4. **`jobs/index` & `jobs/show` (`GET /jobs`, `GET /jobs/{job}`)**: Filter bar horizontal, DataTable lowongan (`PaginatedResponse<JobVacancy>`), skill pills wajib/opsional, dan header tab terpadu menuju Pipeline Pelamar.
5. **`employees/index` (`GET /employees`) & `users/index` (`GET /users`)**: Direktori karyawan (NIP, departemen, status kerja, tambah/edit/arsip soft-delete) dan manajemen akun/role (khusus Admin).

### Page 3 — Signature ATS, Split-View CV & Integrasi

6. **`jobs/applications` (`GET /jobs/{job}/applications`)**: Header lowongan dengan tab `[ Ringkasan Lowongan | Pipeline Pelamar ]`, toggle `[ Kanban | Tabel ]`, tombol aksen **`Unggah CV (AI)`**, Kanban 6 kolom (`applied` → `rejected`) dengan polling kondisional `usePoll(3000)` saat status `pending`/`processing`, dan tombol **`Konversi ke Karyawan ↗`** pada tahap `hired`.
7. **`candidates/show` (`GET /candidates/{candidate}`)**: Split-View 50/50 — panel kiri pratinjau PDF CV asli (`react-pdf` dari presigned URL `candidates.cv-url`), panel kanan kartu Skor AI (`0–100`), daftar _Matched_ vs _Missing Requirements_, ubah tahap, form edit _Human-in-the-Loop_, serta tombol `Proses Ulang AI` & `Arsipkan`.
8. **`integrations/index` (`GET /integrations`), `logs/audit` (`GET /audit-logs`), & `logs/sync` (`GET /sync-logs`)**: Kartu konfigurasi Google Sheets (4 tab baku + Resync untuk Admin), kartu AI Telegram Bot (generator kode 6 digit TTL 10 menit + countdown), serta tabel Audit Log & Sync Log.
