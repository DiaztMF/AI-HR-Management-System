<?php

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\UserRole;
use App\Jobs\ReconcileGoogleSheetsJob;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    config()->set('inertia.testing.ensure_pages_exist', false);
});

test('all active roles can view jobs and applications pipeline', function (UserRole $role): void {
    $user = User::factory()->create(['role' => $role]);
    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Build APIs',
        'must_have_skills' => ['PHP', 'Laravel'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->get(route('jobs.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('jobs/index')
            ->has('jobs.data', 1)
        );

    $this->actingAs($user)
        ->get(route('jobs.show', $job))
        ->assertOk();

    $this->actingAs($user)
        ->get(route('jobs.applications.index', $job))
        ->assertOk();
})->with([
    'admin' => [UserRole::Admin],
    'hr_staff' => [UserRole::HrStaff],
    'management' => [UserRole::Management],
]);

test('management cannot create or update jobs or application stages', function (): void {
    $manager = User::factory()->create(['role' => UserRole::Management]);
    $job = JobVacancy::create([
        'title' => 'QA Engineer',
        'department' => 'Engineering',
        'location' => 'Remote',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Test apps',
        'must_have_skills' => ['Playwright'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 1,
        'status' => JobStatus::Open,
        'created_by' => $manager->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Test Candidate',
        'cv_storage_key' => 'cv/test.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $application = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Applied,
    ]);

    $this->actingAs($manager)
        ->post(route('jobs.store'), [
            'title' => 'Blocked Job',
            'department' => 'Engineering',
            'location' => 'Remote',
            'employment_type' => EmploymentType::FullTime->value,
            'description' => 'Blocked',
            'must_have_skills' => ['PHP'],
            'min_experience_years' => 1,
            'status' => JobStatus::Open->value,
        ])
        ->assertForbidden();

    $this->actingAs($manager)
        ->patch(route('jobs.update', $job), [
            'title' => 'Blocked Edit',
            'department' => 'Engineering',
            'location' => 'Remote',
            'employment_type' => EmploymentType::FullTime->value,
            'description' => 'Blocked',
            'must_have_skills' => ['PHP'],
            'min_experience_years' => 1,
            'status' => JobStatus::Closed->value,
        ])
        ->assertForbidden();

    $this->actingAs($manager)
        ->patch(route('applications.stage.update', $application), [
            'stage' => ApplicationStage::Interview->value,
        ])
        ->assertForbidden();
});

test('hr staff can create and update job vacancy with audit log and sheets sync', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $this->actingAs($hr)
        ->post(route('jobs.store'), [
            'title' => 'Product Designer',
            'department' => 'Product',
            'location' => 'Jakarta',
            'employment_type' => EmploymentType::FullTime->value,
            'description' => 'Design UI/UX',
            'must_have_skills' => ['Figma', 'Design System'],
            'nice_to_have_skills' => ['Prototyping'],
            'min_experience_years' => 2,
            'status' => JobStatus::Open->value,
        ])
        ->assertRedirect();

    $job = JobVacancy::where('title', 'Product Designer')->first();

    expect($job)->not->toBeNull()
        ->and($job->must_have_skills)->toBe(['Figma', 'Design System']);

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $queued): bool => $queued->entityType === 'job_vacancy' && $queued->entityId === $job->id);

    $this->actingAs($hr)
        ->patch(route('jobs.update', $job), [
            'title' => 'Senior Product Designer',
            'department' => 'Product',
            'location' => 'Remote',
            'employment_type' => EmploymentType::Contract->value,
            'description' => 'Lead UI/UX',
            'must_have_skills' => ['Figma'],
            'min_experience_years' => 4,
            'status' => JobStatus::Closed->value,
        ])
        ->assertRedirect();

    $job->refresh();

    expect($job->title)->toBe('Senior Product Designer')
        ->and($job->status)->toBe(JobStatus::Closed);

    $updateLog = AuditLog::where('action', 'update_job_vacancy')
        ->where('entity_id', $job->id)
        ->first();

    expect($updateLog)->not->toBeNull()
        ->and($updateLog->source)->toBe(AuditSource::Web)
        ->and($updateLog->before_json['title'])->toBe('Product Designer')
        ->and($updateLog->after_json['title'])->toBe('Senior Product Designer');
});

test('applications can be filtered by stage, sorted by ai score, and moved across stages', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Data Analyst',
        'department' => 'Data',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Analyze data',
        'must_have_skills' => ['SQL'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 1,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $candidateLow = Candidate::create([
        'full_name' => 'Low Score',
        'cv_storage_key' => 'cv/1.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $candidateHigh = Candidate::create([
        'full_name' => 'High Score',
        'cv_storage_key' => 'cv/2.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $appLow = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidateLow->id,
        'stage' => ApplicationStage::Applied,
        'ai_match_score' => 45,
    ]);

    $appHigh = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidateHigh->id,
        'stage' => ApplicationStage::Applied,
        'ai_match_score' => 92,
    ]);

    $this->actingAs($hr)
        ->get(route('jobs.applications.index', [
            'job' => $job->id,
            'sort' => 'ai_match_score',
            'direction' => 'desc',
            'stage' => ApplicationStage::Applied->value,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('jobs/applications')
            ->has('applications', 2)
            ->where('applications.0.id', $appHigh->id)
            ->where('applications.1.id', $appLow->id)
        );

    $this->actingAs($hr)
        ->patch(route('applications.stage.update', $appHigh), [
            'stage' => ApplicationStage::Interview->value,
        ])
        ->assertRedirect();

    expect($appHigh->fresh()->stage)->toBe(ApplicationStage::Interview);

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $queued): bool => $queued->entityType === 'application' && $queued->entityId === $appHigh->id);

    $stageLog = AuditLog::where('action', 'update_application_stage')
        ->where('entity_id', $appHigh->id)
        ->first();

    expect($stageLog)->not->toBeNull()
        ->and($stageLog->before_json['stage'])->toBe(ApplicationStage::Applied->value)
        ->and($stageLog->after_json['stage'])->toBe(ApplicationStage::Interview->value);
});

test('archiving a candidate redirects to job applications and excludes archived candidate from kanban, job counts, and dashboard', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Build APIs',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Archived Candidate',
        'email' => 'archived@example.com',
        'skills_array' => ['PHP'],
        'cv_storage_key' => 'cvs/archived.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Applied,
        'ai_match_score' => 90,
    ]);

    $this->actingAs($hr)
        ->delete(route('candidates.destroy', $candidate))
        ->assertRedirect(route('jobs.applications.index', $job));

    Queue::assertPushed(ReconcileGoogleSheetsJob::class);

    $this->actingAs($hr)
        ->get(route('jobs.applications.index', $job))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('applications', 0));

    $this->actingAs($hr)
        ->get(route('jobs.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('jobs.data.0.applications_count', 0));

    $this->actingAs($hr)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('summary.monthly_applications_count', 0));
});
