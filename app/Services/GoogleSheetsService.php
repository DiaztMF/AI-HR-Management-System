<?php

namespace App\Services;

use App\Models\Application;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\IntegrationSetting;
use App\Models\JobVacancy;
use Google\Client as GoogleClient;
use Google\Service\Sheets as GoogleSheets;
use Google\Service\Sheets\ClearValuesRequest;
use Google\Service\Sheets\ValueRange;
use RuntimeException;

/**
 * Melakukan sinkronisasi satu arah (upsert berdasarkan record_id UUID di kolom A) ke Google Sheets.
 */
class GoogleSheetsService
{
    /** Mengambil Spreadsheet ID dari tabel integration_settings dengan fallback nilai .env. */
    public function resolveSpreadsheetId(): ?string
    {
        $fromDb = IntegrationSetting::where('key', 'google_spreadsheet_id')->value('value');

        if (is_string($fromDb) && trim($fromDb) !== '') {
            return trim($fromDb);
        }

        $fromConfig = config('services.google_sheets.spreadsheet_id');

        return is_string($fromConfig) && trim($fromConfig) !== '' ? trim($fromConfig) : null;
    }

    /** Menyusun baris data sesuai entitas lalu melakukan update atau append ke tab Google Sheets terkait. */
    public function syncEntity(string $entityType, string $entityId): void
    {
        [$tabName, $rowValues] = $this->buildRowPayload($entityType, $entityId);

        if ($tabName === '' || $rowValues === []) {
            return;
        }

        $this->upsertRow($tabName, $entityId, $rowValues);
    }

    /**
     * @param  array<int, scalar|null>  $rowValues
     */
    public function upsertRow(string $tabName, string $recordId, array $rowValues): void
    {
        $spreadsheetId = $this->resolveSpreadsheetId();

        if ($spreadsheetId === null) {
            throw new RuntimeException('Google Spreadsheet ID belum dikonfigurasi.');
        }

        $sheets = $this->makeSheetsClient();
        $rangeColumnA = sprintf('%s!A:A', $tabName);
        $response = $sheets->spreadsheets_values->get($spreadsheetId, $rangeColumnA);
        $rows = $response->getValues() ?? [];

        $existingRowNumber = null;
        foreach ($rows as $index => $row) {
            if (isset($row[0]) && (string) $row[0] === $recordId) {
                $existingRowNumber = $index + 1;
                break;
            }
        }

        $body = new ValueRange([
            'values' => [array_map(static fn (mixed $v): string => (string) ($v ?? ''), $rowValues)],
        ]);

        if ($existingRowNumber !== null) {
            $updateRange = sprintf('%s!A%d', $tabName, $existingRowNumber);
            $sheets->spreadsheets_values->update($spreadsheetId, $updateRange, $body, [
                'valueInputOption' => 'USER_ENTERED',
            ]);

            return;
        }

        $appendRange = sprintf('%s!A1', $tabName);
        $sheets->spreadsheets_values->append($spreadsheetId, $appendRange, $body, [
            'valueInputOption' => 'USER_ENTERED',
            'insertDataOption' => 'INSERT_ROWS',
        ]);
    }

    /**
     * Memeriksa dan menyelaraskan seluruh tab Google Sheets (Employees, Jobs, Candidates, Applications)
     * agar persis sama dengan data database (menghapus baris yatim/duplikat lalu menulis ulang).
     *
     * @return array<string, array{previous_rows: int, synced_rows: int}>
     */
    public function reconcileAllTabs(?GoogleSheets $sheetsClient = null): array
    {
        $spreadsheetId = $this->resolveSpreadsheetId();

        if ($spreadsheetId === null) {
            throw new RuntimeException('Google Spreadsheet ID belum dikonfigurasi.');
        }

        $sheets = $sheetsClient ?? $this->makeSheetsClient();

        /** @var array<string, array{header: array<int, string>, rows: array<int, array<int, scalar|null>>}> $tabs */
        $tabs = [
            'Employees' => [
                'header' => ['record_id', 'employee_code', 'full_name', 'email', 'phone', 'department', 'position', 'employment_status', 'join_date', 'updated_at'],
                'rows' => Employee::withTrashed()
                    ->orderBy('created_at')
                    ->get()
                    ->map(fn (Employee $employee): array => $this->formatEmployeeRow($employee))
                    ->all(),
            ],
            'Jobs' => [
                'header' => ['record_id', 'title', 'department', 'status', 'min_experience_years', 'created_at'],
                'rows' => JobVacancy::query()
                    ->orderBy('created_at')
                    ->get()
                    ->map(fn (JobVacancy $job): array => $this->formatJobRow($job))
                    ->all(),
            ],
            'Candidates' => [
                'header' => ['record_id', 'full_name', 'email', 'phone', 'skills', 'extraction_status', 'created_at'],
                'rows' => Candidate::withTrashed()
                    ->orderBy('created_at')
                    ->get()
                    ->map(fn (Candidate $candidate): array => $this->formatCandidateRow($candidate))
                    ->all(),
            ],
            'Applications' => [
                'header' => ['record_id', 'job_title', 'candidate_name', 'stage', 'ai_match_score', 'ai_match_summary', 'updated_at'],
                'rows' => Application::query()
                    ->whereHas('candidate')
                    ->with(['jobVacancy', 'candidate'])
                    ->orderBy('created_at')
                    ->get()
                    ->map(fn (Application $application): array => $this->formatApplicationRow($application))
                    ->all(),
            ],
        ];

        $stats = [];

        foreach ($tabs as $tabName => $payload) {
            $existing = $sheets->spreadsheets_values->get($spreadsheetId, sprintf('%s!A:A', $tabName))->getValues() ?? [];
            $previousRows = max(0, count($existing) - 1);

            $sheets->spreadsheets_values->clear($spreadsheetId, sprintf('%s!A:Z', $tabName), new ClearValuesRequest);

            $values = array_merge([$payload['header']], $payload['rows']);
            $normalizedValues = array_map(
                static fn (array $row): array => array_map(static fn (mixed $v): string => (string) ($v ?? ''), $row),
                $values,
            );

            $sheets->spreadsheets_values->update(
                $spreadsheetId,
                sprintf('%s!A1', $tabName),
                new ValueRange(['values' => $normalizedValues]),
                ['valueInputOption' => 'USER_ENTERED'],
            );

            $stats[$tabName] = [
                'previous_rows' => $previousRows,
                'synced_rows' => count($payload['rows']),
            ];
        }

        return $stats;
    }

