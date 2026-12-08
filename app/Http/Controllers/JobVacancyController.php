<?php

namespace App\Http\Controllers;

use App\Models\JobVacancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JobVacancyController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('jobs/index', [
            'jobs' => JobVacancy::query()->withCount('applications')->latest()->paginate(15)->withQueryString(),
            'filters' => $request->only(['search', 'status', 'department']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return back()->with('success', 'Job create endpoint siap diimplementasikan di Step 2.');
    }

    public function show(JobVacancy $job): Response
    {
        $job->loadCount('applications');

        return Inertia::render('jobs/show', [
            'job' => $job,
        ]);
    }

    public function update(Request $request, JobVacancy $job): RedirectResponse
    {
        return back()->with('success', 'Job update endpoint siap diimplementasikan di Step 2.');
    }
}
