<?php

use App\Http\Controllers\TelegramWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/v1/webhooks/telegram', [TelegramWebhookController::class, 'handle'])
    ->name('webhooks.telegram');
