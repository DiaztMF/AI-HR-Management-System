<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\EmploymentStatus;
use App\Http\Requests\ConvertApplicationToEmployeeRequest;
use App\Http\Requests\UpdateApplicationStageRequest;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\Employee;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Mengelola pipeline seleksi pelamar, perpindahan tahap, dan konversi pelamar Hired menjadi karyawan.
 */
class ApplicationController extends Controller
{
    /** Menampilkan daftar lamaran pada lowongan tertentu dengan filter tahap, pengurutan skor AI/tanggal, dan saran NIP baru. */
    public function index(Request $request, JobVacancy $job): Response
    {
        Gate::authorize('view', $job);

        $sort = $request->string('sort')->trim()->toString();
        $direction = $request->string('direction')->lower()->toString();
        $stage = $request->string('stage')->trim()->toString();

        $allowedSorts = ['ai_match_score', 'created_at', 'stage'];
        $sortColumn = in_array($sort, $allowedSorts, true) ? $sort : 'created_at';
        $sortDirection = $direction === 'asc' ? 'asc' : 'desc';

        $applications = $job->applications()
            ->whereHas('candidate')
            ->with(['candidate.employee'])
            ->when($stage !== '', fn (Builder $query) => $query->where('stage', $stage))
            ->orderBy($sortColumn, $sortDirection)
            ->get()
            ->map(function (Application $application): Application {
                $application->setAttribute('has_employee', $application->candidate?->employee !== null);

                return $application;
            });

        return Inertia::render('jobs/applications', [
            'job' => $job,
            'applications' => $applications,
            'filters' => $request->only(['sort', 'direction', 'stage']),
            'suggested_employee_code' => Employee::suggestNextCode(),
        ]);
    }

    /** Memindahkan tahap seleksi pelamar, mencatat audit log sebelum/sesudah, dan menjadwalkan sync Google Sheets. */
    public function updateStage(UpdateApplicationStageRequest $request, Application $application): RedirectResponse
    {
        $validated = $request->validated();
        $before = ['stage' => $application->stage->value];

        $application->update([
            'stage' => $validated['stage'],
        ]);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'update_application_stage',
            entity: $application,
            before: $before,
            after: ['stage' => $validated['stage']],
        );

        SyncGoogleSheetsJob::dispatch('application', $application->id, 'upsert');

        return back()->with('success', 'Tahap pelamar berhasil diperbarui.');
    }

    /** Mengonversi lamaran berstatus Hired menjadi record karyawan aktif sambil mencegah konversi ganda per kandidat. */
    public function convertToEmployee(ConvertApplicationToEmployeeRequest $request, Application $application): RedirectResponse
    {
        if ($application->stage !== ApplicationStage::Hired) {
            throw ValidationException::withMessages([
                'stage' => 'Hanya pelamar dengan status Hired yang dapat dikonversi menjadi karyawan.',
            ]);
        }

        if (Employee::where('candidate_id', $application->candidate_id)->exists()) {
            throw ValidationException::withMessages([
                'candidate_id' => 'Kandidat ini sudah dikonversi menjadi karyawan aktif.',
            ]);
        }

        $application->load(['candidate', 'jobVacancy']);
        $candidate = $application->candidate;
        $jobVacancy = $application->jobVacancy;
        $validated = $request->validated();

        $employee = Employee::create([
            'employee_code' => $validated['employee_code'] ?? Employee::suggestNextCode(),
            'candidate_id' => $application->candidate_id,
            'full_name' => $candidate->full_name ?? 'Kandidat',
            'email' => $candidate->email ?? 'unknown@company.local',
            'phone' => $candidate?->phone,
            'department' => $validated['department'] ?? $jobVacancy->department ?? 'General',
            'position' => $validated['position'] ?? $jobVacancy->title ?? 'Staff',
            'employment_status' => $validated['employment_status'] ?? EmploymentStatus::Probation->value,
            'join_date' => $validated['join_date'] ?? now()->toDateString(),
            'is_active' => true,
        ]);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'convert_to_employee',
            entity: $employee,
            after: $employee->toArray(),
        );

        SyncGoogleSheetsJob::dispatch('employee', $employee->id, 'upsert');

        return redirect()->route('employees.index')->with('success', 'Pelamar berhasil dikonversi menjadi karyawan.');
    }
}
