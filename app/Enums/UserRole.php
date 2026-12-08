<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case HrStaff = 'hr_staff';
    case Management = 'management';
}
