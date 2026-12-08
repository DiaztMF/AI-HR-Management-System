# Step 1: Autentikasi, RBAC, & Manajemen Pengguna

**Tujuan**: Mengamankan seluruh aplikasi dengan sesi Fortify (tanpa registrasi publik), menerapkan otorisasi 3 role (`admin`, `hr_staff`, `management`), dan menyediakan halaman manajemen user untuk Administrator.

---

## Track Backend (`branch: be`)

1. **Middleware & Auth Guard**:
    - Buat `EnsureUserIsActive` middleware: jika `auth()->user()?->is_active === false`, paksa `Auth::logout()`, invalidate session, dan redirect ke `/login` dengan error message.
    - Buat `RoleMiddleware` (`role:admin,hr_staff`): kembalikan `403 Forbidden` jika `user->role` tidak termasuk yang diizinkan.
    - Terapkan `EnsureUserIsActive` pada seluruh group route terautentikasi di `routes/web.php`.
2. **UserController (`app/Http/Controllers/UserController.php`)**:
    - Middleware: `role:admin`.
    - `index`: Paginated list `users` (filter by search nama/email, role, `is_active`).
    - `store`: Validasi via `StoreUserRequest` (`name`, `email` unique, `password` min 8, `role` in `UserRole`, `is_active` boolean). Hash password, catat `AuditLog` (`source: web`, `action: create_user`), redirect back dengan flash `success`.
    - `update`: Validasi via `UpdateUserRequest` (cegah Admin menonaktifkan/mengubah role akunnya sendiri jika satu-satunya admin aktif). Catat `AuditLog` (`before_json` & `after_json`).
3. **Pest Tests (`tests/Feature/UserManagementTest.php`)**:
    - Registrasi publik `/register` mengembalikan `404`.
    - User `is_active = false` gagal mengakses `/dashboard`.
    - `hr_staff` dan `management` mendapat `403` saat mengakses `/users`.
    - `admin` bisa membuat user baru, mengubah role, dan menonaktifkan akun; `audit_logs` tercatat.

---

## Track Frontend (`branch: fe`)

1. **Navigasi & Layout Berbasis Role (`resources/js/components/app-sidebar.tsx`)**:
    - Baca `usePage<SharedData>().props.auth.user.role`.
    - Atur visibilitas menu:
        - `Dashboard`, `Lowongan & Rekrutmen`, `Karyawan`, `Integrasi`: tampil untuk semua role.
        - `Manajemen Pengguna`: hanya tampil untuk `admin`.
        - `Audit Log` & `Sync Log`: hanya tampil untuk `admin` dan `management`.
2. **Halaman Manajemen Pengguna (`resources/js/pages/users/index.tsx`)**:
    - Tabel user menggunakan `@tanstack/react-table` / komponen tabel `shadcn/ui` dengan badge Role (`Admin`, `HR Staff`, `Management`) dan Status (`Aktif`, `Nonaktif`).
    - Filter pencarian nama/email dan filter role.
    - Modal/Dialog **Tambah Pengguna** (`useForm` + Wayfinder `UserController.store()`).
    - Modal/Dialog **Edit Pengguna** (ubah nama, role, atau toggle `is_active`, serta opsional reset password via `UserController.update()`).
3. **Pembersihan UI Login**:
    - Pastikan halaman login (`pages/auth/login.tsx`) tidak menampilkan tautan "Register / Daftar".

---

## Acceptance Criteria & Checkpoint 1

- Admin dapat login, membuat akun `HR Staff` dan `Management`, serta menonaktifkan akun.
- Akun nonaktif otomatis tertolak di web.
- Menu sidebar menyesuaikan role pengguna.
- **Checkpoint**: Kedua branch boleh melakukan PR Step 1 ke `main` dan `pull` untuk verifikasi integrasi awal.
