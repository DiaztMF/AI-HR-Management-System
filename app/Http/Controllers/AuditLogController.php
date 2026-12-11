<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Menampilkan riwayat audit log untuk Admin (diff penuh) dan Management (ringkasan tanpa JSON diff).
 */
class AuditLogController extends Controller
{
    /** Menampilkan daftar audit log terpaginasi dengan filter sumber (web/telegram), entitas, dan aksi. */
    public function index(Request $request): Response
    {
        $source = $request->string('source')->trim()->toString();
        $entityType = $request->string('entity_type')->trim()->toString();
        $action = $request->string('action')->trim()->toString();
        $isManagement = $request->user()?->role === UserRole::Management;

        $logs = AuditLog::with('actor:id,name')
            ->when($source !== '', fn (Builder $query) => $query->where('source', $source))
            ->when($entityType !== '', fn (Builder $query) => $query->where('entity_type', $entityType))
            ->when($action !== '', fn (Builder $query) => $query->whereLike('action', "%{$action}%"))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString()
            ->through(function (AuditLog $log) use ($isManagement): AuditLog {
                if ($isManagement) {
                    $log->before_json = null;
                    $log->after_json = null;
                }

                return $log;
            });

        return Inertia::render('logs/audit', [
            'logs' => $logs,
            'filters' => $request->only(['source', 'entity_type', 'action']),
        ]);
    }
}
