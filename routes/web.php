<?php

use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\CandidateController;
use App\Http\Controllers\CandidateUploadController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\IntegrationController;
use App\Http\Controllers\JobVacancyController;
use App\Http\Controllers\PublicCareerController;
use App\Http\Controllers\SyncLogController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicCareerController::class, 'welcome'])->name('home');
Route::get('/karir', [PublicCareerController::class, 'index'])->name('careers.apply');
Route::post('/karir/{job}/apply', [PublicCareerController::class, 'apply'])
    ->middleware('throttle:public-apply')
    ->name('careers.submit');

Route::middleware(['auth', 'verified', 'active'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::middleware('role:admin')->group(function () {
        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('users.update');
    });

    Route::get('jobs', [JobVacancyController::class, 'index'])->name('jobs.index');
    Route::get('jobs/{job}', [JobVacancyController::class, 'show'])->name('jobs.show');
    Route::get('jobs/{job}/applications', [ApplicationController::class, 'index'])->name('jobs.applications.index');

    Route::middleware('role:admin,hr_staff')->group(function () {
        Route::post('jobs', [JobVacancyController::class, 'store'])->name('jobs.store');
        Route::patch('jobs/{job}', [JobVacancyController::class, 'update'])->name('jobs.update');
        Route::post('jobs/{job}/cv-upload', [CandidateUploadController::class, 'store'])
            ->middleware('throttle:cv-upload')
            ->name('jobs.cv-upload');

        Route::patch('applications/{application}/stage', [ApplicationController::class, 'updateStage'])->name('applications.stage.update');
        Route::post('applications/{application}/convert-employee', [ApplicationController::class, 'convertToEmployee'])->name('applications.convert-employee');

        Route::patch('candidates/{candidate}', [CandidateController::class, 'update'])->name('candidates.update');
        Route::delete('candidates/{candidate}', [CandidateController::class, 'destroy'])->name('candidates.destroy');
        Route::post('candidates/{candidate}/reprocess', [CandidateController::class, 'reprocess'])->name('candidates.reprocess');
    });

    Route::get('candidates/{candidate}', [CandidateController::class, 'show'])->name('candidates.show');
    Route::get('candidates/{candidate}/cv-url', [CandidateController::class, 'cvUrl'])->name('candidates.cv-url');
    Route::get('candidates/{candidate}/cv-file', [CandidateController::class, 'cvFile'])->name('candidates.cv-file');

    Route::get('employees', [EmployeeController::class, 'index'])->name('employees.index');

    Route::middleware('role:admin,hr_staff')->group(function () {
        Route::post('employees', [EmployeeController::class, 'store'])->name('employees.store');
        Route::patch('employees/{employee}', [EmployeeController::class, 'update'])->name('employees.update');
        Route::delete('employees/{employee}', [EmployeeController::class, 'destroy'])->name('employees.destroy');
    });

    Route::get('integrations', [IntegrationController::class, 'index'])->name('integrations.index');
    Route::post('integrations/telegram/link-code', [IntegrationController::class, 'generateTelegramCode'])->name('integrations.telegram.link-code');

    Route::middleware('role:admin')->group(function () {
        Route::put('integrations/sheets', [IntegrationController::class, 'updateSheets'])->name('integrations.sheets.update');
        Route::post('integrations/sheets/resync', [IntegrationController::class, 'resyncSheets'])->name('integrations.sheets.resync');
    });

    Route::middleware('role:admin,management')->group(function () {
        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
        Route::get('sync-logs', [SyncLogController::class, 'index'])->name('sync-logs.index');
    });
});

require __DIR__.'/settings.php';
