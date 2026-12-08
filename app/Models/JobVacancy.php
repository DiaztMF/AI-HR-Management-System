<?php

namespace App\Models;

use App\Enums\EmploymentType;
use App\Enums\JobStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property string $id
 * @property string $title
 * @property string $department
 * @property string $location
 * @property EmploymentType $employment_type
 * @property string $description
 * @property array<int, string> $must_have_skills
 * @property array<int, string> $nice_to_have_skills
 * @property int $min_experience_years
 * @property JobStatus $status
 * @property int $created_by
 */
#[Fillable([
    'title',
    'department',
    'location',
    'employment_type',
    'description',
    'must_have_skills',
    'nice_to_have_skills',
    'min_experience_years',
    'status',
    'created_by',
])]
class JobVacancy extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'employment_type' => EmploymentType::class,
            'must_have_skills' => 'array',
            'nice_to_have_skills' => 'array',
            'min_experience_years' => 'integer',
            'status' => JobStatus::class,
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return HasMany<Application, $this> */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }
}
