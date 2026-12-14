<?php

use App\Jobs\ReconcileGoogleSheetsJob;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('sheets:reconcile {--sync : Jalankan langsung tanpa antrean}', function (): void {
    if ($this->option('sync')) {
        ReconcileGoogleSheetsJob::dispatchSync();
        $this->info('Rekonsiliasi Google Sheets selesai.');

        return;
    }

    ReconcileGoogleSheetsJob::dispatch();
    $this->info('Job rekonsiliasi Google Sheets telah dimasukkan ke antrean.');
})->purpose('Memeriksa, membersihkan duplikat/baris yatim, dan menyinkronkan ulang seluruh tab Google Sheets');

Schedule::job(new ReconcileGoogleSheetsJob)->dailyAt('02:00')->onOneServer();
