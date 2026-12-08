<?php

use App\Enums\AuditSource;
use App\Enums\UserRole;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    config()->set('inertia.testing.ensure_pages_exist', false);
});

test('public registration route is disabled', function (): void {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Public User',
        'email' => 'public@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ])->assertNotFound();
});

test('inactive user cannot log in', function (): void {
    $user = User::factory()->create([
        'is_active' => false,
    ]);

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('deactivated user with active session is logged out when accessing protected routes', function (): void {
    $user = User::factory()->create([
        'is_active' => false,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

test('non-admin users cannot access user management endpoints', function (UserRole $role): void {
    $actor = User::factory()->create(['role' => $role]);
    $target = User::factory()->create();

    $this->actingAs($actor)
        ->get(route('users.index'))
        ->assertForbidden();

    $this->actingAs($actor)
        ->post(route('users.store'), [
            'name' => 'Blocked User',
            'email' => 'blocked@example.com',
            'password' => 'password123',
            'role' => UserRole::HrStaff->value,
        ])
        ->assertForbidden();

    $this->actingAs($actor)
        ->patch(route('users.update', $target), [
            'name' => 'Blocked Update',
            'email' => $target->email,
            'role' => UserRole::Management->value,
            'is_active' => false,
        ])
        ->assertForbidden();
})->with([
    'hr_staff' => [UserRole::HrStaff],
    'management' => [UserRole::Management],
]);

test('admin can list and filter users', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin, 'name' => 'Root Admin']);
    User::factory()->create(['role' => UserRole::HrStaff, 'name' => 'Siti Staff', 'is_active' => true]);
    User::factory()->create(['role' => UserRole::Management, 'name' => 'Budi Manager', 'is_active' => false]);

    $this->actingAs($admin)
        ->get(route('users.index', ['role' => UserRole::Management->value, 'is_active' => 'false']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('users/index')
            ->has('users.data', 1)
            ->where('users.data.0.name', 'Budi Manager')
        );
});

test('admin can create a new user and audit log is recorded', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    $this->actingAs($admin)
        ->post(route('users.store'), [
            'name' => 'New HR Staff',
            'email' => 'newhr@company.local',
            'password' => 'secret1234',
            'role' => UserRole::HrStaff->value,
            'is_active' => true,
        ])
        ->assertRedirect();

    $created = User::where('email', 'newhr@company.local')->first();

    expect($created)->not->toBeNull()
        ->and($created->role)->toBe(UserRole::HrStaff)
        ->and($created->is_active)->toBeTrue()
        ->and(Hash::check('secret1234', $created->password))->toBeTrue();

    $log = AuditLog::where('action', 'create_user')
        ->where('entity_id', (string) $created->id)
        ->first();

    expect($log)->not->toBeNull()
        ->and($log->actor_user_id)->toBe($admin->id)
        ->and($log->source)->toBe(AuditSource::Web)
        ->and($log->after_json)->not->toHaveKey('password');
});

test('admin can update user role and active status with audit trail', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin]);
    $target = User::factory()->create([
        'name' => 'Old Name',
        'role' => UserRole::HrStaff,
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->patch(route('users.update', $target), [
            'name' => 'Updated Name',
            'email' => $target->email,
            'role' => UserRole::Management->value,
            'is_active' => false,
        ])
        ->assertRedirect();

    $target->refresh();

    expect($target->name)->toBe('Updated Name')
        ->and($target->role)->toBe(UserRole::Management)
        ->and($target->is_active)->toBeFalse();

    $log = AuditLog::where('action', 'update_user')
        ->where('entity_id', (string) $target->id)
        ->first();

    expect($log)->not->toBeNull()
        ->and($log->before_json['role'])->toBe(UserRole::HrStaff->value)
        ->and($log->before_json['is_active'])->toBeTrue()
        ->and($log->after_json['role'])->toBe(UserRole::Management->value)
        ->and($log->after_json['is_active'])->toBeFalse();
});

test('admin cannot deactivate or demote their own account', function (): void {
    $admin = User::factory()->create(['role' => UserRole::Admin, 'is_active' => true]);

    $this->actingAs($admin)
        ->patch(route('users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => UserRole::Admin->value,
            'is_active' => false,
        ])
        ->assertSessionHasErrors('is_active');

    $this->actingAs($admin)
        ->patch(route('users.update', $admin), [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => UserRole::HrStaff->value,
            'is_active' => true,
        ])
        ->assertSessionHasErrors('role');

    expect($admin->fresh()->is_active)->toBeTrue()
        ->and($admin->fresh()->role)->toBe(UserRole::Admin);
});
