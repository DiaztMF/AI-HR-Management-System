<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\JobVacancy;
use App\Models\User;

class JobVacancyPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active;
    }

    public function view(User $user, JobVacancy $jobVacancy): bool
    {
        return $user->is_active;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    public function update(User $user, JobVacancy $jobVacancy): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true);
    }
}
