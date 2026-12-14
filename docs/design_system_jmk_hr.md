# Design System & Color Palette — JMK Group AI-HR Management System

Dokumen ini adalah acuan visual dan token desain resmi untuk seluruh pengembangan Frontend pada branch `fe` (**Laravel 13 + Inertia v3 + React 19 + Tailwind CSS v4 + shadcn/ui**).

- **Sumber Visual FigCraft**: `Asset/jmk-hr-design-system.figcraft` (2 halaman: `01 Foundations` & `02 HR Domain & Components`, 78 Variables `Primitives` + `Semantic` Light/Dark, 10 Text Styles, 36 Reusable Components)
- **Identitas Brand**: **JMK GROUP — PT Jaya Mandiri Konstruksi** (`Asset/JMK Group Logo.webp`, `Asset/Gemini_Generated_Image_n0yrrfn0yrrfn0yr.jpg`)
- **Kontrak Domain**: `resources/js/types/hr.ts`
- **Target CSS**: `resources/css/app.css` & `resources/views/app.blade.php`

---

## 1. Identitas Brand & Prinsip Visual

Desain antarmuka AI-HR Management System menerjemahkan filosofi arsitektural **JMK Group**:

| Elemen Filosofi                                                     | Makna Brand              | Penerapan di UI Web                                                                                                                                             |
| :------------------------------------------------------------------ | :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Deep Steel Navy (`#0F1E2E`)**                                     | Kekuatan & Wibawa        | Sidebar korporat, tombol primer (Light Mode), heading, dan struktur utama.                                                                                      |
| **Bright Architectural Orange (`#F97316` / `#FB923C` / `#EA580C`)** | Energi & Inovasi         | Indikator aktif sidebar, focus ring input, CTA aksen, panah diagonal `↗`, sorotan fitur AI (CV Scanner & Match) — selaras dengan bilah 45° logo asli JMK Group. |
| **Balok Fondasi & Pita Baja**                                       | Tegas & Terstruktur      | Grid kelipatan `4px/8px`, border radius tegas (`8px` / `0.5rem`), garis batas tipis yang presisi.                                                               |
| **Ruang Negatif**                                                   | Efisiensi & Konektivitas | Whitespace lega pada tabel, Kanban, dan split-view CV PDF agar nyaman dipindai HR setiap hari.                                                                  |

### Aturan Aset Logo

- **Full Lockup** (`JMK Group Logo.webp`): digunakan pada halaman Login dan Welcome/Header besar.
- **Monogram / Ikon** (`app-logo-icon.tsx`): digunakan pada sidebar dalam mode collapsed dan favicon.
- **Kontras Aksen Amber**: Di atas latar Architectural Amber (`#D97706` / `#F59E0B`), **selalu gunakan teks gelap `#0F1E2E` atau `#09131D`** (rasio kontras ≥ `5.2:1`, lolos WCAG AA) — hindari teks putih di atas `#D97706` untuk teks ukuran kecil.

---

## 2. Color Palette (Primitives)

### 2.1 Brand Primary — Deep Steel Navy

| Token            | HEX           | OKLCH (approx.)                | Penggunaan Utama                           |
| :--------------- | :------------ | :----------------------------- | :----------------------------------------- |
| `navy-50`        | `#F0F4F8`     | `oklch(0.967 0.008 247.9)`     | Badge skill, subtle hover tint             |
| `navy-100`       | `#D9E2EC`     | `oklch(0.908 0.019 248.2)`     | Subtle surface highlight                   |
| `navy-200`       | `#BCCCDC`     | `oklch(0.834 0.031 247.8)`     | Border badge permanent                     |
| `navy-300`       | `#9FB3C8`     | `oklch(0.757 0.042 248.1)`     | Disabled dark icon                         |
| `navy-400`       | `#829AB1`     | `oklch(0.677 0.049 247.9)`     | Secondary dark label                       |
| `navy-500`       | `#627D98`     | `oklch(0.583 0.056 248.0)`     | Muted icon / secondary stroke              |
| `navy-600`       | `#486581`     | `oklch(0.497 0.059 248.2)`     | `chart-4` (Steel Slate)                    |
| `navy-700`       | `#334E68`     | `oklch(0.415 0.056 248.4)`     | Dark input border                          |
| `navy-800`       | `#1E354D`     | `oklch(0.324 0.052 248.6)`     | Sidebar active hover / dark border         |
| **`navy-900` ★** | **`#0F1E2E`** | **`oklch(0.232 0.040 248.8)`** | **Brand Core — Primary, Sidebar, Heading** |
| `navy-950`       | `#09131D`     | `oklch(0.176 0.029 248.5)`     | Dark Mode page background                  |

