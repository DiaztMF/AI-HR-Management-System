<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Enums\ExtractionStatus;
use App\Http\Requests\UpdateCandidateRequest;
use App\Jobs\ProcessCvExtractionJob;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\Candidate;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Manages candidate profiles, manual verification edits, archiving, and presigned CV URLs.
 */
class CandidateController extends Controller
{
    /** Display candidate details, applications, and linked employee status. */
    public function show(Candidate $candidate): Response
    {
        Gate::authorize('view', $candidate);

        $candidate->load(['applications.jobVacancy', 'employee']);

        return Inertia::render('candidates/show', [
            'candidate' => $candidate,
        ]);
    }

    /** Save manual corrections to AI-extracted candidate fields and HR notes. */
    public function update(UpdateCandidateRequest $request, Candidate $candidate): RedirectResponse
    {
        Gate::authorize('update', $candidate);

        $validated = $request->validated();
        $before = $candidate->only([
            'full_name',
            'email',
            'phone',
            'skills_array',
            'education_json',
            'experience_json',
            'certifications_json',
        ]);

        $candidate->update([
            'full_name' => $validated['full_name'],
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'skills_array' => $validated['skills_array'] ?? [],
            'education_json' => $validated['education_json'] ?? [],
            'experience_json' => $validated['experience_json'] ?? [],
            'certifications_json' => $validated['certifications_json'] ?? [],
        ]);

        if (! empty($validated['application_id']) && array_key_exists('hr_notes', $validated)) {
            $application = Application::where('id', $validated['application_id'])
                ->where('candidate_id', $candidate->id)
                ->first();

            if ($application !== null) {
                $application->update(['hr_notes' => $validated['hr_notes']]);
                SyncGoogleSheetsJob::dispatch('application', $application->id, 'upsert');
            }
        }

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'update_candidate',
            entity: $candidate,
            before: $before,
            after: $candidate->fresh()?->only([
                'full_name',
                'email',
                'phone',
                'skills_array',
                'education_json',
                'experience_json',
                'certifications_json',
            ]),
        );

        SyncGoogleSheetsJob::dispatch('candidate', $candidate->id, 'upsert');

        return back()->with('success', 'Data kandidat berhasil diperbarui.');
    }

    /** Soft-delete (archive) a candidate record while preserving audit history. */
    public function destroy(Request $request, Candidate $candidate): RedirectResponse
    {
        Gate::authorize('delete', $candidate);

        $before = $candidate->only(['full_name', 'email', 'extraction_status']);
        $candidate->delete();

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'archive_candidate',
            entity: $candidate,
            before: $before,
            after: ['deleted_at' => $candidate->deleted_at?->toIso8601String()],
        );

        SyncGoogleSheetsJob::dispatch('candidate', $candidate->id, 'upsert');

        return back()->with('success', 'Kandidat berhasil diarsipkan.');
    }

    /** Reset extraction status to pending and re-dispatch CV extraction. */
    public function reprocess(Request $request, Candidate $candidate): RedirectResponse
    {
        Gate::authorize('update', $candidate);

        $application = $candidate->applications()->latest()->first();

        if ($application === null) {
            return back()->with('error', 'Lamaran untuk kandidat ini tidak ditemukan.');
        }

        $candidate->update(['extraction_status' => ExtractionStatus::Pending]);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'reprocess_cv',
            entity: $candidate,
            after: ['application_id' => $application->id],
        );

        ProcessCvExtractionJob::dispatch($candidate->id, $application->id);

        return back()->with('success', 'Ekstraksi CV dijadwalkan ulang.');
    }

    /** Generate a 5-minute presigned GET URL for private R2 PDF preview. */
    public function cvUrl(Candidate $candidate): JsonResponse
    {
        Gate::authorize('view', $candidate);

        $expiresAt = now()->addMinutes(5);
        $url = Storage::disk('r2')->temporaryUrl($candidate->cv_storage_key, $expiresAt);

        return response()->json([
            'url' => $url,
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }
}
