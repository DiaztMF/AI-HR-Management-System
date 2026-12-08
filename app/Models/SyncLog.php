<?php

namespace App\Models;

use App\Enums\SyncStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'entity_type',
    'entity_id',
    'operation',
    'status',
    'error_message',
    'synced_at',
])]
class SyncLog extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'status' => SyncStatus::class,
            'synced_at' => 'datetime',
        ];
    }
}
