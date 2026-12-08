<?php

namespace App\Http\Controllers;

use App\Models\IntegrationSetting;
use App\Models\SyncLog;
use App\Models\TelegramBinding;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IntegrationController extends Controller
{
    public function index(Request $request): Response
    {
        $spreadsheetId = IntegrationSetting::where('key', 'google_spreadsheet_id')->value('value')
            ?? config('services.google_sheets.spreadsheet_id');

        $binding = TelegramBinding::where('user_id', $request->user()?->id)
            ->where('is_revoked', false)
            ->first();

        return Inertia::render('integrations/index', [
            'sheets' => [
                'spreadsheet_id' => $spreadsheetId,
                'last_synced_at' => SyncLog::latest('synced_at')->value('synced_at'),
            ],
            'telegram' => [
                'is_linked' => $binding !== null,
                'telegram_username' => $binding?->telegram_username,
            ],
        ]);
    }

    public function updateSheets(Request $request): RedirectResponse
    {
        return back()->with('success', 'Sheets config endpoint siap diimplementasikan di Step 5.');
    }

    public function resyncSheets(): RedirectResponse
    {
        return back()->with('success', 'Sheets resync endpoint siap diimplementasikan di Step 5.');
    }

    public function generateTelegramCode(Request $request): JsonResponse
    {
        return response()->json([
            'code' => '000000',
            'expires_at' => now()->addMinutes(10)->toIso8601String(),
        ]);
    }
}
