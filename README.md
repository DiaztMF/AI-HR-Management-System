# AI-HR-Management-System

A Laravel 13 application with Inertia v3, React 19, and Fortify authentication.

[![Laravel](https://img.shields.io/badge/Laravel-13-FF2D20?style=flat&logo=laravel)](https://laravel.com)
[![PHP](https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=flat&logo=php)](https://php.net)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [What is this?](#what-is-this)
- [Why this stack](#why-this-stack)
- [Routes & Controllers](#routes--controllers)
- [Models & Actions](#models--actions)
- [Frontend Pages](#frontend-pages)
- [Examples](#examples)
- [License](#license)
- [Architecture & Development Guides](#architecture--development-guides)

## Installation

This is a standard Laravel application. PHP dependencies install via Composer (the project's lockfile is `composer.lock`), and frontend dependencies install via npm (`package-lock.json` is present, so npm is the package manager).

```bash
# Clone the repository
git clone <repository-url>
cd AI-HR-Management-System

# Install PHP dependencies
composer install

# Copy environment file and generate an application key
cp .env.example .env
php artisan key:generate

# Run database migrations (uses SQLite by default)
php artisan migrate

# Install frontend dependencies and build assets
npm install
npm run build
```

The app uses SQLite out of the box (`DB_CONNECTION=sqlite`), so no database server is required. If you want a different database, edit the `DB_*` variables in `.env` before running `migrate`.

To run the app locally, start the Laravel dev server and the Vite dev server in parallel:

```bash
# Terminal 1
php artisan serve

# Terminal 2
npm run dev
```

Or run both at once with:

```bash
composer run dev
```

Then open `http://localhost:8000`.

## Quick Start

The app ships with a default authentication flow (login, registration, password reset) powered by Laravel Fortify. Here is the fastest way to get in:

1. Start the servers as shown above.
2. Open `http://localhost:8000/register` and create an account.
3. You are redirected to `http://localhost:8000/dashboard`.
4. Log out from the user menu in the top-right.

If you prefer tests over the browser, the same flow looks like this:

```php
$user = User::factory()->create(); // password defaults to 'password'

// Log in
$this->post(route('login.store'), [
    'email' => $user->email,
    'password' => 'password',
]);
$this->assertAuthenticated();

// Visit the dashboard
$this->get(route('dashboard'))->assertOk();

// Log out
$this->post(route('logout'));
$this->assertGuest();
```

## What is this?

This is a Laravel application skeleton combining Laravel 13, Inertia v3, and React 19. It is not a component library or an API package — it is a full-stack web application. Laravel handles routing, authentication, and database access on the server; Inertia lets you build the frontend as React components without building a separate SPA; Fortify provides the authentication features (login, register, password reset, email verification, two-factor, profile management).

Out of the box there is one data model: `User`. There are no HR-specific models (departments, employees, leave, etc.) yet — the repository name suggests that direction, but the current code is a standard starter kit.

## Why this stack

Laravel + Inertia + React is a reasonable default when you want a reactive frontend without maintaining a separate API and frontend repository.

- **Laravel 13** handles requests, database, queues, mail, and authentication.
- **Inertia v3** renders React components server-side so pages feel instant without an API layer.
- **React 19** with Tailwind v4 and Radix UI primitives for the interface.
- **Fortify** for authentication so you don't have to build login/register/password reset from scratch.
- **Wayfinder** generates TypeScript route helpers so your frontend references Laravel routes by name instead of hardcoded URLs.

If you only need a static site or a headless API, this is more than you need. If you want a traditional server-rendered Laravel app with Blade, strip out Inertia and React.

## Routes & Controllers

There is no separate API routes file. Web routes live in `routes/web.php`, `routes/settings.php`, and authentication routes are registered by Fortify. Console commands live in `routes/console.php`.

### Web routes

| URI                    | Method | Name                   | Controller / Action                      | Middleware                            |
| ---------------------- | ------ | ---------------------- | ---------------------------------------- | ------------------------------------- |
| `/`                    | GET    | `home`                 | `Inertia::render('welcome')`             | —                                     |
| `/dashboard`           | GET    | `dashboard`            | `Inertia::render('dashboard')`           | `auth`, `verified`                    |
| `/settings`            | GET    | —                      | redirects to `/settings/profile`         | `auth`                                |
| `/settings/profile`    | GET    | `profile.edit`         | `ProfileController@edit`                 | `auth`                                |
| `/settings/profile`    | PATCH  | `profile.update`       | `ProfileController@update`               | `auth`                                |
| `/settings/profile`    | DELETE | `profile.destroy`      | `ProfileController@destroy`              | `auth`, `verified`                    |
| `/settings/security`   | GET    | `security.edit`        | `SecurityController@edit`                | `auth`, `verified`, `RequirePassword` |
| `/settings/password`   | PUT    | `user-password.update` | `SecurityController@update`              | `auth`, `verified`, `throttle:6,1`    |
| `/settings/appearance` | GET    | `appearance.edit`      | `Inertia::render('settings/appearance')` | `auth`, `verified`                    |

### Controllers

All controllers extend `App\Http\Controllers\Controller`.

- `Settings\ProfileController`
    - `edit(Request $request)` — renders `settings/profile`
    - `update(ProfileUpdateRequest $request)` — updates name/email; clears email verification if the email changed; flashes a toast and redirects back to `profile.edit`
    - `destroy(ProfileDeleteRequest $request)` — logs the user out, deletes the account, regenerates the session, redirects to `/`
- `Settings\SecurityController`
    - `edit(TwoFactorAuthenticationRequest $request)` — renders `settings/security`
    - `update(PasswordUpdateRequest $request)` — updates the user's password; flashes a toast and redirects back

### Fortify actions

- `Actions\Fortify\CreateNewUser` — implements `CreatesNewUsers`; validates name/email/password and creates a `User`
- `Actions\Fortify\ResetUserPassword` — implements `ResetsUserPasswords`; validates and resets a user's password

Fortify itself registers the auth routes (`login.store`, `register.store`, `password.email`, `password.update`, `password.confirm`, `logout`, email verification, two-factor) through its service provider.

## Models & Actions

### `App\Models\User`

The only Eloquent model. Extends `Illuminate\Foundation\Auth\User as Authenticatable`, uses `HasFactory` and `Notifiable`.

- Fillable: `name`, `email`, `password`
- Hidden: `password`, `two_factor_secret`, `two_factor_recovery_codes`, `remember_token`
- Casts: `email_verified_at` → datetime, `password` → hashed
- Relationships: none defined

The database contains `users`, `password_reset_tokens`, and `sessions` tables plus Laravel's standard `cache`, `cache_locks`, `jobs`, `job_batches`, and `failed_jobs` tables. The seeder creates a single "Test User" (`test@example.com`).

## Frontend Pages

React components live in `resources/js/pages`. Inertia resolves layouts in `resources/js/app.tsx`: `welcome` has no layout; `auth/*` pages use `AuthLayout`; `settings/*` pages use `AppLayout` nested inside `SettingsLayout`; everything else uses `AppLayout`.

| Page                              | Purpose                                                                 | Layout                         |
| --------------------------------- | ----------------------------------------------------------------------- | ------------------------------ |
| `pages/welcome.tsx`               | Landing page with auth-aware navigation (Dashboard / Log in / Register) | none                           |
| `pages/dashboard.tsx`             | Dashboard with placeholder widgets                                      | `AppLayout`                    |
| `pages/auth/login.tsx`            | Login form (email, password, remember me)                               | `AuthLayout`                   |
| `pages/auth/register.tsx`         | Register form (name, email, password, confirmation)                     | `AuthLayout`                   |
| `pages/auth/forgot-password.tsx`  | Forgot-password email form                                              | `AuthLayout`                   |
| `pages/auth/reset-password.tsx`   | Reset-password form (email, password, confirmation, token)              | `AuthLayout`                   |
| `pages/auth/confirm-password.tsx` | Password confirmation for secure areas                                  | `AuthLayout`                   |
| `pages/settings/profile.tsx`      | Update name/email; delete account                                       | `AppLayout` + `SettingsLayout` |
| `pages/settings/security.tsx`     | Change password                                                         | `AppLayout` + `SettingsLayout` |
| `pages/settings/appearance.tsx`   | Light/dark/system appearance                                            | `AppLayout` + `SettingsLayout` |

UI primitives live in `resources/js/components/ui/` (Radix-based: dialog, dropdown-menu, select, popover, etc.), shell components in `resources/js/components/` (app-shell, app-sidebar, nav-main, nav-user, appearance-tabs, delete-user, etc.), and Wayfinder-generated typed route/action helpers in `resources/js/routes/` and `resources/js/actions/`.

## Examples

### Register and log in (from the test suite)

```php
// Registration
$this->post(route('register.store'), [
    'name' => 'Test User',
    'email' => 'test@example.com',
    'password' => 'password',
    'password_confirmation' => 'password',
]);
$this->assertAuthenticated();
$this->get(route('dashboard'))->assertOk();

// Login with a factory user (password defaults to 'password')
$user = User::factory()->create();
$this->post(route('login.store'), [
    'email' => $user->email,
    'password' => 'password',
]);
$this->assertAuthenticated();

// Logout
$this->actingAs($user)->post(route('logout'));
$this->assertGuest();
```

### Update a profile

```php
$user = User::factory()->create();

$this->actingAs($user)
    ->patch(route('profile.update'), [
        'name' => 'New Name',
        'email' => 'new@example.com',
    ])
    ->assertSessionHasNoErrors()
    ->assertRedirect(route('profile.edit'));
```

Changing the email logs the user out (Fortify re-verification behavior) and clears `email_verified_at`.

### Delete an account

```php
$user = User::factory()->create();

$this->actingAs($user)
    ->delete(route('profile.destroy'), ['password' => 'password'])
    ->assertRedirect(route('home'));

$this->assertGuest();
expect($user->fresh())->toBeNull();
```

### Assert an Inertia page and its props

```php
$this->actingAs($user)
    ->withSession(['auth.password_confirmed_at' => time()])
    ->get(route('security.edit'))
    ->assertInertia(fn ($page) => $page
        ->component('settings/security')
        ->where('canManageTwoFactor', true)
        ->where('twoFactorEnabled', false));
```

## License

MIT. There is no `LICENSE` file committed in this repository yet.

## Architecture & Development Guides

For deeper technical and behavioral context:

- **[AGENTS.md](./AGENTS.md)** — Ground rules for working in this codebase: PHP conventions (constructor promotion, explicit return types, PHPDoc over comments), Inertia v3 patterns, Pint formatting, Pest testing, Wayfinder route generation, and how to run Artisan commands and tests.

No `ARCHITECTURE.md`, `openspec/config.yml`, or `CONTRIBUTING.md` exists in this repository, so those are not linked here.
