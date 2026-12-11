<?php

namespace App\Http\Controllers;

use App\Models\SyncLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Menampilkan riwayat sinkronisasi Google Sheets untuk Admin dan Management.
 */
class SyncLogController extends Controller
{
    /** Menampilkan daftar sync log terpaginasi dengan filter jenis entitas dan status sinkronisasi. */
    public function index(Request $request): Response
    {
        $entityType = $request->string('entity_type')->trim()->toString();
        $status = $request->string('status')->trim()->toString();

        $logs = SyncLog::query()
            ->when($entityType !== '', fn (Builder $query) => $query->where('entity_type', $entityType))
            ->when($status !== '', fn (Builder $query) => $query->where('status', $status))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('logs/sync', [
            'logs' => $logs,
            'filters' => $request->only(['entity_type', 'status']),
        ]);
    }
}
