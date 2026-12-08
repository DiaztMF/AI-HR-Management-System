<?php

namespace App\Http\Controllers;

use App\Models\JobVacancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CandidateUploadController extends Controller
{
    public function store(Request $request, JobVacancy $job): RedirectResponse
    {
        return back()->with('success', 'CV upload endpoint siap diimplementasikan di Step 3.');
    }
}
