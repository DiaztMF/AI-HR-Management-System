import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Briefcase,
    Calendar,
    Kanban,
    MapPin,
    Pencil,
    Sparkles,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import {
    getEmploymentTypeLabel,
    JobStatusBadge,
} from '@/components/hr/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { index as jobsIndex, update as jobsUpdate } from '@/routes/jobs';
import { index as jobApplicationsIndex } from '@/routes/jobs/applications';
import type { EmploymentType, JobStatus, JobVacancy } from '@/types';

function parseSkills(raw: string): string[] {
    return raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
}

export default function JobShow({ job }: { job: JobVacancy }) {
    const { auth } = usePage().props;
    const canMutate =
        auth.user?.role === 'admin' || auth.user?.role === 'hr_staff';

    const [editOpen, setEditOpen] = useState(false);
    const [mustText, setMustText] = useState(
        (job.must_have_skills ?? []).join(', '),
    );
    const [niceText, setNiceText] = useState(
        (job.nice_to_have_skills ?? []).join(', '),
    );

    const form = useForm({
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

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            must_have_skills: parseSkills(mustText),
            nice_to_have_skills: parseSkills(niceText),
        }));
        form.patch(jobsUpdate(job.id).url, {
            preserveScroll: true,
            onSuccess: () => setEditOpen(false),
        });
    };

    return (
        <>
            <Head title={job.title} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <Link
                            href={jobsIndex()}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Daftar Lowongan
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {job.title}
                            </h1>
                            <JobStatusBadge status={job.status} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                                <Briefcase className="size-3.5" />
                                {job.department}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3.5" />
                                {job.location}
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Calendar className="size-3.5" />
                                {getEmploymentTypeLabel(job.employment_type)} ·
                                Min. {job.min_experience_years} tahun
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-foreground tabular-nums">
                                <Users className="size-3.5" />
                                {job.applications_count ?? 0} Pelamar
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {canMutate && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditOpen(true)}
                            >
                                <Pencil className="size-4" />
                                Edit Lowongan
                            </Button>
                        )}
                        <Button asChild>
                            <Link href={jobApplicationsIndex(job.id)}>
                                <Kanban className="size-4" />
                                Buka Pipeline Pelamar
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <Card className="lg:col-span-8">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Deskripsi Pekerjaan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                                {job.description}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Sparkles className="size-4 text-[#F97316]" />
                                Kriteria Penilaian AI
                            </CardTitle>
                            <CardDescription>
                                Acuan sistem ATS untuk menilai kecocokan CV
                                kandidat.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div>
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Keahlian Wajib (Must-Have)
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {(job.must_have_skills ?? []).map(
                                        (skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-sm bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary dark:bg-primary/20"
                                            >
                                                {skill}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Nilai Tambah (Nice-to-Have)
                                </p>
                                {(job.nice_to_have_skills?.length ?? 0) ===
                                0 ? (
                                    <p className="mt-1.5 text-xs text-muted-foreground">
                                        Tidak ada kriteria tambahan.
                                    </p>
                                ) : (
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        {job.nice_to_have_skills.map(
                                            (skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-sm border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                                                >
                                                    {skill}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Edit Lowongan Kerja</DialogTitle>
                        <DialogDescription>
                            Perubahan akan otomatis disinkronkan ke Google
                            Sheets.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Judul Posisi</Label>
                                <Input
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Departemen</Label>
                                <Input
                                    value={form.data.department}
                                    onChange={(e) =>
                                        form.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Lokasi</Label>
                                <Input
                                    value={form.data.location}
                                    onChange={(e) =>
                                        form.setData('location', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Tipe</Label>
                                <Select
                                    value={form.data.employment_type}
                                    onValueChange={(v) =>
                                        form.setData(
                                            'employment_type',
                                            v as EmploymentType,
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
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Status</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(v) =>
                                        form.setData('status', v as JobStatus)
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
                            </div>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Must-Have Skills (koma)</Label>
                                <Input
                                    value={mustText}
                                    onChange={(e) =>
                                        setMustText(e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Nice-to-Have Skills (koma)</Label>
                                <Input
                                    value={niceText}
                                    onChange={(e) =>
                                        setNiceText(e.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Deskripsi</Label>
                                <textarea
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                    required
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

JobShow.layout = {
    breadcrumbs: [
        {
            title: 'Lowongan Kerja',
            href: jobsIndex(),
        },
        {
            title: 'Detail Lowongan',
            href: '#',
        },
    ],
};