### 2.2 Brand Accent — Architectural Amber

| Token             | HEX           | OKLCH (approx.)               | Penggunaan Utama                               |
| :---------------- | :------------ | :---------------------------- | :--------------------------------------------- |
| `amber-50`        | `#FFFBEB`     | `oklch(0.987 0.022 95.3)`     | KPI highlight card, badge interview/processing |
| `amber-100`       | `#FEF3C7`     | `oklch(0.962 0.059 95.6)`     | Light `--accent` surface                       |
| `amber-200`       | `#FDE68A`     | `oklch(0.924 0.120 95.7)`     | Border badge interview/warning                 |
| `amber-300`       | `#FCD34D`     | `oklch(0.879 0.169 91.6)`     | Soft amber highlight                           |
| `amber-400`       | `#FBBF24`     | `oklch(0.828 0.189 84.4)`     | Dark mode accent foreground                    |
| `amber-500`       | `#F59E0B`     | `oklch(0.769 0.188 70.1)`     | Dark mode `--primary`, `--ring`, `chart-2`     |
| **`amber-600` ★** | **`#D97706`** | **`oklch(0.666 0.179 58.3)`** | **Brand Accent — Ring, CTA Aksen, Indicator**  |
| `amber-700`       | `#B45309`     | `oklch(0.555 0.163 49.0)`     | Teks amber WCAG AA di atas latar terang        |
| `amber-800`       | `#92400E`     | `oklch(0.473 0.137 46.2)`     | Light `--accent-foreground`                    |
| `amber-900`       | `#78350F`     | `oklch(0.414 0.112 45.9)`     | Deep amber border                              |
| `amber-950`       | `#451A03`     | `oklch(0.279 0.077 45.6)`     | Deep dark amber tint                           |

### 2.3 Cool Steel Neutrals (Slate)

| Token       | HEX       | Penggunaan                                       |
| :---------- | :-------- | :----------------------------------------------- |
| `white`     | `#FFFFFF` | Card, modal, popover (Light Mode)                |
| `slate-50`  | `#F8FAFC` | Page background (Light Mode)                     |
| `slate-100` | `#F1F5F9` | Secondary button, muted background, table header |
| `slate-200` | `#E2E8F0` | Card border, divider (Light Mode)                |
| `slate-300` | `#CBD5E1` | Input border (Light Mode)                        |
| `slate-400` | `#94A3B8` | Muted text (Dark Mode), placeholder              |
| `slate-500` | `#64748B` | Secondary icon, subtle caption                   |
| `slate-600` | `#475569` | Muted foreground (Light Mode) — lolos WCAG AA    |
| `slate-700` | `#334155` | Body text sekunder (Light Mode)                  |
| `slate-800` | `#1E293B` | Elevated dark surface                            |

---

## 3. Mapping CSS Variables (`resources/css/app.css`)

Token di bawah ini cocok 1-ke-1 dengan blok `@theme`, `:root`, dan `.dark` pada `resources/css/app.css`. Sidebar menggunakan **Dark Steel Navy (`#0F1E2E`)** di Light Mode agar identitas JMK Group tampil tegas dan konsisten.

