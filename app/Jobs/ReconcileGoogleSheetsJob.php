<?php

namespace App\Jobs;

use App\Enums\SyncStatus;
use App\Models\SyncLog;
use App\Services\GoogleSheetsService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

/**
 * Job antrean untuk memeriksa, membersihkan baris yatim/duplikat, dan menyinkronkan ulang seluruh tab Google Sheets.
 */
class ReconcileGoogleSheetsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [2, 4, 8];

    /** Menjalankan rekonsiliasi penuh seluruh tab Google Sheets dan mencatat hasilnya ke tabel sync_logs. */
    public function handle(GoogleSheetsService $sheetsService): void
    {
        $spreadsheetId = $sheetsService->resolveSpreadsheetId();

        if ($spreadsheetId === null) {
            return;
        }

        try {
            $sheetsService->reconcileAllTabs();

            SyncLog::create([
                'entity_type' => 'all_tabs',
                'entity_id' => $spreadsheetId,
                'operation' => 'reconcile',
                'status' => SyncStatus::Success,
                'synced_at' => now(),
            ]);
        } catch (Throwable $e) {
            SyncLog::create([
                'entity_type' => 'all_tabs',
                'entity_id' => $spreadsheetId,
                'operation' => 'reconcile',
                'status' => SyncStatus::Failed,
                'error_message' => $e->getMessage(),
                'synced_at' => now(),
            ]);

            throw $e;
        }
    }
}
