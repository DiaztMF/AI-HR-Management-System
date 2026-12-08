<?php

namespace App\Http\Requests;

use App\Enums\EmploymentStatus;
use App\Enums\UserRole;
use App\Models\Employee;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConvertApplicationToEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return in_array($this->user()?->role, [UserRole::Admin, UserRole::HrStaff], true);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'employee_code' => ['nullable', 'string', 'max:50', Rule::unique(Employee::class, 'employee_code')],
            'department' => ['nullable', 'string', 'max:100'],
            'position' => ['nullable', 'string', 'max:150'],
            'employment_status' => ['nullable', Rule::enum(EmploymentStatus::class)],
            'join_date' => ['nullable', 'date'],
        ];
    }
}
