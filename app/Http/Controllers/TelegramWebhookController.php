<?php

namespace App\Http\Controllers;

use App\Services\TelegramBotService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TelegramWebhookController extends Controller
{
    public function handle(Request $request, TelegramBotService $botService): JsonResponse
    {
        $botService->handleUpdate($request->all());

        return response()->json(['ok' => true]);
    }
}
