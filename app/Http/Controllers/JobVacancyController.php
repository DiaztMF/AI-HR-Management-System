<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Http\Requests\StoreJobVacancyRequest;
use App\Http\Requests\UpdateJobVacancyRequest;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Mengelola lowongan pekerjaan beserta syarat AI dan memicu sinkronisasi Google Sheets.
 */
class JobVacancyController extends Controller
{
    /** Menampilkan daftar lowongan terpaginasi beserta jumlah pelamar dengan filter judul, departemen, dan status. */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', JobVacancy::class);

        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();
        $department = $request->string('department')->trim()->toString();

        $jobs = JobVacancy::query()
            ->withCount(['applications' => fn (Builder $query) => $query->whereHas('candidate')])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->whereLike('title', "%{$search}%")
                        ->orWhereLike('department', "%{$search}%");
                });
            })
            ->when($status !== '', fn (Builder $query) => $query->where('status', $status))
            ->when($department !== '', fn (Builder $query) => $query->where('department', $department))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('jobs/index', [
            'jobs' => $jobs,
            'filters' => $request->only(['search', 'status', 'department']),
        ]);
    }

    /** Menyimpan lowongan baru, mencatat audit log, dan menjadwalkan upsert ke tab Jobs di Google Sheets. */
    public function store(StoreJobVacancyRequest $request): RedirectResponse
    {
        Gate::authorize('create', JobVacancy::class);

        $validated = $request->validated();
        $validated['nice_to_have_skills'] = $validated['nice_to_have_skills'] ?? [];
        $validated['created_by'] = $request->user()?->id;

        $job = JobVacancy::create($validated);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'create_job_vacancy',
            entity: $job,
            after: $job->toArray(),
        );

        SyncGoogleSheetsJob::dispatch('job_vacancy', $job->id, 'upsert');

        return back()->with('success', 'Lowongan pekerjaan berhasil dibuat.');
    }

    /** Menampilkan detail satu lowongan beserta total pelamar yang masuk. */
    public function show(JobVacancy $job): Response
    {
        Gate::authorize('view', $job);

        $job->loadCount('applications');

        return Inertia::render('jobs/show', [
            'job' => $job,
        ]);
    }

    /** Memperbarui data lowongan, mencatat diff audit log, dan menjadwalkan sinkronisasi ulang ke Google Sheets. */
    public function update(UpdateJobVacancyRequest $request, JobVacancy $job): RedirectResponse
    {
        Gate::authorize('update', $job);

        $validated = $request->validated();
        $validated['nice_to_have_skills'] = $validated['nice_to_have_skills'] ?? [];

        $before = $job->toArray();
        $job->update($validated);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'update_job_vacancy',
            entity: $job,
            before: $before,
            after: $job->fresh()?->toArray(),
        );

        SyncGoogleSheetsJob::dispatch('job_vacancy', $job->id, 'upsert');

        return back()->with('success', 'Lowongan pekerjaan berhasil diperbarui.');
    }
}
