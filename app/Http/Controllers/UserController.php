<?php

namespace App\Http\Controllers;

use App\Enums\AuditSource;
use App\Enums\UserRole;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Mengelola akun pengguna dan pembagian role aplikasi (khusus Administrator).
 */
class UserController extends Controller
{
    /** Menampilkan daftar pengguna terpaginasi dengan filter pencarian nama/email, role, dan status aktif. */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $role = $request->string('role')->trim()->toString();
        $isActive = $request->input('is_active');

        $users = User::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $subQuery) use ($search): void {
                    $subQuery->whereLike('name', "%{$search}%")
                        ->orWhereLike('email', "%{$search}%");
                });
            })
            ->when($role !== '', fn (Builder $query) => $query->where('role', $role))
            ->when($isActive !== null && $isActive !== '', function (Builder $query) use ($isActive): void {
                $activeBool = filter_var($isActive, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                if ($activeBool !== null) {
                    $query->where('is_active', $activeBool);
                }
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('users/index', [
            'users' => $users,
            'filters' => $request->only(['search', 'role', 'is_active']),
        ]);
    }

    /** Membuat akun pengguna baru, meng-hash kata sandi, dan mencatat audit log tanpa menyimpan password. */
    public function store(StoreUserRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => $validated['is_active'] ?? true,
        ]);

        AuditLogger::log(
            actor: $request->user(),
            source: AuditSource::Web,
            action: 'create_user',
            entity: $user,
            after: $user->only(['name', 'email', 'role', 'is_active']),
        );

        return back()->with('success', 'Pengguna baru berhasil ditambahkan.');
    }

    /** Memperbarui profil, role, atau status aktif pengguna sambil mencegah Admin menonaktifkan/menurunkan role akun sendiri. */
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $validated = $request->validated();
        $actor = $request->user();

        if ($actor !== null && $actor->id === $user->id) {
            if (! (bool) $validated['is_active']) {
                throw ValidationException::withMessages([
                    'is_active' => 'Anda tidak dapat menonaktifkan akun Anda sendiri.',
                ]);
            }

            if ($validated['role'] !== UserRole::Admin->value) {
                throw ValidationException::withMessages([
                    'role' => 'Anda tidak dapat mengubah role akun Anda sendiri.',
                ]);
            }
        }

        $before = $user->only(['name', 'email', 'role', 'is_active']);

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'is_active' => $validated['is_active'],
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        AuditLogger::log(
            actor: $actor,
            source: AuditSource::Web,
            action: 'update_user',
            entity: $user,
            before: $before,
            after: $user->only(['name', 'email', 'role', 'is_active']),
        );

        return back()->with('success', 'Data pengguna berhasil diperbarui.');
    }
}
