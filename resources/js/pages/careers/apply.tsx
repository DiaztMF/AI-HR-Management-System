import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Briefcase,
    Check,
    CheckCircle2,
    FileText,
    MapPin,
    Search,
    Send,
    Trash2,
    UploadCloud,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { LanguageSwitcher } from '@/components/welcome/language-switcher';
import { formatPublicEmploymentType, WELCOME_COPY } from '@/data/welcome-i18n';
import type { Locale, PublicJobVacancy } from '@/data/welcome-i18n';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';
import { submit as careersSubmit } from '@/routes/careers';

const LOCALE_STORAGE_KEY = 'jmk_public_locale';
const MAX_CV_SIZE = 5 * 1024 * 1024;

const CONTAINER = 'mx-auto w-full max-w-[1840px] px-[clamp(1.25rem,4vw,4rem)]';

export default function CareersApply({
    openJobs = [],
}: {
    openJobs?: PublicJobVacancy[];
}) {
    const { auth } = usePage().props;
    const [locale, setLocale] = useState<Locale>('id');
    const [search, setSearch] = useState('');
    const [selectedJobId, setSelectedJobId] = useState<string>(
        openJobs[0]?.id ?? '',
    );
    const [submittedJobTitle, setSubmittedJobTitle] = useState<string | null>(
        null,
    );
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const form = useForm<{
        full_name: string;
        email: string;
        phone: string;
        cv: File | null;
    }>({
        full_name: '',
        email: '',
        phone: '',
        cv: null,
    });

    // Sync locale preference & pre-select job from ?job=<uuid>
    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
            if (saved === 'id' || saved === 'en') {
                setLocale(saved);
            }
            const params = new URLSearchParams(window.location.search);
            const jobParam = params.get('job');
            if (jobParam && openJobs.some((j) => j.id === jobParam)) {
                setSelectedJobId(jobParam);
            }
        } catch {
            // Ignore browser storage/URL errors
        }
    }, [openJobs]);

    const handleLocaleChange = (next: Locale) => {
        setLocale(next);
        try {
            window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
    };

    const filteredJobs = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return openJobs;
        return openJobs.filter(
            (j) =>
                j.title.toLowerCase().includes(q) ||
                j.department.toLowerCase().includes(q) ||
                j.location.toLowerCase().includes(q) ||
                j.must_have_skills.some((s) => s.toLowerCase().includes(q)),
        );
    }, [openJobs, search]);

    const selectedJob = useMemo(
        () =>
            openJobs.find((j) => j.id === selectedJobId) ?? openJobs[0] ?? null,
        [openJobs, selectedJobId],
    );

    const t = WELCOME_COPY[locale];
    const ap = t.applyPage;
    const isId = locale === 'id';

    const handleFileSelect = (file: File | null) => {
        if (!file) return;
        if (file.type !== 'application/pdf') {
            toast.error(
                isId
                    ? 'File CV harus berformat PDF.'
                    : 'CV file must be in PDF format.',
            );
            return;
        }
        if (file.size > MAX_CV_SIZE) {
            toast.error(
                isId
                    ? 'Ukuran file CV maksimal 5 MB.'
                    : 'Maximum CV file size is 5 MB.',
            );
            return;
        }
        form.setData('cv', file);
        form.clearErrors('cv');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedJob) return;
        if (!form.data.cv) {
            toast.error(
                isId
                    ? 'Silakan unggah file CV PDF Anda terlebih dahulu.'
                    : 'Please upload your PDF CV file first.',
            );
            return;
        }

        form.post(careersSubmit(selectedJob.id).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSubmittedJobTitle(selectedJob.title);
                form.reset();
            },
        });
    };

    return (
        <>
            <Head title={ap.headTitle} />

            <div className="min-h-screen bg-[#F6F8FB] text-[#0B172A] antialiased selection:bg-[#F97316]/15 selection:text-[#0B172A]">
                {/* Crisp Corporate Header */}
                <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
                    <div
                        className={cn(
                            CONTAINER,
                            'flex h-18 items-center justify-between lg:h-20',
                        )}
                    >
                        <div className="flex items-center gap-6">
                            <Link
                                href={home()}
                                className="flex items-center focus:outline-none"
                                aria-label="JMK Group Home"
                            >
                                <img
                                    src="/images/jmk/jmk-logo-on-light.svg"
                                    alt="JMK Group — PT Jaya Mandiri Konstruksi"
                                    className="h-8 w-auto sm:h-9"
                                />
                            </Link>

                            <Link
                                href={home()}
                                className="hidden items-center gap-1.5 border-l border-slate-200 pl-6 text-xs font-semibold text-slate-600 transition-colors hover:text-[#EA580C] sm:inline-flex"
                            >
                                <ArrowLeft className="size-3.5" />
                                {ap.backHome}
                            </Link>
                        </div>

                        <LanguageSwitcher
                            locale={locale}
                            onChange={handleLocaleChange}
                            scrolled
                        />
                    </div>
                </header>

                {/* Architectural Navy Header Band */}
                <section className="bg-[#0B172A] py-14 text-white lg:py-20">
                    <div className={CONTAINER}>
                        <Link
                            href={home()}
                            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#FB923C] sm:hidden"
                        >
                            <ArrowLeft className="size-3.5" />
                            {ap.backHome}
                        </Link>

                        <div className="flex items-center gap-3">
                            <span className="h-[2px] w-8 bg-[#F97316]" />
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FB923C] uppercase">
                                {ap.eyebrow}
                            </p>
                        </div>

                        <h1 className="font-editorial mt-4 max-w-4xl text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.02em]">
                            {isId
                                ? 'Lowongan Terbuka & Pengiriman Lamaran Langsung.'
                                : 'Open Positions & Direct Application.'}
                        </h1>
                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                            {isId
                                ? 'Pilih posisi yang sedang dibuka oleh tim HR JMK Group, isi data singkat Anda, dan unggah CV PDF. Berkas langsung diproses oleh sistem seleksi kami.'
                                : 'Select an active opening managed by JMK Group HR, fill in your brief contact details, and upload your PDF CV directly into our recruitment pipeline.'}
                        </p>

                        {/* 4-Step Selection Flow */}
                        <div className="mt-10 border-t border-white/15 pt-8">
                            <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-slate-400 uppercase">
                                {ap.processTitle}
                            </p>
                            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {ap.steps.map((st) => (
                                    <div key={st.step} className="space-y-1.5">
                                        <span className="font-mono text-xs font-bold text-[#FB923C]">
                                            {st.step}
                                        </span>
                                        <h2 className="text-sm font-bold text-white">
                                            {st.title}
                                        </h2>
                                        <p className="text-xs leading-relaxed text-slate-300">
                                            {st.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main Content */}
                <main className="py-12 lg:py-16">
                    <div className={CONTAINER}>
                        {openJobs.length === 0 ? (
                            <div className="mx-auto max-w-xl rounded-sm border border-slate-200 bg-white p-12 text-center shadow-xs">
                                <Briefcase className="mx-auto size-10 text-slate-300" />
                                <h2 className="font-editorial mt-4 text-2xl font-medium text-[#0B172A]">
                                    {isId
                                        ? 'Belum Ada Lowongan Terbuka Saat Ini'
                                        : 'No Open Positions Available Right Now'}
                                </h2>
                                <p className="mt-2 text-sm text-slate-500">
                                    {isId
                                        ? 'Seluruh posisi proyek saat ini telah terisi. Kunjungi kembali halaman ini secara berkala untuk pembaruan terbaru dari JMK Group.'
                                        : 'All current project openings have been filled. Please check back periodically for upcoming opportunities at JMK Group.'}
                                </p>
                                <Button
                                    asChild
                                    className="mt-6 bg-[#0B172A] text-white hover:bg-[#F97316] hover:text-[#0B172A]"
                                >
                                    <Link href={home()}>{ap.backHome}</Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                                {/* Left Column: Live Open Positions from Database */}
                                <div className="space-y-5 lg:col-span-6">
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <h2 className="text-lg font-bold text-[#0B172A]">
                                                {ap.selectRoleTitle} (
                                                {openJobs.length})
                                            </h2>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {ap.selectRoleHint}
                                            </p>
                                        </div>

                                        {openJobs.length > 3 && (
                                            <div className="relative w-full sm:w-56">
                                                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
                                                <Input
                                                    value={search}
                                                    onChange={(e) =>
                                                        setSearch(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        isId
                                                            ? 'Cari posisi / keahlian...'
                                                            : 'Search role / skill...'
                                                    }
                                                    className="h-9 bg-white pl-8 text-xs text-[#0B172A]"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3.5">
                                        {filteredJobs.map((jobItem, idx) => {
                                            const active =
                                                selectedJob?.id === jobItem.id;
                                            const code = String(
                                                idx + 1,
                                            ).padStart(2, '0');
                                            return (
                                                <button
                                                    key={jobItem.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedJobId(
                                                            jobItem.id,
                                                        );
                                                        setSubmittedJobTitle(
                                                            null,
                                                        );
                                                    }}
                                                    className={cn(
                                                        'w-full rounded-sm border bg-white p-5 text-left transition-all',
                                                        active
                                                            ? 'border-[#F97316] shadow-sm ring-2 ring-[#F97316]/25'
                                                            : 'border-slate-200 hover:border-slate-300',
                                                    )}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p className="font-mono text-[10px] font-bold tracking-widest text-[#EA580C] uppercase">
                                                                {code} ·{' '}
                                                                {
                                                                    jobItem.department
                                                                }
                                                            </p>
                                                            <h3 className="mt-1 text-base font-bold text-[#0B172A]">
                                                                {jobItem.title}
                                                            </h3>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border',
                                                                active
                                                                    ? 'border-[#F97316] bg-[#F97316] text-white'
                                                                    : 'border-slate-300',
                                                            )}
                                                        >
                                                            {active && (
                                                                <Check className="size-3" />
                                                            )}
                                                        </span>
                                                    </div>

                                                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                                                        {jobItem.description}
                                                    </p>

                                                    {jobItem.must_have_skills
                                                        .length > 0 && (
                                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                                            {jobItem.must_have_skills.map(
                                                                (skill) => (
                                                                    <span
                                                                        key={
                                                                            skill
                                                                        }
                                                                        className="rounded-xs bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                                                    >
                                                                        {skill}
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Briefcase className="size-3 text-[#EA580C]" />
                                                            {jobItem.min_experience_years >
                                                            0
                                                                ? `${jobItem.min_experience_years}+ ${isId ? 'Tahun' : 'Years'}`
                                                                : isId
                                                                  ? 'Semua Level'
                                                                  : 'All Levels'}{' '}
                                                            ·{' '}
                                                            {formatPublicEmploymentType(
                                                                jobItem.employment_type,
                                                                locale,
                                                            )}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin className="size-3 text-[#EA580C]" />
                                                            {jobItem.location}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Right Column: 1-Step Direct CV Upload Form */}
                                <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-26 lg:col-span-6 lg:p-8">
                                    {submittedJobTitle ? (
                                        <div className="py-8 text-center">
                                            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                                <CheckCircle2 className="size-8" />
                                            </div>
                                            <h2 className="font-editorial mt-5 text-2xl font-medium text-[#0B172A]">
                                                {isId
                                                    ? 'Lamaran & CV Anda Telah Diterima!'
                                                    : 'Your Application & CV Have Been Received!'}
                                            </h2>
                                            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
                                                {isId
                                                    ? `Terima kasih telah melamar untuk posisi ${submittedJobTitle}. Berkas CV Anda sedang diproses secara otomatis untuk ditinjau oleh tim HR JMK Group.`
                                                    : `Thank you for applying for ${submittedJobTitle}. Your CV is being processed automatically for review by the JMK Group HR team.`}
                                            </p>
                                            <div className="mt-7 flex flex-wrap justify-center gap-3">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setSubmittedJobTitle(
                                                            null,
                                                        )
                                                    }
                                                    className="border-slate-300 bg-white text-[#0B172A] hover:bg-slate-100"
                                                >
                                                    {isId
                                                        ? 'Lamar Posisi Lain'
                                                        : 'Apply for Another Role'}
                                                </Button>
                                                <Button
                                                    asChild
                                                    className="bg-[#0B172A] text-white hover:bg-[#F97316] hover:text-[#0B172A]"
                                                >
                                                    <Link href={home()}>
                                                        {ap.backHome}
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ) : selectedJob ? (
                                        <form
                                            onSubmit={handleSubmit}
                                            className="space-y-5"
                                        >
                                            <div className="border-b border-slate-100 pb-5">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/30 bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#C2410C] uppercase">
                                                    {selectedJob.department} ·{' '}
                                                    {selectedJob.location}
                                                </span>
                                                <h2 className="mt-2.5 text-xl font-bold text-[#0B172A]">
                                                    {isId
                                                        ? `Lamar: ${selectedJob.title}`
                                                        : `Apply: ${selectedJob.title}`}
                                                </h2>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                                    {isId
                                                        ? 'Lengkapi identitas singkat dan unggah CV PDF Anda. Lamaran langsung diteruskan ke tim HR & sistem evaluasi AI.'
                                                        : 'Fill in your contact details and upload your PDF CV. Your application goes directly to our HR team & AI screening pipeline.'}
                                                </p>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1.5 sm:col-span-2">
                                                    <Label
                                                        htmlFor="apply-name"
                                                        className="text-xs font-semibold text-slate-700"
                                                    >
                                                        {ap.nameLabel} *
                                                    </Label>
                                                    <Input
                                                        id="apply-name"
                                                        value={
                                                            form.data.full_name
                                                        }
                                                        onChange={(e) =>
                                                            form.setData(
                                                                'full_name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={
                                                            ap.namePlaceholder
                                                        }
                                                        className="h-10 bg-white text-sm text-[#0B172A]"
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            form.errors
                                                                .full_name
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label
                                                        htmlFor="apply-email"
                                                        className="text-xs font-semibold text-slate-700"
                                                    >
                                                        {isId
                                                            ? 'Email Aktif *'
                                                            : 'Active Email *'}
                                                    </Label>
                                                    <Input
                                                        id="apply-email"
                                                        type="email"
                                                        value={form.data.email}
                                                        onChange={(e) =>
                                                            form.setData(
                                                                'email',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="nama@email.com"
                                                        className="h-10 bg-white text-sm text-[#0B172A]"
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            form.errors.email
                                                        }
                                                    />
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label
                                                        htmlFor="apply-phone"
                                                        className="text-xs font-semibold text-slate-700"
                                                    >
                                                        {ap.phoneLabel} *
                                                    </Label>
                                                    <Input
                                                        id="apply-phone"
                                                        value={form.data.phone}
                                                        onChange={(e) =>
                                                            form.setData(
                                                                'phone',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={
                                                            ap.phonePlaceholder
                                                        }
                                                        className="h-10 bg-white text-sm text-[#0B172A]"
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            form.errors.phone
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            {/* PDF Dropzone */}
                                            <div className="space-y-1.5">
                                                <Label className="text-xs font-semibold text-slate-700">
                                                    {isId
                                                        ? 'Unggah CV (PDF, maks. 5 MB) *'
                                                        : 'Upload CV (PDF, max 5 MB) *'}
                                                </Label>

                                                <div
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                    onDragOver={(e) =>
                                                        e.preventDefault()
                                                    }
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        handleFileSelect(
                                                            e.dataTransfer
                                                                .files?.[0] ??
                                                                null,
                                                        );
                                                    }}
                                                    className="flex cursor-pointer flex-col items-center justify-center rounded-sm border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-[#F97316] hover:bg-orange-50/40"
                                                >
                                                    <UploadCloud className="mb-2 size-8 text-[#F97316]" />
                                                    <p className="text-sm font-semibold text-[#0B172A]">
                                                        {isId
                                                            ? 'Klik atau seret file CV PDF Anda ke sini'
                                                            : 'Click or drag & drop your PDF CV here'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {isId
                                                            ? 'Hanya format .pdf · Ukuran maksimal 5 MB'
                                                            : 'PDF format only · Maximum size 5 MB'}
                                                    </p>
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="application/pdf"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            handleFileSelect(
                                                                e.target
                                                                    .files?.[0] ??
                                                                    null,
                                                            );
                                                            e.target.value = '';
                                                        }}
                                                    />
                                                </div>

                                                {form.data.cv && (
                                                    <div className="mt-2.5 flex items-center justify-between rounded-sm border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs">
                                                        <div className="flex min-w-0 items-center gap-2.5">
                                                            <FileText className="size-4 shrink-0 text-emerald-700" />
                                                            <div className="min-w-0">
                                                                <p className="truncate font-semibold text-emerald-950">
                                                                    {
                                                                        form
                                                                            .data
                                                                            .cv
                                                                            .name
                                                                    }
                                                                </p>
                                                                <p className="text-[11px] text-emerald-700 tabular-nums">
                                                                    {(
                                                                        form
                                                                            .data
                                                                            .cv
                                                                            .size /
                                                                        (1024 *
                                                                            1024)
                                                                    ).toFixed(
                                                                        2,
                                                                    )}{' '}
                                                                    MB · PDF
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                form.setData(
                                                                    'cv',
                                                                    null,
                                                                )
                                                            }
                                                            className="size-7 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                                            aria-label="Hapus file CV"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                )}

                                                <InputError
                                                    message={form.errors.cv}
                                                />
                                            </div>

                                            <InputError
                                                message={
                                                    (
                                                        form.errors as Record<
                                                            string,
                                                            string
                                                        >
                                                    ).job
                                                }
                                            />

                                            <Button
                                                type="submit"
                                                disabled={
                                                    form.processing ||
                                                    !form.data.cv
                                                }
                                                className="h-11 w-full gap-2 bg-[#F97316] text-sm font-bold text-[#0B172A] hover:bg-[#EA580C] hover:text-white disabled:opacity-50"
                                            >
                                                {form.processing ? (
                                                    <Spinner />
                                                ) : (
                                                    <Send className="size-4" />
                                                )}
                                                {isId
                                                    ? 'Kirim Lamaran & CV Sekarang'
                                                    : 'Submit Application & CV'}
                                            </Button>
                                        </form>
                                    ) : null}
                                </div>
                            </div>
                        )}
                    </div>
                </main>

                {/* Architectural Footer with Centered Antigravity-Style JMK GROUP Wordmark */}
                <footer className="overflow-hidden bg-[#0B172A] text-slate-300">
                    <div className={cn(CONTAINER, 'pt-14 pb-8')}>
                        <div
                            aria-hidden="true"
                            className="py-4 text-center text-[clamp(3.6rem,13.5vw,13rem)] leading-[0.9] font-extrabold tracking-[-0.03em] text-white/95 select-none"
                        >
                            JMK GROUP
                        </div>

                        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
                            <p>
                                &copy; {new Date().getFullYear()}{' '}
                                {t.footer.copyright}
                            </p>

                            <Link
                                href={auth.user ? dashboard() : login()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-[#FB923C]"
                            >
                                {auth.user
                                    ? t.footer.workspaceLabel
                                    : t.footer.staffLoginLabel}
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
