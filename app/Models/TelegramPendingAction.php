<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property string $id
 * @property int $user_id
 * @property string $action_type
 * @property array<string, mixed> $payload_json
 * @property string $status
 * @property Carbon $expires_at
 */
#[Fillable([
    'user_id',
    'action_type',
    'payload_json',
    'status',
    'expires_at',
])]
class TelegramPendingAction extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'payload_json' => 'array',
            'expires_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
