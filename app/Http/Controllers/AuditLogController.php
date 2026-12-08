<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('logs/audit', [
            'logs' => AuditLog::with('actor:id,name')->latest('created_at')->paginate(20)->withQueryString(),
            'filters' => $request->only(['source', 'entity_type', 'action']),
        ]);
    }
}
