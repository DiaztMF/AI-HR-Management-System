<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Application;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCandidateRequest extends FormRequest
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
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'skills_array' => ['nullable', 'array'],
            'skills_array.*' => ['required', 'string', 'max:100'],
            'education_json' => ['nullable', 'array'],
            'education_json.*.institution' => ['required', 'string', 'max:255'],
            'education_json.*.major' => ['nullable', 'string', 'max:255'],
            'education_json.*.year' => ['nullable', 'string', 'max:50'],
            'experience_json' => ['nullable', 'array'],
            'experience_json.*.company' => ['required', 'string', 'max:255'],
            'experience_json.*.role' => ['required', 'string', 'max:255'],
            'experience_json.*.duration' => ['nullable', 'string', 'max:100'],
            'experience_json.*.summary' => ['nullable', 'string', 'max:2000'],
            'certifications_json' => ['nullable', 'array'],
            'certifications_json.*' => ['required', 'string', 'max:255'],
            'application_id' => ['nullable', 'uuid', Rule::exists(Application::class, 'id')],
            'hr_notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
