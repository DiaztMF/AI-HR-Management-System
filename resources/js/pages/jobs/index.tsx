import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Kanban,
    MapPin,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/hr/empty-state';
import { PaginationBar } from '@/components/hr/pagination-bar';
import {
    getEmploymentTypeLabel,
    JobStatusBadge,
} from '@/components/hr/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { safeFilterValue } from '@/lib/formatters';
import {
    index as jobsIndex,
    show as jobsShow,
    store as jobsStore,
    update as jobsUpdate,
} from '@/routes/jobs';
import { index as jobApplicationsIndex } from '@/routes/jobs/applications';
import type {
    EmploymentType,
    JobStatus,
    JobVacancy,
    PaginatedResponse,
} from '@/types';

type Filters = {
    search?: string;
    status?: string;
    department?: string;
};

type Props = {
    jobs: PaginatedResponse<JobVacancy>;
    filters: Filters;
};

type JobFormData = {
    title: string;
    department: string;
    location: string;
    employment_type: EmploymentType;
    description: string;
    must_have_skills: string[];
    nice_to_have_skills: string[];
    min_experience_years: number;
    status: JobStatus;
};

function parseSkillList(raw: string): string[] {
    return raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
}

export default function JobsIndex({ jobs, filters }: Props) {
    const { auth } = usePage().props;
    const canMutate =
        auth.user?.role === 'admin' || auth.user?.role === 'hr_staff';

    const [search, setSearch] = useState(safeFilterValue(filters?.search, ''));
    const [statusFilter, setStatusFilter] = useState(
        safeFilterValue(filters?.status, 'all'),
    );
    const [departmentFilter, setDepartmentFilter] = useState(
        safeFilterValue(filters?.department, ''),
    );

    const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
    const [editingJob, setEditingJob] = useState<JobVacancy | null>(null);
    const [mustHaveText, setMustHaveText] = useState('');
    const [niceToHaveText, setNiceToHaveText] = useState('');

    const form = useForm<JobFormData>({
        title: '',
        department: '',
        location: '',
        employment_type: 'full_time',
        description: '',
        must_have_skills: [],
        nice_to_have_skills: [],
        min_experience_years: 1,
        status: 'open',
    });

    const applyFilters = (next?: Partial<Filters>) => {
        const params: Record<string, string> = {};
        const s = next?.search ?? search;
        const st = next?.status ?? statusFilter;
        const d = next?.department ?? departmentFilter;

        if (s.trim()) params.search = s.trim();
        if (st && st !== 'all') params.status = st;
        if (d.trim()) params.department = d.trim();

        router.get(jobsIndex().url, params, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setDepartmentFilter('');
        router.get(jobsIndex().url, {}, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setEditingJob(null);
        setMustHaveText('');
        setNiceToHaveText('');
        form.reset();
        form.clearErrors();
        setModalMode('create');
    };

    const openEditModal = (job: JobVacancy) => {
        setEditingJob(job);
        setMustHaveText((job.must_have_skills ?? []).join(', '));
        setNiceToHaveText((job.nice_to_have_skills ?? []).join(', '));
        form.setData({
            title: job.title,
            department: job.department,
            location: job.location,
            employment_type: job.employment_type,
            description: job.description,
            must_have_skills: job.must_have_skills ?? [],
            nice_to_have_skills: job.nice_to_have_skills ?? [],
            min_experience_years: job.min_experience_years,
            status: job.status,
        });
        form.clearErrors();
        setModalMode('edit');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            must_have_skills: parseSkillList(mustHaveText),
            nice_to_have_skills: parseSkillList(niceToHaveText),
        }));

        if (modalMode === 'edit' && editingJob) {
            form.patch(jobsUpdate(editingJob.id).url, {
                preserveScroll: true,
                onSuccess: () => {
                    setModalMode(null);
                    setEditingJob(null);
                },
            });
            return;
        }

        form.post(jobsStore().url, {
            preserveScroll: true,
            onSuccess: () => {
                setModalMode(null);
                form.reset();
            },
        });
    };

    return (
        <>
            <Head title="Lowongan Kerja" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Rekrutmen &amp; ATS AI
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                            Daftar Lowongan Kerja
                        </h1>
                    </div>

                    {canMutate && (
                        <Button type="button" onClick={openCreateModal}>
                            <Plus className="size-4" />
                            Buat Lowongan
                        </Button>
                    )}
                </div>

                {/* Filter Bar */}
                <Card>
                    <CardContent className="pt-5">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters();
                            }}
                            className="grid gap-3 md:grid-cols-12"
                        >
                            <div className="relative md:col-span-5">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari judul posisi atau departemen..."
                                    className="pl-9"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <Input
                                    value={departmentFilter}
                                    onChange={(e) =>
                                        setDepartmentFilter(e.target.value)
                                    }
                                    placeholder="Filter departemen (eksak)"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Select
                                    value={statusFilter}
                                    onValueChange={(val) => {
                                        setStatusFilter(val);
                                        applyFilters({ status: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="open">
                                            Terbuka
                                        </SelectItem>
                                        <SelectItem value="draft">
                                            Draf
                                        </SelectItem>
                                        <SelectItem value="closed">
                                            Ditutup
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-2 md:col-span-2">
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    className="flex-1"
                                >
                                    Filter
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={resetFilters}
                                    title="Reset filter"
                                >
                                    <RotateCcw className="size-4" />
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Jobs Grid */}
                {jobs.data.length === 0 ? (
                    <EmptyState
                        icon={Briefcase}
                        title="Belum ada lowongan ditemukan"
                        description="Buat lowongan baru atau sesuaikan filter pencarian Anda."
                        action={
                            canMutate && (
                                <Button type="button" onClick={openCreateModal}>
                                    <Plus className="size-4" />
                                    Buat Lowongan Pertama
                                </Button>
                            )
                        }
                    />
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {jobs.data.map((job) => (
                            <Card
                                key={job.id}
                                className="flex flex-col justify-between transition-shadow hover:shadow-md"
                            >
                                <CardContent className="flex flex-1 flex-col gap-4 pt-5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                                {job.department}
                                            </p>
                                            <Link
                                                href={jobsShow(job.id)}
                                                className="mt-0.5 block truncate text-base font-bold text-foreground hover:text-primary"
                                            >
                                                {job.title}
                                            </Link>
                                        </div>
                                        <JobStatusBadge status={job.status} />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="size-3.5" />
                                            {job.location}
                                        </span>
                                        <span>
                                            {getEmploymentTypeLabel(
                                                job.employment_type,
                                            )}
                                        </span>
                                        <span className="tabular-nums">
                                            Min. {job.min_experience_years} thn
                                        </span>
                                    </div>

                                    {/* Must-Have Skills */}
                                    <div className="flex flex-wrap gap-1.5">
                                        {(job.must_have_skills ?? [])
                                            .slice(0, 4)
                                            .map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-sm bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        {(job.must_have_skills?.length ?? 0) >
                                            4 && (
                                            <span className="rounded-sm bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                                                +
                                                {(job.must_have_skills
                                                    ?.length ?? 0) - 4}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-auto flex items-center justify-between border-t border-border pt-3.5">
                                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground tabular-nums">
                                            <Users className="size-3.5 text-muted-foreground" />
                                            {job.applications_count ?? 0}{' '}
                                            Pelamar
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            {canMutate && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    onClick={() =>
                                                        openEditModal(job)
                                                    }
                                                    title="Edit lowongan"
                                                >
                                                    <Pencil className="size-3.5" />
                                                </Button>
                                            )}
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="h-8 gap-1 text-xs"
                                            >
                                                <Link href={jobsShow(job.id)}>
                                                    Detail
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                size="sm"
                                                className="h-8 gap-1 text-xs"
                                            >
                                                <Link
                                                    href={jobApplicationsIndex(
                                                        job.id,
                                                    )}
                                                >
                                                    <Kanban className="size-3.5" />
                                                    Pipeline
                                                    <ArrowRight className="size-3" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <PaginationBar paginated={jobs} />
            </div>

            {/* Modal Tambah / Edit Lowongan */}
            <Dialog
                open={modalMode !== null}
                onOpenChange={(open) => !open && setModalMode(null)}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>
                            {modalMode === 'edit'
                                ? 'Edit Lowongan Kerja'
                                : 'Buat Lowongan Kerja Baru'}
                        </DialogTitle>
                        <DialogDescription>
                            Kriteria skill wajib dan pengalaman akan dipakai AI
                            untuk menghitung skor kecocokan CV kandidat.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="job-title">Judul Posisi</Label>
                                <Input
                                    id="job-title"
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Senior Civil Engineer"
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="job-dept">Departemen</Label>
                                <Input
                                    id="job-dept"
                                    value={form.data.department}
                                    onChange={(e) =>
                                        form.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Engineering"
                                    required
                                />
                                <InputError message={form.errors.department} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label htmlFor="job-location">Lokasi</Label>
                                <Input
                                    id="job-location"
                                    value={form.data.location}
                                    onChange={(e) =>
                                        form.setData('location', e.target.value)
                                    }
                                    placeholder="Jakarta Selatan (Hybrid)"
                                    required
                                />
                                <InputError message={form.errors.location} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Tipe Pekerjaan</Label>
                                <Select
                                    value={form.data.employment_type}
                                    onValueChange={(val) =>
                                        form.setData(
                                            'employment_type',
                                            val as EmploymentType,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="full_time">
                                            Penuh Waktu
                                        </SelectItem>
                                        <SelectItem value="part_time">
                                            Paruh Waktu
                                        </SelectItem>
                                        <SelectItem value="contract">
                                            Kontrak Proyek
                                        </SelectItem>
                                        <SelectItem value="internship">
                                            Magang
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors.employment_type}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Status Lowongan</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(val) =>
                                        form.setData('status', val as JobStatus)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="open">
                                            Terbuka
                                        </SelectItem>
                                        <SelectItem value="draft">
                                            Draf
                                        </SelectItem>
                                        <SelectItem value="closed">
                                            Ditutup
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.status} />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="job-exp">
                                    Minimal Pengalaman (Tahun)
                                </Label>
                                <Input
                                    id="job-exp"
                                    type="number"
                                    min={0}
                                    max={40}
                                    value={form.data.min_experience_years}
                                    onChange={(e) =>
                                        form.setData(
                                            'min_experience_years',
                                            Number(e.target.value) || 0,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.min_experience_years}
                                />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="job-must">
                                    Must-Have Skills (pisahkan dengan koma)
                                </Label>
                                <Input
                                    id="job-must"
                                    value={mustHaveText}
                                    onChange={(e) =>
                                        setMustHaveText(e.target.value)
                                    }
                                    placeholder="AutoCAD, SAP2000, Struktur Beton, K3"
                                    required
                                />
                                <InputError
                                    message={form.errors.must_have_skills}
                                />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="job-nice">
                                    Nice-to-Have Skills (opsional, pisahkan
                                    dengan koma)
                                </Label>
                                <Input
                                    id="job-nice"
                                    value={niceToHaveText}
                                    onChange={(e) =>
                                        setNiceToHaveText(e.target.value)
                                    }
                                    placeholder="BIM, Primavera P6, ISO 45001"
                                />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label htmlFor="job-desc">
                                    Deskripsi &amp; Tanggung Jawab
                                </Label>
                                <textarea
                                    id="job-desc"
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    placeholder="Jelaskan tanggung jawab utama dan kualifikasi posisi..."
                                    required
                                />
                                <InputError message={form.errors.description} />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setModalMode(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                {modalMode === 'edit'
                                    ? 'Simpan Perubahan'
                                    : 'Publikasikan Lowongan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

JobsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Lowongan Kerja',
            href: jobsIndex(),
        },
    ],
};
