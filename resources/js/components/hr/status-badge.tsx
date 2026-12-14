import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Loader2,
    Sparkles,
    XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
    ApplicationStage,
    AuditSource,
    EmploymentStatus,
    EmploymentType,
    ExtractionStatus,
    JobStatus,
    SyncStatus,
    UserRole,
} from '@/types';

const BASE_PILL =
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-tight whitespace-nowrap';

const STAGE_MAP: Record<
    ApplicationStage,
    { label: string; className: string }
> = {
    applied: {
        label: 'Melamar',
        className:
            'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200',
    },
    screening: {
        label: 'Screening',
        className:
            'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    },
    interview: {
        label: 'Wawancara',
        className:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    },
    offering: {
        label: 'Penawaran',
        className:
            'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
    },
    hired: {
        label: 'Diterima',
        className:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    rejected: {
        label: 'Ditolak',
        className:
            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    },
};

const JOB_STATUS_MAP: Record<JobStatus, { label: string; className: string }> =
    {
        open: {
            label: 'Terbuka',
            className:
                'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
        },
        draft: {
            label: 'Draf',
            className:
                'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
        },
        closed: {
            label: 'Ditutup',
            className:
                'border-slate-400 bg-slate-200 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400',
        },
    };

const EMPLOYMENT_STATUS_MAP: Record<
    EmploymentStatus,
    { label: string; className: string }
> = {
    permanent: {
        label: 'Tetap',
        className:
            'border-[#BCCCDC] bg-[#F0F4F8] text-[#0F1E2E] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200',
    },
    contract: {
        label: 'Kontrak',
        className:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    },
    probation: {
        label: 'Probation',
        className:
            'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    },
    intern: {
        label: 'Magang',
        className:
            'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300',
    },
    resigned: {
        label: 'Resign',
        className:
            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    },
};

const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
    full_time: 'Penuh Waktu',
    part_time: 'Paruh Waktu',
    contract: 'Kontrak Proyek',
    internship: 'Magang',
};

const ROLE_MAP: Record<UserRole, { label: string; className: string }> = {
    admin: {
        label: 'Administrator',
        className:
            'border-[#0F1E2E] bg-[#0F1E2E] text-white dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300',
    },
    hr_staff: {
        label: 'HR Staff',
        className:
            'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    },
    management: {
        label: 'Management',
        className:
            'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    },
};

export function ApplicationStageBadge({
    stage,
    className,
}: {
    stage: ApplicationStage;
    className?: string;
}) {
    const config = STAGE_MAP[stage];
    return (
        <span className={cn(BASE_PILL, config.className, className)}>
            {config.label}
        </span>
    );
}

export function JobStatusBadge({
    status,
    className,
}: {
    status: JobStatus;
    className?: string;
}) {
    const config = JOB_STATUS_MAP[status];
    return (
        <span className={cn(BASE_PILL, config.className, className)}>
            {config.label}
        </span>
    );
}

export function EmploymentStatusBadge({
    status,
    className,
}: {
    status: EmploymentStatus;
    className?: string;
}) {
    const config = EMPLOYMENT_STATUS_MAP[status];
    return (
        <span className={cn(BASE_PILL, config.className, className)}>
            {config.label}
        </span>
    );
}

export function getEmploymentTypeLabel(type: EmploymentType): string {
    return EMPLOYMENT_TYPE_LABELS[type] ?? type;
}

export function ExtractionStatusBadge({
    status,
    className,
}: {
    status: ExtractionStatus;
    className?: string;
}) {
    if (status === 'processing') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
                    className,
                )}
            >
                <Loader2 className="size-3 animate-spin" />
                Memproses
            </span>
        );
    }

    if (status === 'ready') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
                    className,
                )}
            >
                <CheckCircle2 className="size-3" />
                Siap
            </span>
        );
    }

    if (status === 'failed') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
                    className,
                )}
            >
                <XCircle className="size-3" />
                Gagal
            </span>
        );
    }

    return (
        <span
            className={cn(
                BASE_PILL,
                'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
                className,
            )}
        >
            <Clock className="size-3" />
            Menunggu
        </span>
    );
}

export function SyncStatusBadge({
    status,
    className,
}: {
    status: SyncStatus;
    className?: string;
}) {
    if (status === 'success') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
                    className,
                )}
            >
                <CheckCircle2 className="size-3" />
                Berhasil
            </span>
        );
    }

    if (status === 'failed') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
                    className,
                )}
            >
                <XCircle className="size-3" />
                Gagal
            </span>
        );
    }

    return (
        <span
            className={cn(
                BASE_PILL,
                'border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300',
                className,
            )}
        >
            <Clock className="size-3" />
            Menunggu
        </span>
    );
}

export function AuditSourceBadge({
    source,
    className,
}: {
    source: AuditSource;
    className?: string;
}) {
    if (source === 'telegram') {
        return (
            <span
                className={cn(
                    BASE_PILL,
                    'border-sky-600 bg-sky-600 text-white dark:border-sky-500 dark:bg-sky-600',
                    className,
                )}
            >
                Telegram Bot
            </span>
        );
    }

    return (
        <span
            className={cn(
                BASE_PILL,
                'border-[#0F1E2E] bg-[#0F1E2E] text-white dark:border-slate-600 dark:bg-slate-700',
                className,
            )}
        >
            Web App
        </span>
    );
}

export function UserRoleBadge({
    role,
    className,
}: {
    role: UserRole;
    className?: string;
}) {
    const config = ROLE_MAP[role];
    return (
        <span className={cn(BASE_PILL, config.className, className)}>
            {config.label}
        </span>
    );
}

export function AiMatchScoreBadge({
    score,
    showLabel = true,
    className,
}: {
    score: number | null;
    showLabel?: boolean;
    className?: string;
}) {
    if (score === null || score === undefined) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 tabular-nums dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
                    className,
                )}
            >
                Belum dinilai
            </span>
        );
    }

    if (score >= 80) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 tabular-nums dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                    className,
                )}
            >
                <Sparkles className="size-3" />
                {score}%{showLabel ? ' Sangat Cocok' : ''}
            </span>
        );
    }

    if (score >= 60) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 tabular-nums dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
                    className,
                )}
            >
                {score}%{showLabel ? ' Cukup Cocok' : ''}
            </span>
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 tabular-nums dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
                className,
            )}
        >
            <AlertTriangle className="size-3" />
            {score}%{showLabel ? ' Kurang Cocok' : ''}
        </span>
    );
}
