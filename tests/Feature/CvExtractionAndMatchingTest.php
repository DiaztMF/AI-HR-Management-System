<?php

use App\Enums\ApplicationStage;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\UserRole;
use App\Jobs\ProcessCvExtractionJob;
use App\Jobs\RunAiMatchingJob;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\JobVacancy;
use App\Models\User;
use App\Services\AiClientService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    config()->set('inertia.testing.ensure_pages_exist', false);
    Storage::fake('r2');
});

function createMinimalTextPdf(string $text): string
{
    $escaped = str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    $stream = "BT\n/F1 12 Tf\n72 720 Td\n({$escaped}) Tj\nET";
    $len = strlen($stream);

    $objects = [
        "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        "4 0 obj\n<< /Length {$len} >>\nstream\n{$stream}\nendstream\nendobj\n",
        "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ];

    $pdf = "%PDF-1.4\n";
    $offsets = [0];

    foreach ($objects as $obj) {
        $offsets[] = strlen($pdf);
        $pdf .= $obj;
    }

    $xrefPos = strlen($pdf);
    $pdf .= "xref\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";

    for ($i = 1; $i <= count($objects); $i++) {
        $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
    }

    $pdf .= "trailer\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n{$xrefPos}\n%%EOF";

    return $pdf;
}

test('cv upload validates pdf only, max size, batch limit, and role', function (): void {
    $manager = User::factory()->create(['role' => UserRole::Management]);
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Laravel API',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $this->actingAs($manager)
        ->post(route('jobs.cv-upload', $job), [
            'files' => [UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf')],
        ])
        ->assertForbidden();

    $this->actingAs($hr)
        ->post(route('jobs.cv-upload', $job), [
            'files' => [UploadedFile::fake()->create('cv.docx', 100, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')],
        ])
        ->assertSessionHasErrors('files.0');

    $this->actingAs($hr)
        ->post(route('jobs.cv-upload', $job), [
            'files' => [UploadedFile::fake()->create('huge.pdf', 6000, 'application/pdf')],
        ])
        ->assertSessionHasErrors('files.0');

    $sixFiles = array_map(
        fn (int $i) => UploadedFile::fake()->create("cv-{$i}.pdf", 100, 'application/pdf'),
        range(1, 6),
    );

    $this->actingAs($hr)
        ->post(route('jobs.cv-upload', $job), ['files' => $sixFiles])
        ->assertSessionHasErrors('files');
});

test('hr staff can upload pdf cvs to r2 and dispatch extraction jobs', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Laravel API',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $this->actingAs($hr)
        ->post(route('jobs.cv-upload', $job), [
            'files' => [
                UploadedFile::fake()->create('andi.pdf', 200, 'application/pdf'),
                UploadedFile::fake()->create('rina.pdf', 250, 'application/pdf'),
            ],
        ])
        ->assertRedirect();

    expect(Candidate::count())->toBe(2)
        ->and(Application::count())->toBe(2);

    $candidate = Candidate::first();
    Storage::disk('r2')->assertExists($candidate->cv_storage_key);

    Queue::assertPushed(ProcessCvExtractionJob::class, 2);
    expect(AuditLog::where('action', 'upload_cv')->count())->toBe(2);
});

test('extraction and ai matching jobs run with automatic fallback when primary model returns 429', function (): void {
    Queue::fake([SyncGoogleSheetsJob::class]);

    config()->set('services.llm.base_url', 'https://9router.test/v1');
    config()->set('services.llm.api_key', 'test-key');
    config()->set('services.llm.primary_model', 'primary-vl');
    config()->set('services.llm.fallback_model', 'fallback-flash');

    $hr = User::factory()->create(['role' => UserRole::HrStaff]);
    $job = JobVacancy::create([
        'title' => 'Senior Laravel Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Build HR backend with Laravel and PostgreSQL.',
        'must_have_skills' => ['PHP', 'Laravel', 'PostgreSQL'],
        'nice_to_have_skills' => ['Docker'],
        'min_experience_years' => 3,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $pdfBytes = createMinimalTextPdf(
        'Andi Pratama - Senior Laravel Engineer with 5 years experience in PHP, Laravel, PostgreSQL, Docker, and REST APIs. Email: andi@example.com Phone: 081234567890'
    );
    $storageKey = 'cv/'.$job->id.'/andi.pdf';
    Storage::disk('r2')->put($storageKey, $pdfBytes);

    $candidate = Candidate::create([
        'cv_storage_key' => $storageKey,
        'extraction_status' => ExtractionStatus::Pending,
    ]);

    $application = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Applied,
    ]);

    Http::fake([
        'https://9router.test/v1/chat/completions' => function ($request) {
            $model = $request->data()['model'] ?? '';

            if ($model === 'primary-vl') {
                return Http::response(['error' => 'Rate limited'], 429);
            }

            $userContent = json_encode($request->data()['messages']);

            if (str_contains((string) $userContent, 'Ekstrak data CV')) {
                return Http::response([
                    'choices' => [[
                        'message' => [
                            'content' => json_encode([
                                'full_name' => 'Andi Pratama',
                                'email' => 'andi@example.com',
                                'phone' => '081234567890',
                                'education' => [['institution' => 'ITB', 'major' => 'Informatika', 'year' => '2019']],
                                'experience' => [['company' => 'PT Maju', 'role' => 'Laravel Developer', 'duration' => '5 tahun', 'summary' => 'Membangun REST API']],
                                'skills' => ['PHP', 'Laravel', 'PostgreSQL', 'Docker'],
                                'certifications' => ['AWS Certified'],
                            ]),
                        ],
                    ]],
                ], 200);
            }

            return Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'ai_match_score' => 91,
                            'ai_match_summary' => 'Kandidat sangat sesuai dengan kebutuhan Senior Laravel Engineer.',
                            'matched_requirements' => [['requirement' => 'Laravel', 'evidence' => '5 tahun pengalaman Laravel Developer']],
                            'missing_requirements' => [],
                        ]),
                    ],
                ]],
            ], 200);
        },
    ]);

    $aiClient = app(AiClientService::class);
    (new ProcessCvExtractionJob($candidate->id, $application->id))->handle($aiClient);
    (new RunAiMatchingJob($application->id))->handle($aiClient);

    $candidate->refresh();
    $application->refresh();

    expect($candidate->extraction_status)->toBe(ExtractionStatus::Ready)
        ->and($candidate->full_name)->toBe('Andi Pratama')
        ->and($candidate->skills_array)->toContain('Laravel')
        ->and($application->ai_match_score)->toBe(91)
        ->and($application->stage)->toBe(ApplicationStage::Applied);

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $q): bool => $q->entityType === 'candidate');
    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $q): bool => $q->entityType === 'application');
});

