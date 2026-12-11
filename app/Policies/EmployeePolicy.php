<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Employee;
use App\Models\User;

/**
 * Mengatur hak akses data karyawan: baca untuk semua role aktif, tambah/ubah/arsipkan khusus Admin dan HR Staff.
 */
class EmployeePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active;
    }

    public function view(User $user, Employee $employee): bool
    {
        return $user->is_active;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    public function update(User $user, Employee $employee): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    public function delete(User $user, Employee $employee): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }
}
