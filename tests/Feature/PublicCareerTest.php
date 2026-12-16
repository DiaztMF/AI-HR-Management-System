<?php

use App\Enums\ApplicationStage;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Jobs\ProcessCvExtractionJob;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function createPublicTestJob(JobStatus $status = JobStatus::Open, string $title = 'Senior Structural Engineer'): JobVacancy
{
    $creator = User::factory()->create();

    return JobVacancy::create([
        'title' => $title,
        'department' => 'Engineering',
        'location' => 'Jakarta Selatan',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Memimpin rekayasa struktur proyek infrastruktur strategis.',
        'must_have_skills' => ['SAP2000', 'BIM 3D', 'SNI'],
        'nice_to_have_skills' => ['Primavera'],
        'min_experience_years' => 5,
        'status' => $status,
        'created_by' => $creator->id,
    ]);
}

test('halaman publik beranda dan karir hanya menampilkan lowongan berstatus open', function () {
    $openJob = createPublicTestJob(JobStatus::Open, 'Civil Engineer Open');
    createPublicTestJob(JobStatus::Closed, 'Closed Role');
    createPublicTestJob(JobStatus::Draft, 'Draft Role');

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->has('openJobs', 1)
            ->where('openJobs.0.id', $openJob->id)
            ->where('openJobs.0.title', 'Civil Engineer Open')
        );

    $this->get('/karir')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('careers/apply')
            ->has('openJobs', 1)
            ->where('openJobs.0.id', $openJob->id)
        );
});

test('pelamar publik dapat mengunggah CV PDF langsung ke lowongan open dan memicu AI scan', function () {
    Storage::fake('r2');
    Bus::fake([ProcessCvExtractionJob::class]);

    $openJob = createPublicTestJob(JobStatus::Open, 'Site Project Manager');
    $pdf = UploadedFile::fake()->create('cv-budi-santoso.pdf', 320, 'application/pdf');

    $this->post(route('careers.submit', $openJob), [
        'full_name' => 'Budi Santoso',
        'email' => 'budi.santoso@example.com',
        'phone' => '081234567890',
        'cv' => $pdf,
    ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $candidate = Candidate::query()->where('email', 'budi.santoso@example.com')->first();
    expect($candidate)->not->toBeNull();
    expect($candidate->full_name)->toBe('Budi Santoso');
    expect($candidate->phone)->toBe('081234567890');
    expect($candidate->extraction_status)->toBe(ExtractionStatus::Pending);
    Storage::disk('r2')->assertExists($candidate->cv_storage_key);

    $application = Application::query()
        ->where('job_vacancy_id', $openJob->id)
        ->where('candidate_id', $candidate->id)
        ->first();
    expect($application)->not->toBeNull();
    expect($application->stage)->toBe(ApplicationStage::Applied);

    expect(AuditLog::query()->where('action', 'public_apply_cv')->exists())->toBeTrue();

    Bus::assertDispatched(ProcessCvExtractionJob::class, function (ProcessCvExtractionJob $job) use ($candidate, $application): bool {
        return $job->candidateId === $candidate->id && $job->applicationId === $application->id;
    });
});

test('lamaran publik ditolak jika lowongan berstatus closed atau file bukan PDF', function () {
    Storage::fake('r2');
    Bus::fake([ProcessCvExtractionJob::class]);

    $closedJob = createPublicTestJob(JobStatus::Closed, 'Closed Job');
    $pdf = UploadedFile::fake()->create('cv.pdf', 200, 'application/pdf');

    $this->post(route('careers.submit', $closedJob), [
        'full_name' => 'Ani Wijaya',
        'email' => 'ani@example.com',
        'phone' => '081299988877',
        'cv' => $pdf,
    ])->assertSessionHasErrors('job');

    expect(Candidate::query()->count())->toBe(0);
    Bus::assertNotDispatched(ProcessCvExtractionJob::class);

    $openJob = createPublicTestJob(JobStatus::Open, 'Open Job');
    $txt = UploadedFile::fake()->create('cv.txt', 50, 'text/plain');

    $this->post(route('careers.submit', $openJob), [
        'full_name' => 'Ani Wijaya',
        'email' => 'ani@example.com',
        'phone' => '081299988877',
        'cv' => $txt,
    ])->assertSessionHasErrors('cv');
});

test('endpoint cv-file men-stream PDF same-origin untuk user terautentikasi dan menolak guest', function () {
    Storage::fake('r2');

    $candidate = Candidate::create([
        'full_name' => 'Rina Test',
        'email' => 'rina@example.com',
        'cv_storage_key' => 'cv/test/sample.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);
    Storage::disk('r2')->put('cv/test/sample.pdf', '%PDF-1.4 fake pdf content');

    $this->get(route('candidates.cv-file', $candidate))
        ->assertRedirect('/login');

    $hrUser = User::factory()->create(['role' => 'hr_staff', 'is_active' => true]);

    $this->actingAs($hrUser)
        ->get(route('candidates.cv-file', $candidate))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});
