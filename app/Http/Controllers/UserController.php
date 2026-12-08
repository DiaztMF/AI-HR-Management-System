<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('users/index', [
            'users' => User::query()->latest()->paginate(15)->withQueryString(),
            'filters' => $request->only(['search', 'role', 'is_active']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        return back()->with('success', 'User endpoint siap diimplementasikan di Step 1.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        return back()->with('success', 'User update endpoint siap diimplementasikan di Step 1.');
    }
}