test('hr staff can view, update with hr notes, get presigned cv url, reprocess, and archive candidate', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Laravel API',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $storageKey = 'cv/'.$job->id.'/test.pdf';
    Storage::disk('r2')->put($storageKey, '%PDF-1.4 dummy');

    $candidate = Candidate::create([
        'full_name' => 'Initial Name',
        'email' => 'initial@example.com',
        'cv_storage_key' => $storageKey,
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $application = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Applied,
    ]);

    $this->actingAs($hr)
        ->get(route('candidates.show', $candidate))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('candidates/show')
            ->where('candidate.id', $candidate->id)
        );

    $this->actingAs($hr)
        ->getJson(route('candidates.cv-url', $candidate))
        ->assertOk()
        ->assertJsonStructure(['url', 'expires_at']);

    $this->actingAs($hr)
        ->patch(route('candidates.update', $candidate), [
            'full_name' => 'Verified Name',
            'email' => 'verified@example.com',
            'phone' => '0811111111',
            'skills_array' => ['PHP', 'Laravel'],
            'education_json' => [],
            'experience_json' => [],
            'certifications_json' => [],
            'application_id' => $application->id,
            'hr_notes' => 'Siap lanjut ke interview teknis.',
        ])
        ->assertRedirect();

    expect($candidate->fresh()->full_name)->toBe('Verified Name')
        ->and($application->fresh()->hr_notes)->toBe('Siap lanjut ke interview teknis.');

    $this->actingAs($hr)
        ->post(route('candidates.reprocess', $candidate))
        ->assertRedirect();

    expect($candidate->fresh()->extraction_status)->toBe(ExtractionStatus::Pending);
    Queue::assertPushed(ProcessCvExtractionJob::class);

    $this->actingAs($hr)
        ->delete(route('candidates.destroy', $candidate))
        ->assertRedirect();

    expect(Candidate::withTrashed()->find($candidate->id)?->trashed())->toBeTrue();
});

