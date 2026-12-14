<?php

namespace App\Services;

use App\Enums\ApplicationStage;
use App\Enums\AuditSource;
use App\Enums\UserRole;
use App\Jobs\SyncGoogleSheetsJob;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\JobVacancy;
use App\Models\TelegramBinding;
use App\Models\TelegramLinkCode;
use App\Models\TelegramPendingAction;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * Memproses update chat privat Telegram, penautan akun /link, Tool Calling AI berbasis role, dan konfirmasi 2 langkah.
 */
class TelegramBotService
{
    public function __construct(
        private readonly AiClientService $aiClient,
    ) {}

    /**
     * Menangani seluruh webhook update dari Telegram (pesan teks maupun callback tombol inline) khusus private chat.
     *
     * @param  array<string, mixed>  $update
     */
    public function handleUpdate(array $update): void
    {
        if (isset($update['callback_query']) && is_array($update['callback_query'])) {
            $this->handleCallbackQuery($update['callback_query']);

            return;
        }

        $message = $update['message'] ?? null;
        if (! is_array($message)) {
            return;
        }

        $chat = $message['chat'] ?? null;
        if (! is_array($chat) || ($chat['type'] ?? '') !== 'private') {
            return;
        }

        $chatId = (string) ($chat['id'] ?? '');
        $from = $message['from'] ?? [];
        $telegramUserId = (string) ($from['id'] ?? '');
        $telegramUsername = is_string($from['username'] ?? null) ? $from['username'] : null;
        $text = trim((string) ($message['text'] ?? ''));

        if ($chatId === '' || $telegramUserId === '' || $text === '') {
            return;
        }

        if (preg_match('/^\/link\s+(\S+)$/i', $text, $matches) === 1) {
            $this->handleLinkCommand($chatId, $telegramUserId, $telegramUsername, trim($matches[1]));

            return;
        }

        $binding = $this->resolveActiveBinding($telegramUserId);
        if ($binding === null) {
            $this->sendMessage($chatId, 'Akun Telegram Anda belum tertaut atau akun web tidak aktif. Silakan buat kode di menu Integrasi web lalu kirim /link KODE.');

            return;
        }

        $this->handleNaturalLanguageMessage($chatId, $telegramUserId, $binding->user, $text);
    }

    private function handleLinkCommand(string $chatId, string $telegramUserId, ?string $telegramUsername, string $code): void
    {
        $linkCode = TelegramLinkCode::with('user')
            ->where('code', $code)
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->first();

        if ($linkCode === null || ! $linkCode->user->is_active) {
            $this->sendMessage($chatId, 'Kode verifikasi tidak valid atau sudah kedaluwarsa.');

            return;
        }

        $linkCode->update(['used_at' => now()]);

        TelegramBinding::updateOrCreate(
            ['telegram_user_id' => $telegramUserId],
            [
                'user_id' => $linkCode->user_id,
                'telegram_username' => $telegramUsername,
                'verified_at' => now(),
                'is_revoked' => false,
            ],
        );

        $this->sendMessage($chatId, "Akun Telegram berhasil ditautkan ke {$linkCode->user->name} ({$linkCode->user->role->value}).");
    }

