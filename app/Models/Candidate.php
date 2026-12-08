<?php

namespace App\Models;

use App\Enums\ExtractionStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'full_name',
    'email',
    'phone',
    'education_json',
    'experience_json',
    'skills_array',
    'certifications_json',
    'raw_cv_text',
    'cv_storage_key',
    'extraction_status',
])]
#[Hidden(['profile_embedding'])]
class Candidate extends Model
{
    use HasUuids, SoftDeletes;

    protected function casts(): array
    {
        return [
            'education_json' => 'array',
            'experience_json' => 'array',
            'skills_array' => 'array',
            'certifications_json' => 'array',
            'extraction_status' => ExtractionStatus::class,
        ];
    }

    /** @return HasMany<Application, $this> */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    /** @return HasOne<Employee, $this> */
    public function employee(): HasOne
    {
        return $this->hasOne(Employee::class);
    }
}
