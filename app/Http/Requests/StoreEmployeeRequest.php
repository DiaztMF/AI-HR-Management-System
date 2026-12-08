<?php

namespace App\Http\Requests;

use App\Enums\EmploymentStatus;
use App\Enums\UserRole;
use App\Models\Candidate;
use App\Models\Employee;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends FormRequest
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
            'employee_code' => ['required', 'string', 'max:50', Rule::unique(Employee::class, 'employee_code')],
            'candidate_id' => [
                'nullable',
                'uuid',
                Rule::exists(Candidate::class, 'id'),
                Rule::unique(Employee::class, 'candidate_id')->whereNull('deleted_at'),
            ],
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'department' => ['required', 'string', 'max:100'],
            'position' => ['required', 'string', 'max:150'],
            'employment_status' => ['required', Rule::enum(EmploymentStatus::class)],
            'join_date' => ['required', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
