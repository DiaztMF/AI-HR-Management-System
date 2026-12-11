<?php

namespace App\Services;

use App\Enums\AuditSource;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Helper terpusat untuk mencatat jejak audit perubahan data dari kanal web maupun Telegram.
 */
class AuditLogger
{
    /**
     * Menyimpan satu entri audit log beserta snapshot sebelum dan sesudah perubahan.
     *
     * @param  array<string, mixed>|null  $before
     * @param  array<string, mixed>|null  $after
     */
    public static function log(
        User|int|null $actor,
        AuditSource $source,
        string $action,
        Model|string $entity,
        ?array $before = null,
        ?array $after = null,
        ?string $entityId = null,
    ): AuditLog {
        $actorId = $actor instanceof User ? $actor->id : $actor;
        $entityType = $entity instanceof Model ? class_basename($entity) : $entity;
        $resolvedEntityId = $entity instanceof Model
            ? (string) $entity->getKey()
            : ($entityId ?? '');

        return AuditLog::create([
            'actor_user_id' => $actorId,
            'source' => $source,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $resolvedEntityId,
            'before_json' => $before,
            'after_json' => $after,
            'created_at' => now(),
        ]);
    }
}
