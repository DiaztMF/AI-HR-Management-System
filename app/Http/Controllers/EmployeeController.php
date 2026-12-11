<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Employee;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Mengelola direktori karyawan, pengarsipan soft-delete, dan sinkronisasi ke Google Sheets.
 */
class EmployeeController extends Controller
{
    /** Menampilkan daftar karyawan aktif terpaginasi dengan filter pencarian, departemen, status kerja, dan jabatan. */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Employee::class);

        $search = $request->string('search')->trim()->toString();
        $department = $request->string('department')->trim()->toString();
        $employmentStatus = $request->string('employment_status')->trim()->toString();
        $position = $request->string('position')->trim()->toString();

        $employees = Employee::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->whereLike('full_name', "%{$search}%")
                        ->orWhereLike('employee_code', "%{$search}%")
                        ->orWhereLike('email', "%{$search}%");
                });
            })
            ->when($department !== '', fn (Builder $query) => $query->where('department', $department))
            ->when($employmentStatus !== '', fn (Builder $query) => $query->where('employment_status', $employmentStatus))
            ->when($position !== '', fn (Builder $query) => $query->whereLike('position', "%{$position}%"))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('employees/index', [
            'employees' => $employees,
            'filters' => $request->only(['search', 'department', 'employment_status', 'position']),
            'suggested_employee_code' => Employee::suggestNextCode(),
        ]);
    }

    /** Menambahkan data karyawan baru, mencatat audit log, dan menjadwalkan upsert ke tab Employees di Google Sheets. */
    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        Gate::authorize('create', Employee::class);

        $validated = $request->validated();
        $validated['is_active'] = $validated['is_active'] ?? true;

        $employee = Employee::create($validated);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'create_employee',
            entity: $employee,
            after: $employee->toArray(),
        );

        SyncGoogleSheetsJob::dispatch('employee', $employee->id, 'upsert');

        return back()->with('success', 'Data karyawan berhasil ditambahkan.');
    }

    /** Memperbarui data karyawan, mencatat diff audit log, dan menjadwalkan sinkronisasi ke Google Sheets. */
    public function update(UpdateEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        Gate::authorize('update', $employee);

        $before = $employee->toArray();
        $employee->update($request->validated());

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'update_employee',
            entity: $employee,
            before: $before,
            after: $employee->fresh()?->toArray(),
        );

        SyncGoogleSheetsJob::dispatch('employee', $employee->id, 'upsert');

        return back()->with('success', 'Data karyawan berhasil diperbarui.');
    }

    /** Menonaktifkan dan mengarsipkan karyawan dengan SoftDeletes sambil menjaga histori audit dan menyinkronkan status ke Sheets. */
    public function destroy(Request $request, Employee $employee): RedirectResponse
    {
        Gate::authorize('delete', $employee);

        $before = $employee->toArray();
        $employee->update(['is_active' => false]);
        $employee->delete();

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'archive_employee',
            entity: $employee,
            before: $before,
            after: ['is_active' => false, 'deleted_at' => $employee->deleted_at?->toIso8601String()],
        );

        SyncGoogleSheetsJob::dispatch('employee', $employee->id, 'upsert');

        return back()->with('success', 'Data karyawan berhasil diarsipkan.');
    }
}