```css
:root {
    --background: oklch(0.984 0.003 247.858); /* #F8FAFC */
    --foreground: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --card: oklch(1 0 0); /* #FFFFFF */
    --card-foreground: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --popover: oklch(1 0 0); /* #FFFFFF */
    --popover-foreground: oklch(0.232 0.04 248.8); /* #0F1E2E */

    --primary: oklch(0.232 0.04 248.8); /* #0F1E2E Deep Steel Navy */
    --primary-foreground: oklch(1 0 0); /* #FFFFFF */
    --secondary: oklch(0.968 0.007 247.896); /* #F1F5F9 */
    --secondary-foreground: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --muted: oklch(0.968 0.007 247.896); /* #F1F5F9 */
    --muted-foreground: oklch(0.446 0.043 257.281); /* #475569 */
    --accent: oklch(0.962 0.059 95.617); /* #FEF3C7 */
    --accent-foreground: oklch(0.473 0.137 46.201); /* #92400E */
    --destructive: oklch(0.577 0.245 27.325); /* #DC2626 */
    --destructive-foreground: oklch(1 0 0); /* #FFFFFF */

    --border: oklch(0.929 0.013 255.508); /* #E2E8F0 */
    --input: oklch(0.869 0.022 252.894); /* #CBD5E1 */
    --ring: oklch(0.666 0.179 58.318); /* #D97706 Architectural Amber */

    --chart-1: oklch(0.232 0.04 248.8); /* #0F1E2E Steel Navy */
    --chart-2: oklch(0.666 0.179 58.318); /* #D97706 Arch. Amber */
    --chart-3: oklch(0.6 0.118 184.704); /* #0D9488 Structural Teal */
    --chart-4: oklch(0.497 0.059 248.2); /* #486581 Steel Slate */
    --chart-5: oklch(0.588 0.158 241.966); /* #0284C7 Cobalt Sky */

    --radius: 0.5rem; /* 8px — tegas & arsitektural */

    /* Dark Steel Navy Sidebar (Light Mode) */
    --sidebar: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --sidebar-foreground: oklch(0.929 0.013 255.508); /* #E2E8F0 */
    --sidebar-primary: oklch(0.666 0.179 58.318); /* #D97706 */
    --sidebar-primary-foreground: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --sidebar-accent: oklch(0.324 0.052 248.6); /* #1E354D */
    --sidebar-accent-foreground: oklch(1 0 0); /* #FFFFFF */
    --sidebar-border: oklch(0.324 0.052 248.6); /* #1E354D */
    --sidebar-ring: oklch(0.666 0.179 58.318); /* #D97706 */
}

.dark {
    --background: oklch(0.176 0.029 248.5); /* #09131D */
    --foreground: oklch(0.968 0.007 247.896); /* #F1F5F9 */
    --card: oklch(0.232 0.04 248.8); /* #0F1E2E */
    --card-foreground: oklch(0.968 0.007 247.896); /* #F1F5F9 */
    --popover: oklch(0.268 0.046 248.6); /* #15263A */
    --popover-foreground: oklch(0.968 0.007 247.896); /* #F1F5F9 */

    --primary: oklch(0.769 0.188 70.08); /* #F59E0B Amber Highlight */
    --primary-foreground: oklch(0.176 0.029 248.5); /* #09131D */
    --secondary: oklch(0.324 0.052 248.6); /* #1E354D */
    --secondary-foreground: oklch(0.968 0.007 247.9); /* #F1F5F9 */
    --muted: oklch(0.279 0.045 248.5); /* #16293D */
    --muted-foreground: oklch(0.704 0.04 256.788); /* #94A3B8 */
    --accent: oklch(0.275 0.032 70); /* #2A2318 */
    --accent-foreground: oklch(0.828 0.189 84.429); /* #FBBF24 */
    --destructive: oklch(0.637 0.237 25.331); /* #EF4444 */
    --destructive-foreground: oklch(1 0 0); /* #FFFFFF */

    --border: oklch(0.324 0.052 248.6); /* #1E354D */
    --input: oklch(0.415 0.056 248.4); /* #334E68 */
    --ring: oklch(0.769 0.188 70.08); /* #F59E0B */

    --chart-1: oklch(0.707 0.165 254.624); /* #60A5FA */
    --chart-2: oklch(0.769 0.188 70.08); /* #F59E0B */
    --chart-3: oklch(0.777 0.152 181.912); /* #2DD4BF */
    --chart-4: oklch(0.704 0.04 256.788); /* #94A3B8 */
    --chart-5: oklch(0.746 0.16 232.661); /* #38BDF8 */

    --sidebar: oklch(0.14 0.024 248.5); /* #060D14 */
    --sidebar-foreground: oklch(0.929 0.013 255.508); /* #E2E8F0 */
    --sidebar-primary: oklch(0.769 0.188 70.08); /* #F59E0B */
    --sidebar-primary-foreground: oklch(0.176 0.029 248.5); /* #09131D */
    --sidebar-accent: oklch(0.279 0.045 248.5); /* #16293D */
    --sidebar-accent-foreground: oklch(0.984 0.003 247.858); /* #F8FAFC */
    --sidebar-border: oklch(0.324 0.052 248.6); /* #1E354D */
    --sidebar-ring: oklch(0.769 0.188 70.08); /* #F59E0B */
}
```

