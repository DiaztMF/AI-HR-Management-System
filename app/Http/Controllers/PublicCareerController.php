<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Http\Requests\PublicApplyRequest;
use App\Jobs\ProcessCvExtractionJob;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\JobVacancy;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Menangani halaman publik Company Profile, daftar lowongan terbuka (open),
 * serta pengiriman lamaran & unggahan CV PDF langsung dari pelamar ke pipeline AI-HR.
 */
class PublicCareerController extends Controller
{
    /** Menampilkan halaman Company Profile dengan ringkasan lowongan berstatus open. */
    public function welcome(): Response
    {
        return Inertia::render('welcome', [
            'openJobs' => $this->queryOpenJobs(),
        ]);
    }

    /** Menampilkan halaman khusus karir & formulir lamaran langsung untuk semua lowongan open. */
    public function index(): Response
    {
        return Inertia::render('careers/apply', [
            'openJobs' => $this->queryOpenJobs(),
        ]);
    }

    /** Menerima unggahan CV PDF dari pelamar publik, menyimpan ke R2, lalu memicu ekstraksi & scoring AI. */
    public function apply(PublicApplyRequest $request, JobVacancy $job): RedirectResponse
    {
        if ($job->status !== JobStatus::Open) {
            throw ValidationException::withMessages([
                'job' => 'Lowongan ini sudah ditutup atau belum dibuka untuk lamaran.',
            ]);
        }

        $validated = $request->validated();
        $file = $request->file('cv');

        $filename = Str::uuid()->toString().'.pdf';
        $directory = 'cv/'.$job->id;
        $storageKey = Storage::disk('r2')->putFileAs($directory, $file, $filename);

        $candidate = Candidate::create([
            'full_name' => trim($validated['full_name']),
            'email' => trim($validated['email']),
            'phone' => trim($validated['phone']),
            'cv_storage_key' => $storageKey !== false ? $storageKey : $directory.'/'.$filename,
            'extraction_status' => ExtractionStatus::Pending,
        ]);

        $application = Application::create([
            'job_vacancy_id' => $job->id,
            'candidate_id' => $candidate->id,
            'stage' => ApplicationStage::Applied,
        ]);

        AuditLogger::log(
            actor: null,
            source: AuditSource::Web,
            action: 'public_apply_cv',
            entity: $candidate,
            after: [
                'job_vacancy_id' => $job->id,
                'application_id' => $application->id,
                'full_name' => $candidate->full_name,
                'email' => $candidate->email,
                'cv_storage_key' => $candidate->cv_storage_key,
            ],
        );

        ProcessCvExtractionJob::dispatch($candidate->id, $application->id);

        return back()->with('success', 'Lamaran dan CV Anda berhasil dikirim! Tim HR JMK Group akan segera meninjaunya.');
    }

    /**
     * Mengambil hanya kolom publik dari lowongan berstatus open.
     *
     * @return Collection<int, JobVacancy>
     */
    private function queryOpenJobs(): Collection
    {
        return JobVacancy::query()
            ->where('status', JobStatus::Open)
            ->latest()
            ->get([
                'id',
                'title',
                'department',
                'location',
                'employment_type',
                'description',
                'must_have_skills',
                'nice_to_have_skills',
                'min_experience_years',
                'created_at',
            ]);
    }
}
