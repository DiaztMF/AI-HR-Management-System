<?php

namespace App\Jobs;

use App\Enums\SyncStatus;
use App\Models\SyncLog;
use App\Services\GoogleSheetsService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

/**
 * Job antrean untuk menyinkronkan satu entitas ke Google Sheets dan mencatat statusnya di tabel sync_logs.
 */
class SyncGoogleSheetsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [2, 4, 8];

    public function __construct(
        public readonly string $entityType,
        public readonly string $entityId,
        public readonly string $operation = 'upsert',
    ) {}

    /** Menjalankan upsert ke Google Sheets jika Spreadsheet ID tersedia dan mencatat hasil Success/Failed ke sync_logs. */
    public function handle(GoogleSheetsService $sheetsService): void
    {
        if ($sheetsService->resolveSpreadsheetId() === null) {
            return;
        }

        try {
            $sheetsService->syncEntity($this->entityType, $this->entityId);

            SyncLog::create([
                'entity_type' => $this->entityType,
                'entity_id' => $this->entityId,
                'operation' => $this->operation,
                'status' => SyncStatus::Success,
                'synced_at' => now(),
            ]);
        } catch (Throwable $e) {
            SyncLog::create([
                'entity_type' => $this->entityType,
                'entity_id' => $this->entityId,
                'operation' => $this->operation,
                'status' => SyncStatus::Failed,
                'error_message' => $e->getMessage(),
                'synced_at' => now(),
            ]);

            throw $e;
        }
    }
}
