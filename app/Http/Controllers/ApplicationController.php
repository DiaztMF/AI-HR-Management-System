<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\JobVacancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicationController extends Controller
{
    public function index(Request $request, JobVacancy $job): Response
    {
        $applications = $job->applications()
            ->with(['candidate.employee'])
            ->latest()
            ->get()
            ->map(function (Application $application): Application {
                $application->setAttribute('has_employee', $application->candidate?->employee !== null);

                return $application;
            });

        return Inertia::render('jobs/applications', [
            'job' => $job,
            'applications' => $applications,
            'filters' => $request->only(['sort', 'direction', 'stage']),
        ]);
    }

    public function updateStage(Request $request, Application $application): RedirectResponse
    {
        return back()->with('success', 'Stage update endpoint siap diimplementasikan di Step 2.');
    }

    public function convertToEmployee(Request $request, Application $application): RedirectResponse
    {
        return redirect()->route('employees.index')->with('success', 'Convert to employee endpoint siap diimplementasikan di Step 4.');
    }
}
