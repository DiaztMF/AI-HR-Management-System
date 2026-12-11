<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\JobStatus;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Employee;
use App\Models\JobVacancy;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Aggregates HR KPIs, recruitment funnel, department distribution, and recent audit activities.
 */
class DashboardController extends Controller
{
    /** Render the main analytics dashboard summary. */
    public function index(): Response
    {
        $funnel = collect(ApplicationStage::cases())->map(fn (ApplicationStage $stage): array => [
            'stage' => $stage->value,
            'count' => Application::where('stage', $stage)->count(),
        ])->all();

        $departments = Employee::query()
            ->where('is_active', true)
            ->select('department')
            ->selectRaw('count(*) as total')
            ->groupBy('department')
            ->pluck('total', 'department')
            ->map(fn (int|string $count, string $department): array => [
                'department' => $department,
                'count' => (int) $count,
            ])
            ->values()
            ->all();

        return Inertia::render('dashboard', [
            'summary' => [
                'active_employees_count' => Employee::where('is_active', true)->count(),
                'open_jobs_count' => JobVacancy::where('status', JobStatus::Open)->count(),
                'monthly_applications_count' => Application::whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->count(),
                'interview_offering_count' => Application::whereIn('stage', [
                    ApplicationStage::Interview,
                    ApplicationStage::Offering,
                ])->count(),
                'recruitment_funnel' => $funnel,
                'department_distribution' => $departments,
                'recent_activities' => AuditLog::with('actor:id,name')->latest('created_at')->limit(10)->get(),
            ],
        ]);
    }
}
