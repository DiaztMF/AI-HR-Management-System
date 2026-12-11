<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Http\Requests\UpdateSheetsSettingsRequest;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\IntegrationSetting;
use App\Models\JobVacancy;
use App\Models\SyncLog;
use App\Models\TelegramBinding;
use App\Models\TelegramLinkCode;
use App\Services\AuditLogger;
use App\Services\GoogleSheetsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Manages Google Sheets spreadsheet settings, manual resyncs, and Telegram link codes.
 */
class IntegrationController extends Controller
{
    /** Show current Google Sheets and Telegram binding status. */
    public function index(Request $request, GoogleSheetsService $sheetsService): Response
    {
        $binding = TelegramBinding::where('user_id', $request->user()?->id)
            ->where('is_revoked', false)
            ->first();

        return Inertia::render('integrations/index', [
            'sheets' => [
                'spreadsheet_id' => $sheetsService->resolveSpreadsheetId(),
                'last_synced_at' => SyncLog::latest('synced_at')->value('synced_at'),
            ],
            'telegram' => [
                'is_linked' => $binding !== null,
                'telegram_username' => $binding?->telegram_username,
            ],
        ]);
    }

    /** Save target Google Spreadsheet ID (Admin only). */
    public function updateSheets(UpdateSheetsSettingsRequest $request): RedirectResponse
    {
        $spreadsheetId = trim($request->validated('spreadsheet_id'));
        $existing = IntegrationSetting::where('key', 'google_spreadsheet_id')->first();
        $before = $existing?->only(['key', 'value']);

        $setting = IntegrationSetting::updateOrCreate(
            ['key' => 'google_spreadsheet_id'],
            [
                'value' => $spreadsheetId,
                'updated_by' => $request->user()?->id,
            ],
        );

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'update_sheets_settings',
            entity: $setting,
            before: $before,
            after: $setting->only(['key', 'value']),
        );

        return back()->with('success', 'Konfigurasi Google Sheets berhasil disimpan.');
    }

    /** Queue a full Google Sheets resync across all active and archived records. */
    public function resyncSheets(Request $request): RedirectResponse
    {
        Employee::withTrashed()->select('id')->chunk(100, function ($employees): void {
            foreach ($employees as $employee) {
                SyncGoogleSheetsJob::dispatch('employee', $employee->id, 'upsert');
            }
        });

        JobVacancy::select('id')->chunk(100, function ($jobs): void {
            foreach ($jobs as $job) {
                SyncGoogleSheetsJob::dispatch('job_vacancy', $job->id, 'upsert');
            }
        });

        Candidate::withTrashed()->select('id')->chunk(100, function ($candidates): void {
            foreach ($candidates as $candidate) {
                SyncGoogleSheetsJob::dispatch('candidate', $candidate->id, 'upsert');
            }
        });

        Application::select('id')->chunk(100, function ($applications): void {
            foreach ($applications as $application) {
                SyncGoogleSheetsJob::dispatch('application', $application->id, 'upsert');
            }
        });

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'resync_sheets',
            entity: 'IntegrationSetting',
            after: ['triggered_at' => now()->toIso8601String()],
        );

        return back()->with('success', 'Sinkronisasi ulang Google Sheets telah dijadwalkan.');
    }

    /** Generate a 6-digit Telegram verification code valid for 10 minutes. */
    public function generateTelegramCode(Request $request): JsonResponse
    {
        $user = $request->user();
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expiresAt = now()->addMinutes(10);

        TelegramLinkCode::where('user_id', $user?->id)
            ->whereNull('used_at')
            ->delete();

        TelegramLinkCode::create([
            'code' => $code,
            'user_id' => $user?->id,
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'code' => $code,
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }
}