    /**
     * @return array{0: string, 1: array<int, scalar|null>}
     */
    private function buildRowPayload(string $entityType, string $entityId): array
    {
        return match ($entityType) {
            'employee' => $this->buildEmployeeRow($entityId),
            'job_vacancy' => $this->buildJobRow($entityId),
            'candidate' => $this->buildCandidateRow($entityId),
            'application' => $this->buildApplicationRow($entityId),
            default => ['', []],
        };
    }

    /**
     * @return array{0: string, 1: array<int, scalar|null>}
     */
    private function buildEmployeeRow(string $entityId): array
    {
        $employee = Employee::withTrashed()->find($entityId);
        if ($employee === null) {
            return ['', []];
        }

        return ['Employees', $this->formatEmployeeRow($employee)];
    }

    /**
     * @return array<int, scalar|null>
     */
    private function formatEmployeeRow(Employee $employee): array
    {
        return [
            $employee->id,
            $employee->employee_code,
            $employee->full_name,
            $employee->email,
            $employee->phone,
            $employee->department,
            $employee->position,
            $employee->employment_status->value,
            $employee->join_date->toDateString(),
            $employee->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @return array{0: string, 1: array<int, scalar|null>}
     */
    private function buildJobRow(string $entityId): array
    {
        $job = JobVacancy::find($entityId);
        if ($job === null) {
            return ['', []];
        }

        return ['Jobs', $this->formatJobRow($job)];
    }

    /**
     * @return array<int, scalar|null>
     */
    private function formatJobRow(JobVacancy $job): array
    {
        return [
            $job->id,
            $job->title,
            $job->department,
            $job->status->value,
            $job->min_experience_years,
            $job->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array{0: string, 1: array<int, scalar|null>}
     */
    private function buildCandidateRow(string $entityId): array
    {
        $candidate = Candidate::withTrashed()->find($entityId);
        if ($candidate === null) {
            return ['', []];
        }

        return ['Candidates', $this->formatCandidateRow($candidate)];
    }

    /**
     * @return array<int, scalar|null>
     */
    private function formatCandidateRow(Candidate $candidate): array
    {
        return [
            $candidate->id,
            $candidate->full_name,
            $candidate->email,
            $candidate->phone,
            implode(', ', $candidate->skills_array),
            $candidate->extraction_status->value,
            $candidate->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array{0: string, 1: array<int, scalar|null>}
     */
    private function buildApplicationRow(string $entityId): array
    {
        $application = Application::with(['jobVacancy', 'candidate' => fn ($q) => $q->withTrashed()])->find($entityId);
        if ($application === null) {
            return ['', []];
        }

        return ['Applications', $this->formatApplicationRow($application)];
    }

    /**
     * @return array<int, scalar|null>
     */
    private function formatApplicationRow(Application $application): array
    {
        return [
            $application->id,
            $application->jobVacancy->title ?? '',
            $application->candidate->full_name ?? '',
            $application->stage->value,
            $application->ai_match_score,
            $application->ai_match_summary,
            $application->updated_at?->toIso8601String(),
        ];
    }

    private function makeSheetsClient(): GoogleSheets
    {
        $rawJson = (string) config('services.google_sheets.service_account_json');

        if (trim($rawJson) === '') {
            throw new RuntimeException('GOOGLE_SERVICE_ACCOUNT_JSON belum dikonfigurasi.');
        }

        $decoded = json_decode($rawJson, true);
        if (! is_array($decoded)) {
            $base64Decoded = base64_decode($rawJson, true);
            if ($base64Decoded !== false) {
                $decoded = json_decode($base64Decoded, true);
            }
        }

        if (! is_array($decoded)) {
            throw new RuntimeException('Format GOOGLE_SERVICE_ACCOUNT_JSON tidak valid.');
        }

        $client = new GoogleClient;
        $client->setAuthConfig($decoded);
        $client->addScope(GoogleSheets::SPREADSHEETS);

        return new GoogleSheets($client);
    }
}
