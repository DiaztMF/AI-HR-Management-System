<?php

namespace Database\Seeders;

use App\Enums\ApplicationStage;
use App\Enums\EmploymentStatus;
use App\Enums\EmploymentType;
use App\Enums\ExtractionStatus;
use App\Enums\JobStatus;
use App\Enums\UserRole;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\Employee;
use App\Models\JobVacancy;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $admin = User::factory()->create([
            'name' => 'Admin HR',
            'email' => 'admin@hr.local',
            'role' => UserRole::Admin,
            'is_active' => true,
        ]);

        User::factory()->create([
            'name' => 'Siti HR Staff',
            'email' => 'hr@hr.local',
            'role' => UserRole::HrStaff,
            'is_active' => true,
        ]);

        User::factory()->create([
            'name' => 'Budi Management',
            'email' => 'management@hr.local',
            'role' => UserRole::Management,
            'is_active' => true,
        ]);

        $backendJob = JobVacancy::create([
            'title' => 'Senior Laravel Backend Engineer',
            'department' => 'Engineering',
            'location' => 'Jakarta (Hybrid)',
            'employment_type' => EmploymentType::FullTime,
            'description' => 'Membangun dan memelihara API serta sistem backend HR berbasis Laravel dan PostgreSQL.',
            'must_have_skills' => ['PHP', 'Laravel', 'PostgreSQL', 'REST API'],
            'nice_to_have_skills' => ['Docker', 'Redis', 'Queue'],
            'min_experience_years' => 3,
            'status' => JobStatus::Open,
            'created_by' => $admin->id,
        ]);

        $frontendJob = JobVacancy::create([
            'title' => 'Frontend React Developer',
            'department' => 'Engineering',
            'location' => 'Remote',
            'employment_type' => EmploymentType::FullTime,
            'description' => 'Mengembangkan antarmuka SPA modern menggunakan React, TypeScript, dan Tailwind CSS.',
            'must_have_skills' => ['React', 'TypeScript', 'Tailwind CSS'],
            'nice_to_have_skills' => ['Inertia.js', 'TanStack Table'],
            'min_experience_years' => 2,
            'status' => JobStatus::Open,
            'created_by' => $admin->id,
        ]);

        $candidatesData = [
            [
                'full_name' => 'Andi Pratama',
                'email' => 'andi.pratama@example.com',
                'phone' => '081234567801',
                'skills_array' => ['PHP', 'Laravel', 'PostgreSQL', 'Docker'],
                'job' => $backendJob,
                'stage' => ApplicationStage::Interview,
                'score' => 88,
                'summary' => 'Kandidat sangat cocok dengan pengalaman 4 tahun di Laravel dan PostgreSQL.',
            ],
            [
                'full_name' => 'Rina Kusuma',
                'email' => 'rina.kusuma@example.com',
                'phone' => '081234567802',
                'skills_array' => ['PHP', 'CodeIgniter', 'MySQL'],
                'job' => $backendJob,
                'stage' => ApplicationStage::Screening,
                'score' => 62,
                'summary' => 'Memiliki dasar PHP yang baik namun belum berpengalaman di Laravel dan PostgreSQL.',
            ],
            [
                'full_name' => 'Dimas Wijaya',
                'email' => 'dimas.wijaya@example.com',
                'phone' => '081234567803',
                'skills_array' => ['React', 'TypeScript', 'Tailwind CSS', 'Inertia.js'],
                'job' => $frontendJob,
                'stage' => ApplicationStage::Hired,
                'score' => 94,
                'summary' => 'Sangat kuat di React, TypeScript, dan ekosistem Inertia.',
            ],
            [
                'full_name' => 'Nadia Putri',
                'email' => 'nadia.putri@example.com',
                'phone' => '081234567804',
                'skills_array' => ['React', 'JavaScript', 'CSS'],
                'job' => $frontendJob,
                'stage' => ApplicationStage::Applied,
                'score' => 71,
                'summary' => 'Berpengalaman di React namun perlu pendalaman TypeScript.',
            ],
        ];

        foreach ($candidatesData as $index => $item) {
            $candidate = Candidate::create([
                'full_name' => $item['full_name'],
                'email' => $item['email'],
                'phone' => $item['phone'],
                'education_json' => [['institution' => 'Universitas Indonesia', 'major' => 'Ilmu Komputer', 'year' => '2020']],
                'experience_json' => [['company' => 'PT Teknologi Nusantara', 'role' => 'Software Engineer', 'duration' => '2021 - 2025', 'summary' => 'Pengembangan aplikasi web.']],
                'skills_array' => $item['skills_array'],
                'certifications_json' => [],
                'raw_cv_text' => 'Dummy extracted CV text for '.$item['full_name'],
                'cv_storage_key' => 'cv/'.$item['job']->id.'/demo-'.($index + 1).'.pdf',
                'extraction_status' => ExtractionStatus::Ready,
            ]);

            Application::create([
                'job_vacancy_id' => $item['job']->id,
                'candidate_id' => $candidate->id,
                'stage' => $item['stage'],
                'ai_match_score' => $item['score'],
                'ai_match_summary' => $item['summary'],
                'matched_requirements_json' => [['requirement' => $item['skills_array'][0], 'evidence' => 'Tercantum pada pengalaman kerja']],
                'missing_requirements_json' => [],
            ]);
        }

        $employeesData = [
            ['code' => 'EMP-2026-0001', 'name' => 'Budi Santoso', 'dept' => 'Engineering', 'pos' => 'Tech Lead', 'status' => EmploymentStatus::Permanent],
            ['code' => 'EMP-2026-0002', 'name' => 'Dewi Lestari', 'dept' => 'Human Resources', 'pos' => 'HR Manager', 'status' => EmploymentStatus::Permanent],
            ['code' => 'EMP-2026-0003', 'name' => 'Fajar Nugroho', 'dept' => 'Engineering', 'pos' => 'Backend Engineer', 'status' => EmploymentStatus::Contract],
            ['code' => 'EMP-2026-0004', 'name' => 'Maya Sari', 'dept' => 'Product', 'pos' => 'Product Designer', 'status' => EmploymentStatus::Probation],
            ['code' => 'EMP-2026-0005', 'name' => 'Reza Aditya', 'dept' => 'Marketing', 'pos' => 'Growth Intern', 'status' => EmploymentStatus::Intern],
        ];

        foreach ($employeesData as $emp) {
            Employee::create([
                'employee_code' => $emp['code'],
                'full_name' => $emp['name'],
                'email' => strtolower(str_replace(' ', '.', $emp['name'])).'@company.local',
                'phone' => '08129990000',
                'department' => $emp['dept'],
                'position' => $emp['pos'],
                'employment_status' => $emp['status'],
                'join_date' => '2026-01-15',
                'is_active' => true,
            ]);
        }
    }
}
