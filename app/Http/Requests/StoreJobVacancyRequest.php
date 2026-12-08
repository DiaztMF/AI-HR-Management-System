<?php

namespace App\Http\Requests;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreJobVacancyRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'department' => ['required', 'string', 'max:100'],
            'location' => ['required', 'string', 'max:150'],
            'employment_type' => ['required', Rule::enum(EmploymentType::class)],
            'description' => ['required', 'string'],
            'must_have_skills' => ['required', 'array', 'min:1'],
            'must_have_skills.*' => ['required', 'string', 'max:100'],
            'nice_to_have_skills' => ['nullable', 'array'],
            'nice_to_have_skills.*' => ['required', 'string', 'max:100'],
            'min_experience_years' => ['required', 'integer', 'min:0', 'max:50'],
            'status' => ['required', Rule::enum(JobStatus::class)],
        ];
    }
}
