<?php

namespace App\Http\Controllers;

use App\Services\TelegramBotService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Menerima webhook update dan callback tombol inline dari Telegram Bot API.
 */
class TelegramWebhookController extends Controller
{
    /** Meneruskan payload update Telegram yang telah lolos verifikasi secret header ke TelegramBotService. */
    public function handle(Request $request, TelegramBotService $botService): JsonResponse
    {
        $botService->handleUpdate($request->all());

        return response()->json(['ok' => true]);
    }
}