    private function handleNaturalLanguageMessage(string $chatId, string $telegramUserId, User $user, string $text): void
    {
        $cacheKey = 'telegram_chat:'.$telegramUserId;
        /** @var array<int, array<string, mixed>> $history */
        $history = Cache::get($cacheKey, []);

        $messages = array_merge(
            [[
                'role' => 'system',
                'content' => "Anda adalah asisten HR AI. Role pengguna saat ini: {$user->role->value}. Selalu gunakan tool yang tersedia untuk mengambil atau memperbarui data HR. Jangan pernah mengarang data. Jika role adalah 'management' dan meminta ubah data, tolak dengan sopan.",
            ]],
            $history,
            [['role' => 'user', 'content' => $text]],
        );

        $aiMessage = $this->aiClient->chatWithTools($messages, $this->toolDefinitions());
        $toolCalls = $aiMessage['tool_calls'] ?? null;

        if (! is_array($toolCalls) || $toolCalls === []) {
            $reply = is_string($aiMessage['content'] ?? null) && trim($aiMessage['content']) !== ''
                ? $aiMessage['content']
                : 'Maaf, saya belum memahami permintaan tersebut.';

            $this->rememberChatTurn($cacheKey, $history, $text, $reply);
            $this->sendMessage($chatId, $reply);

            return;
        }

        $toolCall = $toolCalls[0];
        $functionName = (string) ($toolCall['function']['name'] ?? '');
        $rawArgs = (string) ($toolCall['function']['arguments'] ?? '{}');
        $args = json_decode($rawArgs, true);
        if (! is_array($args)) {
            $args = [];
        }

        if ($functionName === 'request_stage_update') {
            $this->handleRequestStageUpdate($chatId, $user, $args);

            return;
        }

        $toolResult = $this->executeReadTool($functionName, $args);
        $followUpMessages = array_merge($messages, [
            $aiMessage,
            [
                'role' => 'tool',
                'tool_call_id' => (string) ($toolCall['id'] ?? 'call_1'),
                'content' => json_encode($toolResult, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            ],
        ]);

        $finalMessage = $this->aiClient->chatWithTools($followUpMessages, []);
        $reply = is_string($finalMessage['content'] ?? null) && trim($finalMessage['content']) !== ''
            ? $finalMessage['content']
            : 'Data berhasil diambil.';

        $this->rememberChatTurn($cacheKey, $history, $text, $reply);
        $this->sendMessage($chatId, $reply);
    }

    /**
     * @param  array<string, mixed>  $args
     */
    private function handleRequestStageUpdate(string $chatId, User $user, array $args): void
    {
        if (! in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true)) {
            $this->sendMessage($chatId, 'Maaf, akun dengan role Management hanya memiliki akses baca dan tidak dapat mengubah status kandidat.');

            return;
        }

        $newStage = ApplicationStage::tryFrom((string) ($args['new_stage'] ?? ''));
        if ($newStage === null) {
            $this->sendMessage($chatId, 'Tahap seleksi tujuan tidak valid. Gunakan salah satu: applied, screening, interview, offering, hired, rejected.');

            return;
        }

        $applicationId = is_string($args['application_id'] ?? null) ? trim($args['application_id']) : '';
        if ($applicationId !== '') {
            $application = Application::with(['candidate', 'jobVacancy'])->find($applicationId);
            if ($application === null) {
                $this->sendMessage($chatId, 'Lamaran kandidat tidak ditemukan.');

                return;
            }

            $this->sendStageConfirmation($chatId, $user, $application, $newStage);

            return;
        }

        $candidateName = trim((string) ($args['candidate_name'] ?? ''));
        if ($candidateName === '') {
            $this->sendMessage($chatId, 'Sebutkan nama kandidat yang ingin diperbarui statusnya.');

            return;
        }

        $matches = Application::with(['candidate', 'jobVacancy'])
            ->whereHas('candidate', fn (Builder $q) => $q->whereLike('full_name', "%{$candidateName}%"))
            ->limit(5)
            ->get();

        if ($matches->isEmpty()) {
            $this->sendMessage($chatId, "Kandidat dengan nama \"{$candidateName}\" tidak ditemukan.");

            return;
        }

        if ($matches->count() > 1) {
            $buttons = $matches->map(fn (Application $app): array => [[
                'text' => sprintf('%s — %s', $app->candidate->full_name ?? 'Kandidat', $app->jobVacancy->title ?? 'Lowongan'),
                'callback_data' => sprintf('select_app:%s:%s', $app->id, $newStage->value),
            ]])->all();

            $this->sendMessage($chatId, "Ditemukan lebih dari satu kandidat bernama \"{$candidateName}\". Silakan pilih:", [
                'inline_keyboard' => $buttons,
            ]);

            return;
        }

        /** @var Application $single */
        $single = $matches->first();
        $this->sendStageConfirmation($chatId, $user, $single, $newStage);
    }

    private function sendStageConfirmation(string $chatId, User $user, Application $application, ApplicationStage $newStage): void
    {
        $pending = TelegramPendingAction::create([
            'user_id' => $user->id,
            'action_type' => 'update_application_stage',
            'payload_json' => [
                'application_id' => $application->id,
                'new_stage' => $newStage->value,
            ],
            'status' => 'pending',
            'expires_at' => now()->addMinutes(5),
        ]);

        $candidateName = $application->candidate->full_name ?? 'Kandidat';
        $jobTitle = $application->jobVacancy->title ?? 'Lowongan';
        $summary = "Konfirmasi perubahan tahap:\n• Kandidat: {$candidateName}\n• Lowongan: {$jobTitle}\n• Tahap: {$application->stage->value} → {$newStage->value}\n\nBerlaku 5 menit.";

        $this->sendMessage($chatId, $summary, [
            'inline_keyboard' => [[
                ['text' => 'Konfirmasi', 'callback_data' => 'confirm_action:'.$pending->id],
                ['text' => 'Batal', 'callback_data' => 'cancel_action:'.$pending->id],
            ]],
        ]);
    }

