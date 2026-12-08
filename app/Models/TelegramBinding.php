<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'telegram_user_id',
    'telegram_username',
    'verified_at',
    'is_revoked',
])]
class TelegramBinding extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'verified_at' => 'datetime',
            'is_revoked' => 'boolean',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
