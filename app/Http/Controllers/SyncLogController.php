<?php

namespace App\Http\Controllers;

use App\Models\SyncLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SyncLogController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('logs/sync', [
            'logs' => SyncLog::query()->latest('created_at')->paginate(20)->withQueryString(),
            'filters' => $request->only(['entity_type', 'status']),
        ]);
    }
}