> **Catatan `app.blade.php`**: Perbarui inline anti-flicker background pada `resources/views/app.blade.php` menjadi `oklch(0.984 0.003 247.858)` untuk `html` dan `oklch(0.176 0.029 248.500)` untuk `html.dark`.

---

## 4. Semantic & HR Domain Status Tokens (`resources/js/types/hr.ts`)

Seluruh label UI menggunakan **Bahasa Indonesia** sebagai tampilan utama, dipetakan 1-ke-1 ke enum backend.

### 4.1 `ApplicationStage` (Kanban & Tabel Pelamar)

| Enum Value  | Label UI  | Light (`bg` / `border` / `text`)  | Dark (Tailwind Utility)                                 |
| :---------- | :-------- | :-------------------------------- | :------------------------------------------------------ |
| `applied`   | Melamar   | `#F1F5F9` / `#CBD5E1` / `#334155` | `bg-slate-800/70 border-slate-700 text-slate-200`       |
| `screening` | Screening | `#F0F9FF` / `#BAE6FD` / `#0369A1` | `bg-sky-950/60 border-sky-800 text-sky-300`             |
| `interview` | Wawancara | `#FFFBEB` / `#FDE68A` / `#B45309` | `bg-amber-950/60 border-amber-800 text-amber-300`       |
| `offering`  | Penawaran | `#F5F3FF` / `#DDD6FE` / `#6D28D9` | `bg-violet-950/60 border-violet-800 text-violet-300`    |
| `hired`     | Diterima  | `#ECFDF5` / `#A7F3D0` / `#047857` | `bg-emerald-950/60 border-emerald-800 text-emerald-300` |
| `rejected`  | Ditolak   | `#FFF1F2` / `#FECDD3` / `#BE123C` | `bg-rose-950/60 border-rose-800 text-rose-300`          |

### 4.2 `JobStatus` (Status Lowongan)

| Enum Value | Label UI | Light (`bg` / `border` / `text`)  | Dark (Tailwind Utility)                                 |
| :--------- | :------- | :-------------------------------- | :------------------------------------------------------ |
| `open`     | Terbuka  | `#ECFDF5` / `#A7F3D0` / `#047857` | `bg-emerald-950/60 border-emerald-800 text-emerald-300` |
| `draft`    | Draf     | `#F1F5F9` / `#CBD5E1` / `#475569` | `bg-slate-800/70 border-slate-700 text-slate-300`       |
| `closed`   | Ditutup  | `#E2E8F0` / `#94A3B8` / `#334155` | `bg-slate-800 border-slate-600 text-slate-400`          |

### 4.3 `ExtractionStatus` (ATS CV Scanner) & `SyncStatus` (Google Sheets)

| Enum Value          | Label UI        | Light (`bg` / `border` / `text`)  | Perilaku UI                                   |
| :------------------ | :-------------- | :-------------------------------- | :-------------------------------------------- |
| `pending`           | Menunggu        | `#F1F5F9` / `#CBD5E1` / `#475569` | Ikon jam statis                               |
| `processing`        | Memproses       | `#FFFBEB` / `#FDE68A` / `#B45309` | Indikator pulse / spinner aktif               |
| `ready` / `success` | Siap / Berhasil | `#ECFDF5` / `#A7F3D0` / `#047857` | Ikon centang                                  |
| `failed`            | Gagal           | `#FFF1F2` / `#FECDD3` / `#BE123C` | Tampilkan tombol "Proses Ulang" / pesan error |

### 4.4 `EmploymentStatus` (Direktori Karyawan)

| Enum Value  | Label UI  | Light (`bg` / `border` / `text`)  |
| :---------- | :-------- | :-------------------------------- |
| `permanent` | Tetap     | `#F0F4F8` / `#BCCCDC` / `#0F1E2E` |
| `contract`  | Kontrak   | `#FFFBEB` / `#FDE68A` / `#B45309` |
| `probation` | Probation | `#F0F9FF` / `#BAE6FD` / `#0369A1` |
| `intern`    | Magang    | `#F5F3FF` / `#DDD6FE` / `#6D28D9` |
| `resigned`  | Resign    | `#FFF1F2` / `#FECDD3` / `#BE123C` |

### 4.5 `AI Match Score` & `AuditSource`

