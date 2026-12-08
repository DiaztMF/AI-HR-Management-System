<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CandidateController extends Controller
{
    public function show(Candidate $candidate): Response
    {
        $candidate->load(['applications.jobVacancy', 'employee']);

        return Inertia::render('candidates/show', [
            'candidate' => $candidate,
        ]);
    }

    public function update(Request $request, Candidate $candidate): RedirectResponse
    {
        return back()->with('success', 'Candidate update endpoint siap diimplementasikan di Step 3.');
    }

    public function destroy(Candidate $candidate): RedirectResponse
    {
        return back()->with('success', 'Candidate soft delete endpoint siap diimplementasikan di Step 3.');
    }

    public function reprocess(Candidate $candidate): RedirectResponse
    {
        return back()->with('success', 'Candidate reprocess endpoint siap diimplementasikan di Step 3.');
    }

    public function cvUrl(Candidate $candidate): JsonResponse
    {
        return response()->json([
            'url' => '',
            'expires_at' => now()->addMinutes(5)->toIso8601String(),
        ]);
    }
}
