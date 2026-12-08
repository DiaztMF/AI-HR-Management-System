<?php

namespace App\Models;

use App\Enums\ApplicationStage;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'job_vacancy_id',
    'candidate_id',
    'stage',
    'ai_match_score',
    'ai_match_summary',
    'matched_requirements_json',
    'missing_requirements_json',
    'hr_notes',
])]
class Application extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'stage' => ApplicationStage::class,
            'ai_match_score' => 'integer',
            'matched_requirements_json' => 'array',
            'missing_requirements_json' => 'array',
        ];
    }

    /** @return BelongsTo<JobVacancy, $this> */
    public function jobVacancy(): BelongsTo
    {
        return $this->belongsTo(JobVacancy::class);
    }

    /** @return BelongsTo<Candidate, $this> */
    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Candidate::class);
    }
}
