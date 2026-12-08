<?php

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\EmploymentStatus;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\UserRole;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    config()->set('inertia.testing.ensure_pages_exist', false);
});

test('all active roles can list and filter employees', function (UserRole $role): void {
    $user = User::factory()->create(['role' => $role]);

    Employee::create([
        'employee_code' => 'EMP-2026-0001',
        'full_name' => 'Budi Santoso',
        'email' => 'budi@company.local',
        'department' => 'Engineering',
        'position' => 'Backend Engineer',
        'employment_status' => EmploymentStatus::Permanent,
        'join_date' => '2026-01-10',
        'is_active' => true,
    ]);

    Employee::create([
        'employee_code' => 'EMP-2026-0002',
        'full_name' => 'Maya Sari',
        'email' => 'maya@company.local',
        'department' => 'Product',
        'position' => 'Designer',
        'employment_status' => EmploymentStatus::Probation,
        'join_date' => '2026-02-01',
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->get(route('employees.index', ['department' => 'Engineering', 'employment_status' => EmploymentStatus::Permanent->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('employees/index')
            ->has('employees.data', 1)
            ->where('employees.data.0.employee_code', 'EMP-2026-0001')
        );
})->with([
    'admin' => [UserRole::Admin],
    'hr_staff' => [UserRole::HrStaff],
    'management' => [UserRole::Management],
]);

test('management cannot create, update, archive employees, or convert candidates', function (): void {
    $manager = User::factory()->create(['role' => UserRole::Management]);

    $employee = Employee::create([
        'employee_code' => 'EMP-2026-0010',
        'full_name' => 'Test Emp',
        'email' => 'emp@company.local',
        'department' => 'Engineering',
        'position' => 'Engineer',
        'employment_status' => EmploymentStatus::Permanent,
        'join_date' => '2026-01-10',
        'is_active' => true,
    ]);

    $job = JobVacancy::create([
        'title' => 'Engineer',
        'department' => 'Engineering',
        'location' => 'Remote',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Build',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 1,
        'status' => JobStatus::Open,
        'created_by' => $manager->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Hired Candidate',
        'email' => 'hired@example.com',
        'cv_storage_key' => 'cv/hired.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $application = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Hired,
    ]);

    $this->actingAs($manager)
        ->post(route('employees.store'), [
            'employee_code' => 'EMP-2026-0011',
            'full_name' => 'Blocked',
            'email' => 'blocked@company.local',
            'department' => 'Engineering',
            'position' => 'Engineer',
            'employment_status' => EmploymentStatus::Probation->value,
            'join_date' => '2026-03-01',
        ])
        ->assertForbidden();

    $this->actingAs($manager)
        ->patch(route('employees.update', $employee), [
            'employee_code' => $employee->employee_code,
            'full_name' => 'Blocked Update',
            'email' => $employee->email,
            'department' => 'Engineering',
            'position' => 'Senior Engineer',
            'employment_status' => EmploymentStatus::Permanent->value,
            'join_date' => '2026-01-10',
        ])
        ->assertForbidden();

    $this->actingAs($manager)
        ->delete(route('employees.destroy', $employee))
        ->assertForbidden();

    $this->actingAs($manager)
        ->post(route('applications.convert-employee', $application))
        ->assertForbidden();
});

test('hr staff can create, update, and soft delete employee with audit log and sheets sync', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $this->actingAs($hr)
        ->post(route('employees.store'), [
            'employee_code' => 'EMP-2026-0099',
            'full_name' => 'Raka Pratama',
            'email' => 'raka@company.local',
            'phone' => '08123456789',
            'department' => 'Finance',
            'position' => 'Accountant',
            'employment_status' => EmploymentStatus::Probation->value,
            'join_date' => '2026-04-01',
        ])
        ->assertRedirect();

    $employee = Employee::where('employee_code', 'EMP-2026-0099')->first();
    expect($employee)->not->toBeNull();

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $job): bool => $job->entityType === 'employee' && $job->entityId === $employee->id);

    $this->actingAs($hr)
        ->patch(route('employees.update', $employee), [
            'employee_code' => $employee->employee_code,
            'full_name' => 'Raka Pratama',
            'email' => $employee->email,
            'department' => 'Finance',
            'position' => 'Senior Accountant',
            'employment_status' => EmploymentStatus::Permanent->value,
            'join_date' => '2026-04-01',
            'is_active' => true,
        ])
        ->assertRedirect();

    expect($employee->fresh()->position)->toBe('Senior Accountant')
        ->and($employee->fresh()->employment_status)->toBe(EmploymentStatus::Permanent);

    $this->actingAs($hr)
        ->delete(route('employees.destroy', $employee))
        ->assertRedirect();

    $trashed = Employee::withTrashed()->find($employee->id);
    expect($trashed)->not->toBeNull()
        ->and($trashed->trashed())->toBeTrue()
        ->and($trashed->is_active)->toBeFalse();

    $archiveLog = AuditLog::where('action', 'archive_employee')
        ->where('entity_id', $employee->id)
        ->first();

    expect($archiveLog)->not->toBeNull()
        ->and($archiveLog->source)->toBe(AuditSource::Web);
});

test('hr staff can convert hired application to employee and double conversion is prevented', function (): void {
    Queue::fake();
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $job = JobVacancy::create([
        'title' => 'Frontend React Developer',
        'department' => 'Engineering',
        'location' => 'Remote',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'Build React SPA',
        'must_have_skills' => ['React', 'TypeScript'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Dimas Wijaya',
        'email' => 'dimas@example.com',
        'phone' => '081234567803',
        'cv_storage_key' => 'cv/dimas.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $nonHiredApp = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Interview,
    ]);

    $this->actingAs($hr)
        ->post(route('applications.convert-employee', $nonHiredApp))
        ->assertSessionHasErrors('stage');

    $nonHiredApp->update(['stage' => ApplicationStage::Hired]);

    $this->actingAs($hr)
        ->post(route('applications.convert-employee', $nonHiredApp))
        ->assertRedirect(route('employees.index'));

    $employee = Employee::where('candidate_id', $candidate->id)->first();
    expect($employee)->not->toBeNull()
        ->and($employee->full_name)->toBe('Dimas Wijaya')
        ->and($employee->department)->toBe('Engineering')
        ->and($employee->position)->toBe('Frontend React Developer')
        ->and($employee->employee_code)->toStartWith('EMP-');

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $queued): bool => $queued->entityType === 'employee' && $queued->entityId === $employee->id);

    $this->actingAs($hr)
        ->post(route('applications.convert-employee', $nonHiredApp))
        ->assertSessionHasErrors('candidate_id');
});

test('dashboard returns accurate kpi summary, funnel, department distribution, and recent activities', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    Employee::create([
        'employee_code' => 'EMP-2026-0101',
        'full_name' => 'Aktif 1',
        'email' => 'a1@company.local',
        'department' => 'Engineering',
        'position' => 'Dev',
        'employment_status' => EmploymentStatus::Permanent,
        'join_date' => '2026-01-01',
        'is_active' => true,
    ]);

    $job = JobVacancy::create([
        'title' => 'Backend Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'API',
        'must_have_skills' => ['PHP'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $admin->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Pelamar 1',
        'cv_storage_key' => 'cv/p1.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Interview,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('summary.active_employees_count', 1)
            ->where('summary.open_jobs_count', 1)
            ->where('summary.monthly_applications_count', 1)
            ->where('summary.interview_offering_count', 1)
            ->has('summary.recruitment_funnel', 6)
            ->where('summary.department_distribution.0.department', 'Engineering')
            ->where('summary.department_distribution.0.count', 1)
        );
});
