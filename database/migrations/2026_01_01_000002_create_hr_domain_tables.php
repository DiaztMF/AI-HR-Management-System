<?php

use App\Enums\ApplicationStage;
use App\Enums\EmploymentStatus;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\SyncStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $isPgsql = DB::getDriverName() === 'pgsql';

        if ($isPgsql) {
            DB::statement('CREATE EXTENSION IF NOT EXISTS pgcrypto');
            DB::statement('CREATE EXTENSION IF NOT EXISTS vector');
        }

        Schema::create('job_vacancies', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('department')->index();
            $table->string('location');
            $table->string('employment_type')->default(EmploymentType::FullTime->value);
            $table->text('description');
            $table->jsonb('must_have_skills')->default('[]');
            $table->jsonb('nice_to_have_skills')->default('[]');
            $table->unsignedInteger('min_experience_years')->default(0);
            $table->string('status')->default(JobStatus::Open->value)->index();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('candidates', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('full_name')->nullable();
            $table->string('email')->nullable()->index();
            $table->string('phone')->nullable();
            $table->jsonb('education_json')->default('[]');
            $table->jsonb('experience_json')->default('[]');
            $table->jsonb('skills_array')->default('[]');
            $table->jsonb('certifications_json')->default('[]');
            $table->longText('raw_cv_text')->nullable();
            $table->string('cv_storage_key');
            $table->string('extraction_status')->default(ExtractionStatus::Pending->value)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        if ($isPgsql) {
            DB::statement('ALTER TABLE candidates ADD COLUMN profile_embedding vector(768) NULL');
            DB::statement('CREATE INDEX candidates_skills_gin_idx ON candidates USING GIN (skills_array)');
            DB::statement('CREATE INDEX candidates_education_gin_idx ON candidates USING GIN (education_json)');
            DB::statement('CREATE INDEX candidates_experience_gin_idx ON candidates USING GIN (experience_json)');
            DB::statement('CREATE INDEX candidates_embedding_hnsw_idx ON candidates USING hnsw (profile_embedding vector_cosine_ops)');
        }

        Schema::create('applications', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('job_vacancy_id')->constrained('job_vacancies')->cascadeOnDelete();
            $table->foreignUuid('candidate_id')->constrained('candidates')->cascadeOnDelete();
            $table->string('stage')->default(ApplicationStage::Applied->value)->index();
            $table->unsignedTinyInteger('ai_match_score')->nullable()->index();
            $table->text('ai_match_summary')->nullable();
            $table->jsonb('matched_requirements_json')->default('[]');
            $table->jsonb('missing_requirements_json')->default('[]');
            $table->text('hr_notes')->nullable();
            $table->timestamps();
        });

        Schema::create('employees', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('employee_code')->unique();
            $table->foreignUuid('candidate_id')->nullable()->constrained('candidates')->nullOnDelete();
            $table->string('full_name');
            $table->string('email')->index();
            $table->string('phone')->nullable();
            $table->string('department')->index();
            $table->string('position');
            $table->string('employment_status')->default(EmploymentStatus::Probation->value)->index();
            $table->date('join_date');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('telegram_bindings', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('telegram_user_id')->unique();
            $table->string('telegram_username')->nullable();
            $table->timestamp('verified_at');
            $table->boolean('is_revoked')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('telegram_link_codes', function (Blueprint $table): void {
            $table->string('code', 12)->primary();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('expires_at')->index();
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });

        Schema::create('telegram_pending_actions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('action_type');
            $table->jsonb('payload_json');
            $table->string('status')->default('pending')->index();
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        Schema::create('sync_logs', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('entity_type')->index();
            $table->string('entity_id')->index();
            $table->string('operation');
            $table->string('status')->default(SyncStatus::Pending->value)->index();
            $table->text('error_message')->nullable();
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('source')->index();
            $table->string('action')->index();
            $table->string('entity_type')->index();
            $table->string('entity_id')->index();
            $table->jsonb('before_json')->nullable();
            $table->jsonb('after_json')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });

        Schema::create('integration_settings', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('integration_settings');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('sync_logs');
        Schema::dropIfExists('telegram_pending_actions');
        Schema::dropIfExists('telegram_link_codes');
        Schema::dropIfExists('telegram_bindings');
        Schema::dropIfExists('employees');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('candidates');
        Schema::dropIfExists('job_vacancies');
    }
};