| Kategori                | Rentang / Nilai | Label UI             | Warna                                       |
| :---------------------- | :-------------- | :------------------- | :------------------------------------------ |
| AI Score High           | `80 – 100`      | `★ XX% Sangat Cocok` | Emerald (`#ECFDF5` / `#10B981` / `#047857`) |
| AI Score Medium         | `60 – 79`       | `● XX% Cukup Cocok`  | Amber (`#FFFBEB` / `#D97706` / `#B45309`)   |
| AI Score Low            | `0 – 59`        | `▲ XX% Kurang Cocok` | Rose (`#FFF1F2` / `#F43F5E` / `#BE123C`)    |
| `AuditSource: web`      | `web`           | `Web App`            | Deep Steel Navy (`#0F1E2E`, teks `#FFFFFF`) |
| `AuditSource: telegram` | `telegram`      | `Telegram Bot`       | Cobalt Sky (`#0284C7`, teks `#FFFFFF`)      |

---

## 5. Typography, Spacing & Radius

### 5.1 Font Stack

- **Primary UI Font**: `'Instrument Sans', ui-sans-serif, system-ui, sans-serif` (aktif melalui `@fonts` di `app.blade.php`).
- **Editorial Display Font (Halaman Publik)**: `'Newsreader', Georgia, serif` (`.font-editorial` untuk H1/H2 editorial pada `welcome.tsx`).
- **Angka & Kode (`tabular-nums`)**: Wajib menggunakan utility `tabular-nums` pada angka KPI Dashboard, skor AI (`88%`), tanggal, dan NIP karyawan (`EMP-2026-0042`) agar kolom tabel dan kartu sejajar presisi.

### 5.2 Type Scale

| Role           | Size / Line-Height                    | Weight         | Penggunaan                                      |
| :------------- | :------------------------------------ | :------------- | :---------------------------------------------- |
| `Heading/H1`   | `28px / 36px` (`text-2xl`–`text-3xl`) | `700 Bold`     | Judul halaman utama                             |
| `Heading/H2`   | `22px / 30px` (`text-xl`)             | `700 Bold`     | Judul section / panel                           |
| `Heading/H3`   | `18px / 26px` (`text-lg`)             | `600 SemiBold` | Judul card, modal, drawer                       |
| `Heading/H4`   | `15px / 22px` (`text-[15px]`)         | `600 SemiBold` | Sub-judul grup form / kolom Kanban              |
| `Body/Default` | `14px / 20px` (`text-sm`)             | `400 Regular`  | Isi tabel, deskripsi lowongan, catatan HR       |
| `Body/Small`   | `13px / 18px` (`text-[13px]`)         | `400 Regular`  | Metadata kandidat, subtitle, timestamp          |
| `UI/Label`     | `12px / 16px` (`text-xs`)             | `600 SemiBold` | Label form, header kolom tabel                  |
| `UI/Badge`     | `11px / 14px` (`text-[11px]`)         | `700 Bold`     | Pill status, skor AI, skill tag                 |
| `UI/KPI-Value` | `28px / 34px` (`text-3xl`)            | `700 Bold`     | Nilai metrik utama di KPI Card (`tabular-nums`) |

### 5.3 Spacing & Radius

- **Base Grid**: `4px` (ritme standar: `4px` micro, `8px` rapat, `12px` form gap, `16px` card padding, `24px` section gap, `32px` page padding).
- **Border Radius (`--radius: 0.5rem` / `8px`)**:
    - `rounded-sm` (`4px`): skill tag, indikator garis aktif sidebar.
    - `rounded-md` (`6px`): button, input, select, AI score pill.
    - `rounded-lg` (`8px` ★): card, KPI stat card, Kanban card, alert.
    - `rounded-xl` (`12px`): modal dialog, banner halaman, container utama.
    - `rounded-full`: status badge pill, avatar.

---

## 6. Pola Komponen & Layout Utama FE

1. **App Shell & Role-Based Sidebar**:
    - Sidebar menggunakan latar **Deep Steel Navy (`#0F1E2E`)** dengan garis vertikal **Architectural Amber (`#D97706`)** lebar `3px` di sisi kiri menu aktif.
    - Menu dirender sesuai `auth.user.role`: `admin` (semua menu), `hr_staff` (tanpa Users & Audit/Sync Logs), `management` (read-only Dashboard, Jobs, Employees, Audit/Sync Logs).
