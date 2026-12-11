<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Candidate;
use App\Models\User;

/**
 * Mengatur hak akses data kandidat: baca untuk semua role aktif, ubah/arsipkan khusus Admin dan HR Staff.
 */
class CandidatePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active;
    }

    public function view(User $user, Candidate $candidate): bool
    {
        return $user->is_active;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    public function update(User $user, Candidate $candidate): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    public function delete(User $user, Candidate $candidate): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }
}
