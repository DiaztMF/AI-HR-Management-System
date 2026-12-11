<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\ExtractionStatus;
use App\Http\Requests\UploadCvRequest;
use App\Jobs\ProcessCvExtractionJob;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Menangani unggahan batch CV PDF ke Cloudflare R2 dan memicu job ekstraksi AI.
 */
class CandidateUploadController extends Controller
{
    /** Menyimpan maksimal 5 file PDF ke bucket R2, membuat record kandidat & lamaran baru, lalu menjadwalkan ekstraksi AI. */
    public function store(UploadCvRequest $request, JobVacancy $job): RedirectResponse
    {
        Gate::authorize('create', Candidate::class);

        $files = $request->file('files', []);

        foreach ($files as $file) {
            $filename = Str::uuid()->toString().'.pdf';
            $directory = 'cv/'.$job->id;
            $storageKey = Storage::disk('r2')->putFileAs($directory, $file, $filename);

            $candidate = Candidate::create([
                'full_name' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                'cv_storage_key' => $storageKey !== false ? $storageKey : $directory.'/'.$filename,
                'extraction_status' => ExtractionStatus::Pending,
            ]);

            $application = Application::create([
                'job_vacancy_id' => $job->id,
                'candidate_id' => $candidate->id,
                'stage' => ApplicationStage::Applied,
            ]);

            AuditLogger::log(
                actor: $request->user(),
                source: AuditSource::Web,
                action: 'upload_cv',
                entity: $candidate,
                after: [
                    'job_vacancy_id' => $job->id,
                    'application_id' => $application->id,
                    'cv_storage_key' => $candidate->cv_storage_key,
                ],
            );

            ProcessCvExtractionJob::dispatch($candidate->id, $application->id);
        }

        return back()->with('success', count($files).' CV berhasil diunggah dan sedang diproses AI.');
    }
}
