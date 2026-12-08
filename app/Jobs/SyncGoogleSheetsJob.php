<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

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

    public function handle(): void
    {
        // Google Sheets synchronization will be implemented in Step 5.
    }
}