    /**
     * @param  array<string, mixed>  $callbackQuery
     */
    private function handleCallbackQuery(array $callbackQuery): void
    {
        $callbackId = (string) ($callbackQuery['id'] ?? '');
        $data = (string) ($callbackQuery['data'] ?? '');
        $telegramUserId = (string) ($callbackQuery['from']['id'] ?? '');
        $message = $callbackQuery['message'] ?? [];
        $chat = is_array($message) ? ($message['chat'] ?? []) : [];

        if (! is_array($chat) || ($chat['type'] ?? '') !== 'private') {
            return;
        }

        $chatId = (string) ($chat['id'] ?? '');
        $binding = $this->resolveActiveBinding($telegramUserId);

        if ($binding === null) {
            $this->answerCallbackQuery($callbackId, 'Akun tidak aktif atau belum tertaut.');

            return;
        }

        $user = $binding->user;

        if (str_starts_with($data, 'select_app:')) {
            $parts = explode(':', $data);
            $appId = $parts[1] ?? '';
            $stage = ApplicationStage::tryFrom($parts[2] ?? '');
            $application = Application::with(['candidate', 'jobVacancy'])->find($appId);

            if ($application !== null && $stage !== null) {
                $this->sendStageConfirmation($chatId, $user, $application, $stage);
            }

            $this->answerCallbackQuery($callbackId);

            return;
        }

        if (str_starts_with($data, 'cancel_action:')) {
            $pendingId = substr($data, strlen('cancel_action:'));
            TelegramPendingAction::where('id', $pendingId)
                ->where('user_id', $user->id)
                ->where('status', 'pending')
                ->update(['status' => 'cancelled']);

            $this->answerCallbackQuery($callbackId, 'Aksi dibatalkan.');
            $this->sendMessage($chatId, 'Perubahan status kandidat dibatalkan.');

            return;
        }

        if (str_starts_with($data, 'confirm_action:')) {
            $pendingId = substr($data, strlen('confirm_action:'));
            $pending = TelegramPendingAction::where('id', $pendingId)
                ->where('user_id', $user->id)
                ->where('status', 'pending')
                ->where('expires_at', '>', now())
                ->first();

            if ($pending === null) {
                $this->answerCallbackQuery($callbackId, 'Konfirmasi sudah kedaluwarsa atau tidak valid.');

                return;
            }

            if (! in_array($user->role, [UserRole::Admin, UserRole::HrStaff], true)) {
                $this->answerCallbackQuery($callbackId, 'Tidak memiliki izin.');

                return;
            }

            $applicationId = (string) ($pending->payload_json['application_id'] ?? '');
            $newStage = (string) ($pending->payload_json['new_stage'] ?? '');
            $application = Application::with('candidate')->find($applicationId);

            if ($application === null || ApplicationStage::tryFrom($newStage) === null) {
                $this->answerCallbackQuery($callbackId, 'Data lamaran tidak ditemukan.');

                return;
            }

            $before = ['stage' => $application->stage->value];
            $application->update(['stage' => $newStage]);
            $pending->update(['status' => 'confirmed']);

            AuditLogger::log(
                actor: $user,
                source: AuditSource::Telegram,
                action: 'update_application_stage',
                entity: $application,
                before: $before,
                after: ['stage' => $newStage],
            );

            SyncGoogleSheetsJob::dispatch('application', $application->id, 'upsert');

            $this->answerCallbackQuery($callbackId, 'Berhasil diperbarui.');
            $candidateName = $application->candidate->full_name ?? 'Kandidat';
            $this->sendMessage($chatId, "Status {$candidateName} berhasil diubah menjadi {$newStage}.");
        }
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function executeReadTool(string $name, array $args): array
    {
        return match ($name) {
            'get_employee_stats' => $this->toolEmployeeStats($args),
            'get_recruitment_stats' => $this->toolRecruitmentStats($args),
            'search_employees' => ['results' => $this->toolSearchEmployees($args)],
            'search_candidates' => ['results' => $this->toolSearchCandidates($args)],
            'get_candidate_summary' => $this->toolCandidateSummary($args),
            default => ['error' => 'Tool tidak dikenali.'],
        };
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function toolEmployeeStats(array $args): array
    {
        $department = is_string($args['department'] ?? null) ? trim($args['department']) : '';
        $status = is_string($args['status'] ?? null) ? trim($args['status']) : '';

        $query = Employee::query()
            ->where('is_active', true)
            ->when($department !== '', fn (Builder $q) => $q->where('department', $department))
            ->when($status !== '', fn (Builder $q) => $q->where('employment_status', $status));

        $byDepartment = Employee::query()
            ->where('is_active', true)
            ->select('department')
            ->selectRaw('count(*) as total')
            ->groupBy('department')
            ->pluck('total', 'department')
            ->all();

        return [
            'total' => $query->count(),
            'by_department' => $byDepartment,
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function toolRecruitmentStats(array $args): array
    {
        $jobId = is_string($args['job_id'] ?? null) ? trim($args['job_id']) : '';
        $stage = is_string($args['stage'] ?? null) ? trim($args['stage']) : '';

        $count = Application::query()
            ->whereHas('candidate')
            ->when($jobId !== '', fn (Builder $q) => $q->where('job_vacancy_id', $jobId))
            ->when($stage !== '', fn (Builder $q) => $q->where('stage', $stage))
            ->count();

        return [
            'total_applications' => $count,
            'open_jobs' => JobVacancy::where('status', 'open')->count(),
        ];
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<int, array<string, mixed>>
     */
    private function toolSearchEmployees(array $args): array
    {
        $q = is_string($args['query'] ?? null) ? trim($args['query']) : '';
        $dept = is_string($args['department'] ?? null) ? trim($args['department']) : '';
        $pos = is_string($args['position'] ?? null) ? trim($args['position']) : '';

        return Employee::query()
            ->where('is_active', true)
            ->when($q !== '', fn (Builder $b) => $b->whereLike('full_name', "%{$q}%"))
            ->when($dept !== '', fn (Builder $b) => $b->where('department', $dept))
            ->when($pos !== '', fn (Builder $b) => $b->whereLike('position', "%{$pos}%"))
            ->limit(10)
            ->get(['employee_code', 'full_name', 'department', 'position', 'employment_status'])
            ->toArray();
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<int, array<string, mixed>>
     */
    private function toolSearchCandidates(array $args): array
    {
        $q = is_string($args['query'] ?? null) ? trim($args['query']) : '';
        $skills = is_string($args['skills'] ?? null) ? trim($args['skills']) : '';
        $jobId = is_string($args['job_id'] ?? null) ? trim($args['job_id']) : '';
        $stage = is_string($args['stage'] ?? null) ? trim($args['stage']) : '';
        $minScore = isset($args['min_score']) ? (int) $args['min_score'] : null;

        return Application::with(['candidate:id,full_name,email,skills_array', 'jobVacancy:id,title'])
            ->when($jobId !== '', fn (Builder $b) => $b->where('job_vacancy_id', $jobId))
            ->when($stage !== '', fn (Builder $b) => $b->where('stage', $stage))
            ->when($minScore !== null, fn (Builder $b) => $b->where('ai_match_score', '>=', $minScore))
            ->whereHas('candidate', function (Builder $b) use ($q, $skills): void {
                $b->when($q !== '', fn (Builder $sub) => $sub->whereLike('full_name', "%{$q}%"))
                    ->when($skills !== '', fn (Builder $sub) => $sub->whereRaw(
                        'LOWER(CAST(skills_array AS TEXT)) LIKE ?',
                        ['%'.mb_strtolower($skills).'%'],
                    ));
            })
            ->limit(10)
            ->get()
            ->map(fn (Application $app): array => [
                'application_id' => $app->id,
                'candidate_id' => $app->candidate_id,
                'full_name' => $app->candidate->full_name,
                'job_title' => $app->jobVacancy->title,
                'stage' => $app->stage->value,
                'ai_match_score' => $app->ai_match_score,
                'skills' => $app->candidate->skills_array,
            ])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $args
     * @return array<string, mixed>
     */
    private function toolCandidateSummary(array $args): array
    {
        $candidateId = is_string($args['candidate_id'] ?? null) ? trim($args['candidate_id']) : '';
        $candidate = Candidate::with(['applications.jobVacancy'])->find($candidateId);

        if ($candidate === null) {
            return ['error' => 'Kandidat tidak ditemukan.'];
        }

        return [
            'id' => $candidate->id,
            'full_name' => $candidate->full_name,
            'email' => $candidate->email,
            'skills' => $candidate->skills_array,
            'applications' => $candidate->applications->map(fn (Application $app): array => [
                'job' => $app->jobVacancy->title,
                'stage' => $app->stage->value,
                'ai_match_score' => $app->ai_match_score,
                'ai_match_summary' => $app->ai_match_summary,
            ])->all(),
        ];
    }

    private function resolveActiveBinding(string $telegramUserId): ?TelegramBinding
    {
        $binding = TelegramBinding::with('user')
            ->where('telegram_user_id', $telegramUserId)
            ->where('is_revoked', false)
            ->first();

        if ($binding === null || ! $binding->user->is_active) {
            return null;
        }

        return $binding;
    }

    /**
     * @param  array<int, array<string, mixed>>  $history
     */
    private function rememberChatTurn(string $cacheKey, array $history, string $userText, string $assistantText): void
    {
        $updated = array_merge($history, [
            ['role' => 'user', 'content' => $userText],
            ['role' => 'assistant', 'content' => $assistantText],
        ]);

        Cache::put($cacheKey, array_slice($updated, -10), now()->addMinutes(30));
    }

    /**
     * @param  array<string, mixed>|null  $replyMarkup
     */
    private function sendMessage(string $chatId, string $text, ?array $replyMarkup = null): void
    {
        $token = (string) config('services.telegram.bot_token');
        if ($token === '') {
            return;
        }

        $payload = [
            'chat_id' => $chatId,
            'text' => $text,
        ];

        if ($replyMarkup !== null) {
            $payload['reply_markup'] = $replyMarkup;
        }

        Http::timeout(10)->post("https://api.telegram.org/bot{$token}/sendMessage", $payload);
    }

    private function answerCallbackQuery(string $callbackQueryId, ?string $text = null): void
    {
        $token = (string) config('services.telegram.bot_token');
        if ($token === '' || $callbackQueryId === '') {
            return;
        }

        $payload = ['callback_query_id' => $callbackQueryId];
        if ($text !== null) {
            $payload['text'] = $text;
        }

        Http::timeout(10)->post("https://api.telegram.org/bot{$token}/answerCallbackQuery", $payload);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function toolDefinitions(): array
    {
        return [
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_employee_stats',
                    'description' => 'Ambil statistik jumlah karyawan aktif per departemen atau status kerja.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'department' => ['type' => 'string'],
                            'status' => ['type' => 'string'],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_recruitment_stats',
                    'description' => 'Ambil statistik jumlah lamaran dan lowongan aktif.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'job_id' => ['type' => 'string'],
                            'stage' => ['type' => 'string'],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'search_employees',
                    'description' => 'Cari karyawan berdasarkan nama, departemen, atau jabatan.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'query' => ['type' => 'string'],
                            'department' => ['type' => 'string'],
                            'position' => ['type' => 'string'],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'search_candidates',
                    'description' => 'Cari kandidat berdasarkan nama, skill, lowongan, tahap, atau skor AI minimum.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'query' => ['type' => 'string'],
                            'skills' => ['type' => 'string'],
                            'job_id' => ['type' => 'string'],
                            'stage' => ['type' => 'string'],
                            'min_score' => ['type' => 'integer'],
                        ],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'get_candidate_summary',
                    'description' => 'Ambil ringkasan profil kandidat dan skor AI-nya.',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'candidate_id' => ['type' => 'string'],
                        ],
                        'required' => ['candidate_id'],
                    ],
                ],
            ],
            [
                'type' => 'function',
                'function' => [
                    'name' => 'request_stage_update',
                    'description' => 'Ajukan pembaruan tahap seleksi kandidat (membutuhkan konfirmasi tombol inline).',
                    'parameters' => [
                        'type' => 'object',
                        'properties' => [
                            'candidate_name' => ['type' => 'string'],
                            'new_stage' => ['type' => 'string'],
                            'application_id' => ['type' => 'string'],
                        ],
                        'required' => ['new_stage'],
                    ],
                ],
            ],
        ];
    }
}
