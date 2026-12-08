export type JobStatus = 'open' | 'closed' | 'draft';

export type EmploymentType =
    | 'full_time'
    | 'part_time'
    | 'contract'
    | 'internship';

export type ExtractionStatus = 'pending' | 'processing' | 'ready' | 'failed';

export type ApplicationStage =
    | 'applied'
    | 'screening'
    | 'interview'
    | 'offering'
    | 'hired'
    | 'rejected';

export type EmploymentStatus =
    | 'permanent'
    | 'contract'
    | 'probation'
    | 'intern'
    | 'resigned';

export type AuditSource = 'web' | 'telegram';

export type SyncStatus = 'pending' | 'success' | 'failed';

export type EducationItem = {
    institution: string;
    major: string;
    year: string;
};

export type ExperienceItem = {
    company: string;
    role: string;
    duration: string;
    summary: string;
};

export type MatchedRequirement = {
    requirement: string;
    evidence: string;
};

export type JobVacancy = {
    id: string;
    title: string;
    department: string;
    location: string;
    employment_type: EmploymentType;
    description: string;
    must_have_skills: string[];
    nice_to_have_skills: string[];
    min_experience_years: number;
    status: JobStatus;
    created_by: number;
    applications_count?: number;
    created_at: string;
    updated_at: string;
};

export type Candidate = {
    id: string;
    full_name: string | null;
    email: string | null;
    phone: string | null;
    education_json: EducationItem[];
    experience_json: ExperienceItem[];
    skills_array: string[];
    certifications_json: string[];
    raw_cv_text: string | null;
    cv_storage_key: string;
    extraction_status: ExtractionStatus;
    applications?: Application[];
    employee?: Employee | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
};

export type Application = {
    id: string;
    job_vacancy_id: string;
    candidate_id: string;
    stage: ApplicationStage;
    ai_match_score: number | null;
    ai_match_summary: string | null;
    matched_requirements_json: MatchedRequirement[];
    missing_requirements_json: string[];
    hr_notes: string | null;
    candidate?: Candidate;
    job_vacancy?: JobVacancy;
    has_employee?: boolean;
    created_at: string;
    updated_at: string;
};

export type Employee = {
    id: string;
    employee_code: string;
    candidate_id: string | null;
    full_name: string;
    email: string;
    phone: string | null;
    department: string;
    position: string;
    employment_status: EmploymentStatus;
    join_date: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
};

export type AuditLog = {
    id: string;
    actor_user_id: number | null;
    actor?: { id: number; name: string } | null;
    source: AuditSource;
    action: string;
    entity_type: string;
    entity_id: string;
    before_json: Record<string, unknown> | null;
    after_json: Record<string, unknown> | null;
    created_at: string;
};

export type SyncLog = {
    id: string;
    entity_type: string;
    entity_id: string;
    operation: string;
    status: SyncStatus;
    error_message: string | null;
    synced_at: string | null;
    created_at: string;
};

export type IntegrationSettings = {
    sheets: {
        spreadsheet_id: string | null;
        last_synced_at: string | null;
    };
    telegram: {
        is_linked: boolean;
        telegram_username: string | null;
    };
};

export type DashboardSummary = {
    active_employees_count: number;
    open_jobs_count: number;
    monthly_applications_count: number;
    interview_offering_count: number;
    recruitment_funnel: Array<{ stage: ApplicationStage; count: number }>;
    department_distribution: Array<{ department: string; count: number }>;
    recent_activities: AuditLog[];
};

export type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
};
