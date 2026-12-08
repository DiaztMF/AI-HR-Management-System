<?php

namespace App\Models;

use App\Enums\EmploymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property string $employee_code
 * @property string|null $candidate_id
 * @property string $full_name
 * @property string $email
 * @property string|null $phone
 * @property string $department
 * @property string $position
 * @property EmploymentStatus $employment_status
 * @property Carbon $join_date
 * @property bool $is_active
 */
#[Fillable([
    'employee_code',
    'candidate_id',
    'full_name',
    'email',
    'phone',
    'department',
    'position',
    'employment_status',
    'join_date',
    'is_active',
])]
class Employee extends Model
{
    use HasUuids, SoftDeletes;

    protected function casts(): array
    {
        return [
            'employment_status' => EmploymentStatus::class,
            'join_date' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    /** @return BelongsTo<Candidate, $this> */
    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Candidate::class);
    }

    public static function suggestNextCode(): string
    {
        $year = now()->format('Y');
        $sequence = static::withTrashed()->count() + 1;

        do {
            $code = sprintf('EMP-%s-%04d', $year, $sequence);
            $sequence++;
        } while (static::withTrashed()->where('employee_code', $code)->exists());

        return $code;
    }
}