2. **Dashboard KPI Cards & Recharts**:
    - 4 kartu KPI sejajar di baris atas; kartu **Wawancara & Penawaran** diberi aksen tipis `amber-50` + border `amber-200` sebagai perhatian prioritas HR.
    - Grafik menggunakan variabel CSS `var(--chart-1)` s/d `var(--chart-5)` agar otomatis adaptif Light/Dark.
3. **DataTable (`@tanstack/react-table`)**:
    - Header tabel menggunakan `bg-muted/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground`.
    - Baris padat nyaman (`py-3 px-4`), hover lembut, dan pagination konsisten dengan kontrak `PaginatedResponse<T>`.
4. **Kanban Pipeline (`@dnd-kit`)**:
    - 6 kolom sesuai urutan `ApplicationStage`. Setiap kartu menampilkan nama kandidat, badge AI Match Score, ringkasan pengalaman, dan maksimal 3 skill pill (`navy-50`).
5. **Split-View Kandidat (`react-pdf`)**:
    - Desktop 2 kolom (`50% / 50%`): sisi kiri pratinjau PDF CV asli (melalui endpoint `candidates.cv-url`), sisi kanan skor AI Matching (`matched_requirements_json` vs `missing_requirements_json`) dan form verifikasi human-in-the-loop.
6. **Loading, Empty & Feedback States**:
    - Inertia v3 deferred props wajib memakai pulsing `Skeleton` sesuai bentuk komponen.
    - Flash message (`flash.success` / `flash.error`) ditampilkan via `sonner` toast melalui `use-flash-toast.ts`.

---

## 7. Standar Polish UI/UX, Micro-Interaction & Edge-Case States

Standar kualitas tambahan yang wajib diterapkan saat implementasi kode FE pada `branch: fe`:

1. **Company Profile (`/` — Pola 1: 100% Visitor & Pelamar)**:
    - Hero & Navbar tidak menampilkan tombol login internal; seluruh CTA diarahkan ke eksplorasi profil dan **Pengumuman Karir (_We Are Hiring_)**.
    - Tombol **"Kirim CV (PDF) ke HR"** membuka **Modal Panduan Lamar** (email `recruitment@jmkgroup.co.id` + tombol _Salin Email_, format subjek otomatis per posisi + tombol _Salin Subjek_, ketentuan PDF ≤ 5 MB, dan tombol _Buka Aplikasi Email_).
    - Pintu masuk Admin/HR/Management ditempatkan secara halus pada Footer (**`Staff / HR Login →`**) selain akses langsung `/login`.
    - Sticky glassmorphic navbar (`backdrop-blur-md` saat scroll), subtle **blueprint dot-grid** pada section terang, dan hover zoom halus (`scale-[1.03]`) pada foto proyek.
2. **Workspace HR & Navigasi**:
    - **Auto-Collapse Sidebar (`248px` ↔ `72px`)**: Otomatis menyusut saat membuka layar lebar (**Kanban 6 Kolom** & **Split-View CV PDF**).
    - **Topbar Quick Search (`Ctrl+K`)** & **Light/Dark Mode Toggle** langsung tersedia di topbar.
    - **Indikator Mode Read-Only (`Management`)**: Menampilkan badge/strip halus _"Mode Pemantauan (Read-Only)"_ agar penyembunyian tombol mutasi/drag terbaca sebagai hak akses resmi.
3. **ATS, Split-View CV & Integrasi**:
    - **Batch Upload CV PDF**: Menampilkan daftar file terpilih beserta validasi ukuran (`≤ 5 MB`, `.pdf`) & tombol hapus item sebelum submit.
    - **Split-View Kandidat**: Menampilkan **AI Score Progress Bar (`0–100%`)** pada kartu AI Match serta shortcut **`Konversi ke Karyawan ↗`** langsung di header apabila stage sudah `hired` dan `!has_employee`.
    - **Integrasi**: Menampilkan ikon SVG resmi (`google-sheets-logo.svg` & `telegram-logo.svg`) pada header masing-masing kartu.
4. **Responsivitas Laptop & Tablet (`1280px–1440px`)**:
    - Kanban 6 kolom memakai horizontal scroll dengan header kolom `sticky`; Split-View CV berubah menjadi tab `[ Pratinjau CV PDF | Analisis AI & Form ]` pada viewport kecil.