test('ai client handles 9router trailing data done and markdown wrapped json without response_format', function (): void {
    config()->set('services.llm.base_url', 'https://9router.test/v1');
    config()->set('services.llm.api_key', 'test-key');
    config()->set('services.llm.primary_model', 'cf/@cf/meta/llama-4-scout-17b-16e-instruct');

    $rawBody = json_encode([
        'choices' => [[
            'message' => [
                'role' => 'assistant',
                'content' => "Berikut hasilnya:\n```json\n{\"status\":\"ok\"}\n```",
            ],
        ]],
    ])."\ndata: [DONE]\n";

    Http::fake([
        'https://9router.test/v1/chat/completions' => function ($request) use ($rawBody) {
            expect($request->data())->not->toHaveKey('response_format');

            return Http::response($rawBody, 200, ['Content-Type' => 'application/json']);
        },
    ]);

    $aiClient = app(AiClientService::class);
    $result = $aiClient->chatJson(
        [['role' => 'user', 'content' => 'Ping']],
        ['status' => ['required', 'string']],
    );

    expect($result)->toBe(['status' => 'ok']);

    $toolMessage = $aiClient->chatWithTools(
        [['role' => 'user', 'content' => 'Ping']],
        [['type' => 'function', 'function' => ['name' => 'ping']]],
    );

    expect($toolMessage['role'])->toBe('assistant');
});
test('ai client falls back to secondary vision model when primary is rate limited', function (): void {
    config()->set('services.llm.base_url', 'https://9router.test/v1');
    config()->set('services.llm.api_key', 'test-key');
    config()->set('services.llm.primary_model', 'primary-vl');
    config()->set('services.llm.fallback_model', 'fallback-flash');

    $attemptedModels = [];

    Http::fake([
        'https://9router.test/v1/chat/completions' => function ($request) use (&$attemptedModels) {
            $model = $request->data()['model'] ?? '';
            $attemptedModels[] = $model;

            if ($model === 'primary-vl') {
                return Http::response(['error' => 'Rate limited'], 429);
            }

            return Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'full_name' => 'Fallback Name',
                            'email' => 'fallback@example.com',
                            'phone' => null,
                            'education' => [],
                            'experience' => [],
                            'skills' => ['PHP'],
                            'certifications' => [],
                        ]),
                    ],
                ]],
            ], 200);
        },
    ]);

    $aiClient = app(AiClientService::class);
    $result = $aiClient->chatJson(
        [['role' => 'user', 'content' => 'Extract CV']],
        [
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'education' => ['present', 'array'],
            'experience' => ['present', 'array'],
            'skills' => ['present', 'array'],
            'certifications' => ['present', 'array'],
        ],
    );

    expect($result['full_name'])->toBe('Fallback Name')
        ->and($result['email'])->toBe('fallback@example.com')
        ->and($attemptedModels)->toContain('primary-vl')
        ->and($attemptedModels)->toContain('fallback-flash');
});

test('ai client falls back to nvidia nim targets when 9router fails', function (): void {
    config()->set('services.llm.base_url', 'https://9router.test/v1');
    config()->set('services.llm.api_key', 'test-key');
    config()->set('services.llm.primary_model', '9router-primary');
    config()->set('services.llm.fallback_model', '');
    config()->set('services.gemini.api_key', '');
    config()->set('services.nvidia_nim.base_url', 'https://integrate.api.nvidia.com/v1');
    config()->set('services.nvidia_nim.api_key', 'nim-test-key');
    config()->set('services.nvidia_nim.primary_model', 'nim-primary');
    config()->set('services.nvidia_nim.fallback_model', 'nim-fallback');

    $attempted = [];

    Http::fake([
        'https://9router.test/v1/chat/completions' => function ($request) use (&$attempted) {
            $attempted[] = $request->data()['model'] ?? '';

            return Http::response(['error' => 'Unavailable'], 503);
        },
        'https://integrate.api.nvidia.com/v1/chat/completions' => function ($request) use (&$attempted) {
            $model = $request->data()['model'] ?? '';
            $attempted[] = $model;

            if ($model === 'nim-primary') {
                return Http::response(['error' => 'Rate limited'], 429);
            }

            return Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode(['status' => 'ok']),
                    ],
                ]],
            ], 200);
        },
    ]);

    $aiClient = app(AiClientService::class);
    $result = $aiClient->chatJson(
        [['role' => 'user', 'content' => 'Ping']],
        ['status' => ['required', 'string']],
    );

    expect($result)->toBe(['status' => 'ok'])
        ->and($attempted)->toBe(['9router-primary', 'nim-primary', 'nim-fallback']);
});
