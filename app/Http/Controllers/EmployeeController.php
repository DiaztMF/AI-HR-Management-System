<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('employees/index', [
            'employees' => Employee::query()->latest()->paginate(15)->withQueryString(),
            'filters' => $request->only(['search', 'department', 'employment_status']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return back()->with('success', 'Employee create endpoint siap diimplementasikan di Step 4.');
    }

    public function update(Request $request, Employee $employee): RedirectResponse
    {
        return back()->with('success', 'Employee update endpoint siap diimplementasikan di Step 4.');
    }

    public function destroy(Employee $employee): RedirectResponse
    {
        return back()->with('success', 'Employee soft delete endpoint siap diimplementasikan di Step 4.');
    }
}
