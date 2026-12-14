<?php

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\EmploymentStatus;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\SyncStatus;
use App\Enums\UserRole;
use App\Jobs\ReconcileGoogleSheetsJob;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\IntegrationSetting;
use App\Models\JobVacancy;
use App\Models\SyncLog;
use App\Models\TelegramBinding;
use App\Models\TelegramLinkCode;
use App\Models\TelegramPendingAction;
use App\Models\User;
use App\Services\GoogleSheetsService;
use Google\Service\Sheets;
use Google\Service\Sheets\ValueRange;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    config()->set('inertia.testing.ensure_pages_exist', false);
    config()->set('services.telegram.bot_token', 'test-bot-token');
    config()->set('services.telegram.webhook_secret', 'secret-123');
    config()->set('services.llm.base_url', 'https://9router.test/v1');
    config()->set('services.llm.api_key', 'test-llm-key');
    config()->set('services.llm.primary_model', 'kc/google/gemini-2.5-flash');
});

test('admin can configure sheets settings and trigger resync while hr staff cannot', function (): void {
    Queue::fake();
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    Employee::create([
        'employee_code' => 'EMP-2026-0001',
        'full_name' => 'Budi',
        'email' => 'budi@company.local',
        'department' => 'Engineering',
        'position' => 'Dev',
        'employment_status' => EmploymentStatus::Permanent,
        'join_date' => '2026-01-01',
        'is_active' => true,
    ]);

    $this->actingAs($hr)
        ->put(route('integrations.sheets.update'), ['spreadsheet_id' => 'sheet-abc'])
        ->assertForbidden();

    $this->actingAs($hr)
        ->post(route('integrations.sheets.resync'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->put(route('integrations.sheets.update'), ['spreadsheet_id' => 'sheet-abc-123'])
        ->assertRedirect();

    expect(IntegrationSetting::where('key', 'google_spreadsheet_id')->value('value'))->toBe('sheet-abc-123');

    $this->actingAs($admin)
        ->post(route('integrations.sheets.resync'))
        ->assertRedirect();

    Queue::assertPushed(ReconcileGoogleSheetsJob::class);
});

test('reconcile job clears stale rows and writes exact db rows for all sheets tabs', function (): void {
    IntegrationSetting::create(['key' => 'google_spreadsheet_id', 'value' => 'sheet-reconcile-1']);

    $employee = Employee::create([
        'employee_code' => 'EMP-2026-0001',
        'full_name' => 'Budi',
        'email' => 'budi@company.local',
        'department' => 'Engineering',
        'position' => 'Dev',
        'employment_status' => EmploymentStatus::Permanent,
        'join_date' => '2026-01-01',
        'is_active' => true,
    ]);

    $valuesResource = Mockery::mock();
    $valuesResource->shouldReceive('get')
        ->times(4)
        ->andReturn(new ValueRange([
            'values' => [
                ['record_id'],
                ['stale-id-1'],
                ['stale-id-2'],
            ],
        ]));
    $valuesResource->shouldReceive('clear')->times(4);
    $valuesResource->shouldReceive('update')
        ->times(4)
        ->withArgs(function (string $spreadsheetId, string $range, ValueRange $body) use ($employee): bool {
            if ($range === 'Employees!A1') {
                $rows = $body->getValues();

                return count($rows) === 2 && ($rows[1][0] ?? null) === $employee->id;
            }

            return true;
        });

    $sheetsClient = Mockery::mock(Sheets::class);
    $sheetsClient->spreadsheets_values = $valuesResource;

    $stats = app(GoogleSheetsService::class)->reconcileAllTabs($sheetsClient);

    expect($stats['Employees'])->toBe(['previous_rows' => 2, 'synced_rows' => 1])
        ->and($stats['Jobs'])->toBe(['previous_rows' => 2, 'synced_rows' => 0]);

    $mockService = Mockery::mock(GoogleSheetsService::class);
    $mockService->shouldReceive('resolveSpreadsheetId')->once()->andReturn('sheet-reconcile-1');
    $mockService->shouldReceive('reconcileAllTabs')->once()->andReturn($stats);

    (new ReconcileGoogleSheetsJob)->handle($mockService);

    expect(SyncLog::where('entity_type', 'all_tabs')
        ->where('operation', 'reconcile')
        ->where('status', SyncStatus::Success)
        ->exists())->toBeTrue();
});

test('any active user can generate a 6-digit telegram link code', function (): void {
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    $response = $this->actingAs($hr)
        ->postJson(route('integrations.telegram.link-code'))
        ->assertOk()
        ->assertJsonStructure(['code', 'expires_at']);

    $code = $response->json('code');

    expect($code)->toHaveLength(6)
        ->and(TelegramLinkCode::where('code', $code)->where('user_id', $hr->id)->exists())->toBeTrue();
});

test('audit logs hide json diffs for management and block hr staff', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $manager = User::factory()->create(['role' => UserRole::Management]);
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    AuditLog::create([
        'actor_user_id' => $admin->id,
        'source' => AuditSource::Web,
        'action' => 'update_employee',
        'entity_type' => 'Employee',
        'entity_id' => 'emp-1',
        'before_json' => ['position' => 'Junior'],
        'after_json' => ['position' => 'Senior'],
    ]);

    $this->actingAs($hr)->get(route('audit-logs.index'))->assertForbidden();
    $this->actingAs($hr)->get(route('sync-logs.index'))->assertForbidden();

    $this->actingAs($admin)
        ->get(route('audit-logs.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('logs/audit')
            ->where('logs.data.0.after_json.position', 'Senior')
        );

    $this->actingAs($manager)
        ->get(route('audit-logs.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('logs/audit')
            ->where('logs.data.0.before_json', null)
            ->where('logs.data.0.after_json', null)
        );
});

test('sync google sheets job records success and failure in sync_logs', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    IntegrationSetting::create([
        'key' => 'google_spreadsheet_id',
        'value' => 'sheet-123',
        'updated_by' => $admin->id,
    ]);

    $mock = Mockery::mock(GoogleSheetsService::class)->makePartial();
    $mock->shouldReceive('syncEntity')->once()->with('employee', 'emp-1')->andReturnNull();
    app()->instance(GoogleSheetsService::class, $mock);

    (new SyncGoogleSheetsJob('employee', 'emp-1', 'upsert'))->handle($mock);

    expect(SyncLog::where('entity_id', 'emp-1')->value('status'))->toBe(SyncStatus::Success);

    $failMock = Mockery::mock(GoogleSheetsService::class)->makePartial();
    $failMock->shouldReceive('syncEntity')->once()->andThrow(new RuntimeException('Rate limit 429'));

    expect(fn () => (new SyncGoogleSheetsJob('employee', 'emp-2', 'upsert'))->handle($failMock))
        ->toThrow(RuntimeException::class);

    $failedLog = SyncLog::where('entity_id', 'emp-2')->first();
    expect($failedLog?->status)->toBe(SyncStatus::Failed)
        ->and($failedLog?->error_message)->toContain('Rate limit 429');
});

test('telegram webhook rejects invalid secret token and links user via /link code', function (): void {
    Http::fake();

    $this->postJson(route('webhooks.telegram'), ['message' => []])
        ->assertUnauthorized();

    $hr = User::factory()->create(['role' => UserRole::HrStaff]);
    TelegramLinkCode::create([
        'code' => '654321',
        'user_id' => $hr->id,
        'expires_at' => now()->addMinutes(10),
    ]);

    $this->withHeaders(['X-Telegram-Bot-Api-Secret-Token' => 'secret-123'])
        ->postJson(route('webhooks.telegram'), [
            'message' => [
                'chat' => ['id' => 999001, 'type' => 'private'],
                'from' => ['id' => 999001, 'username' => 'hr_siti'],
                'text' => '/link 654321',
            ],
        ])
        ->assertOk();

    expect(TelegramBinding::where('telegram_user_id', '999001')->where('user_id', $hr->id)->exists())->toBeTrue()
        ->and(TelegramLinkCode::find('654321')?->used_at)->not->toBeNull();
});

test('telegram bot rejects stage update from management and executes 2-step confirmation for hr staff', function (): void {
    Queue::fake([SyncGoogleSheetsJob::class]);

    $manager = User::factory()->create(['role' => UserRole::Management]);
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    TelegramBinding::create([
        'user_id' => $manager->id,
        'telegram_user_id' => '1001',
        'telegram_username' => 'mgr',
        'verified_at' => now(),
        'is_revoked' => false,
    ]);

    TelegramBinding::create([
        'user_id' => $hr->id,
        'telegram_user_id' => '1002',
        'telegram_username' => 'hr_staff',
        'verified_at' => now(),
        'is_revoked' => false,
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
        'created_by' => $hr->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Andi Pratama',
        'cv_storage_key' => 'cv/andi.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    $application = Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Applied,
    ]);

    Http::fake([
        'https://9router.test/v1/chat/completions' => Http::response([
            'choices' => [[
                'message' => [
                    'role' => 'assistant',
                    'content' => null,
                    'tool_calls' => [[
                        'id' => 'call_stage_1',
                        'type' => 'function',
                        'function' => [
                            'name' => 'request_stage_update',
                            'arguments' => json_encode([
                                'candidate_name' => 'Andi Pratama',
                                'new_stage' => 'interview',
                            ]),
                        ],
                    ]],
                ],
            ]],
        ], 200),
        'https://api.telegram.org/*' => Http::response(['ok' => true], 200),
    ]);

    // 1. Management tries to update stage -> politely rejected, no pending action created
    $this->withHeaders(['X-Telegram-Bot-Api-Secret-Token' => 'secret-123'])
        ->postJson(route('webhooks.telegram'), [
            'message' => [
                'chat' => ['id' => 1001, 'type' => 'private'],
                'from' => ['id' => 1001, 'username' => 'mgr'],
                'text' => 'Ubah status Andi Pratama menjadi interview',
            ],
        ])
        ->assertOk();

    expect(TelegramPendingAction::count())->toBe(0);

    // 2. HR Staff requests stage update -> creates pending action with inline confirmation
    $this->withHeaders(['X-Telegram-Bot-Api-Secret-Token' => 'secret-123'])
        ->postJson(route('webhooks.telegram'), [
            'message' => [
                'chat' => ['id' => 1002, 'type' => 'private'],
                'from' => ['id' => 1002, 'username' => 'hr_staff'],
                'text' => 'Ubah status Andi Pratama menjadi interview',
            ],
        ])
        ->assertOk();

    $pending = TelegramPendingAction::where('user_id', $hr->id)->first();
    expect($pending)->not->toBeNull()
        ->and($pending->status)->toBe('pending')
        ->and($application->fresh()->stage)->toBe(ApplicationStage::Applied);

    // 3. HR Staff clicks "Konfirmasi" inline button -> updates stage, logs telegram audit, dispatches Sheets sync
    $this->withHeaders(['X-Telegram-Bot-Api-Secret-Token' => 'secret-123'])
        ->postJson(route('webhooks.telegram'), [
            'callback_query' => [
                'id' => 'cb-1',
                'from' => ['id' => 1002, 'username' => 'hr_staff'],
                'data' => 'confirm_action:'.$pending->id,
                'message' => [
                    'chat' => ['id' => 1002, 'type' => 'private'],
                ],
            ],
        ])
        ->assertOk();

    expect($application->fresh()->stage)->toBe(ApplicationStage::Interview)
        ->and($pending->fresh()->status)->toBe('confirmed');

    $audit = AuditLog::where('source', AuditSource::Telegram)
        ->where('entity_id', $application->id)
        ->first();

    expect($audit)->not->toBeNull()
        ->and($audit->actor_user_id)->toBe($hr->id);

    Queue::assertPushed(SyncGoogleSheetsJob::class, fn (SyncGoogleSheetsJob $q): bool => $q->entityType === 'application' && $q->entityId === $application->id);
});

test('telegram bot executes read tool search_candidates case-insensitively by skill', function (): void {
    $hr = User::factory()->create(['role' => UserRole::HrStaff]);

    TelegramBinding::create([
        'user_id' => $hr->id,
        'telegram_user_id' => '2001',
        'telegram_username' => 'hr_read',
        'verified_at' => now(),
        'is_revoked' => false,
    ]);

    $job = JobVacancy::create([
        'title' => 'Laravel Engineer',
        'department' => 'Engineering',
        'location' => 'Jakarta',
        'employment_type' => EmploymentType::FullTime,
        'description' => 'API',
        'must_have_skills' => ['Laravel'],
        'nice_to_have_skills' => [],
        'min_experience_years' => 2,
        'status' => JobStatus::Open,
        'created_by' => $hr->id,
    ]);

    $candidate = Candidate::create([
        'full_name' => 'Andi Pratama',
        'skills_array' => ['PHP', 'Laravel', 'PostgreSQL'],
        'cv_storage_key' => 'cv/andi.pdf',
        'extraction_status' => ExtractionStatus::Ready,
    ]);

    Application::create([
        'job_vacancy_id' => $job->id,
        'candidate_id' => $candidate->id,
        'stage' => ApplicationStage::Screening,
        'ai_match_score' => 89,
    ]);

    $callCount = 0;

    Http::fake([
        'https://9router.test/v1/chat/completions' => function ($request) use (&$callCount) {
            $callCount++;

            if ($callCount === 1) {
                return Http::response([
                    'choices' => [[
                        'message' => [
                            'role' => 'assistant',
                            'content' => null,
                            'tool_calls' => [[
                                'id' => 'call_search_1',
                                'type' => 'function',
                                'function' => [
                                    'name' => 'search_candidates',
                                    'arguments' => json_encode(['skills' => 'laravel']),
                                ],
                            ]],
                        ],
                    ]],
                ], 200);
            }

            $messages = $request->data()['messages'] ?? [];
            $toolPayload = json_decode((string) end($messages)['content'], true);
            expect($toolPayload['results'])->toHaveCount(1)
                ->and($toolPayload['results'][0]['full_name'])->toBe('Andi Pratama');

            return Http::response([
                'choices' => [[
                    'message' => [
                        'role' => 'assistant',
                        'content' => 'Ditemukan 1 kandidat dengan skill Laravel: Andi Pratama (skor 89).',
                    ],
                ]],
            ], 200);
        },
        'https://api.telegram.org/*' => Http::response(['ok' => true], 200),
    ]);

    $this->withHeaders(['X-Telegram-Bot-Api-Secret-Token' => 'secret-123'])
        ->postJson(route('webhooks.telegram'), [
            'message' => [
                'chat' => ['id' => 2001, 'type' => 'private'],
                'from' => ['id' => 2001, 'username' => 'hr_read'],
                'text' => 'Cari kandidat dengan skill laravel',
            ],
        ])
        ->assertOk();

    expect($callCount)->toBe(2);
});
