<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Http\Requests\UpdateApplicationStageRequest;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function index(Request $request, JobVacancy $job): Response
    {
        $sort = $request->string('sort')->trim()->toString();
        $direction = $request->string('direction')->lower()->toString();
        $stage = $request->string('stage')->trim()->toString();

        $allowedSorts = ['ai_match_score', 'created_at', 'stage'];
        $sortColumn = in_array($sort, $allowedSorts, true) ? $sort : 'created_at';
        $sortDirection = $direction === 'asc' ? 'asc' : 'desc';

        $applications = $job->applications()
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
        ]);
    }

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

    public function convertToEmployee(Request $request, Application $application): RedirectResponse
    {
        return redirect()->route('employees.index')->with('success', 'Convert to employee endpoint siap diimplementasikan di Step 4.');
    }
}
