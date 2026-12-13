import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Archive,
    ArrowLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    FileText,
    RefreshCw,
    Save,
    Sparkles,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import {
    AiMatchScoreBadge,
    ApplicationStageBadge,
    ExtractionStatusBadge,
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
import { cn } from '@/lib/utils';
import { update as updateApplicationStage } from '@/routes/applications/stage';
import {
    cvUrl as candidateCvUrl,
    destroy as candidateDestroy,
    reprocess as candidateReprocess,
    update as candidateUpdate,
} from '@/routes/candidates';
import { index as jobsIndex } from '@/routes/jobs';
import { index as jobApplicationsIndex } from '@/routes/jobs/applications';
import type { ApplicationStage, Candidate } from '@/types';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

export default function CandidateShow({ candidate }: { candidate: Candidate }) {
    const { auth } = usePage().props;
    const canMutate =
        auth.user?.role === 'admin' || auth.user?.role === 'hr_staff';

    const primaryApp = candidate.applications?.[0] ?? null;
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [pdfError, setPdfError] = useState<string | null>(null);
    const [numPages, setNumPages] = useState<number>(1);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [scale, setScale] = useState<number>(1.0);
    const [archiveOpen, setArchiveOpen] = useState(false);

    const [skillsText, setSkillsText] = useState(
        (candidate.skills_array ?? []).join(', '),
    );

    const form = useForm({
        full_name: candidate.full_name ?? '',
        email: candidate.email ?? '',
        phone: candidate.phone ?? '',
        skills_array: candidate.skills_array ?? [],
        education_json: candidate.education_json ?? [],
        experience_json: candidate.experience_json ?? [],
        certifications_json: candidate.certifications_json ?? [],
        application_id: primaryApp?.id ?? '',
        hr_notes: primaryApp?.hr_notes ?? '',
    });

    useEffect(() => {
        let active = true;
        fetch(candidateCvUrl(candidate.id).url, {
            headers: { Accept: 'application/json' },
        })
            .then((res) => {
                if (!res.ok) throw new Error('Tidak dapat memuat tautan CV.');
                return res.json() as Promise<{ url: string }>;
            })
            .then((data) => {
                if (active) setPdfUrl(data.url);
            })
            .catch(() => {
                if (active) {
                    setPdfError(
                        'Pratinjau PDF belum tersedia (file CV belum terunggah ke R2 pada lingkungan lokal).',
                    );
                }
            });
        return () => {
            active = false;
        };
    }, [candidate.id]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        const parsedSkills = skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

        form.transform((data) => ({
            ...data,
            skills_array: parsedSkills,
        }));

        form.patch(candidateUpdate(candidate.id).url, {
            preserveScroll: true,
        });
    };

    const handleReprocess = () => {
        router.post(
            candidateReprocess(candidate.id).url,
            {},
            { preserveScroll: true },
        );
    };

    const handleArchive = () => {
        router.delete(candidateDestroy(candidate.id).url, {
            onSuccess: () => {
                setArchiveOpen(false);
                if (primaryApp?.job_vacancy_id) {
                    router.visit(
                        jobApplicationsIndex(primaryApp.job_vacancy_id).url,
                    );
                } else {
                    router.visit(jobsIndex().url);
                }
            },
        });
    };

    const handleStageChange = (stage: ApplicationStage) => {
        if (!primaryApp || !canMutate) return;
        router.patch(
            updateApplicationStage(primaryApp.id).url,
            { stage },
            { preserveScroll: true },
        );
    };

    const score = primaryApp?.ai_match_score ?? null;
    const scoreBarColor =
        score === null
            ? 'bg-slate-300'
            : score >= 80
              ? 'bg-emerald-500'
              : score >= 60
                ? 'bg-amber-500'
                : 'bg-rose-500';

    return (
        <>
            <Head
                title={`Kandidat — ${candidate.full_name ?? 'Profil Kandidat'}`}
            />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                        <Link
                            href={
                                primaryApp?.job_vacancy_id
                                    ? jobApplicationsIndex(
                                          primaryApp.job_vacancy_id,
                                      )
                                    : jobsIndex()
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            Kembali ke Pipeline Pelamar
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {candidate.full_name ?? 'Kandidat Tanpa Nama'}
                            </h1>
                            <ExtractionStatusBadge
                                status={candidate.extraction_status}
                            />
                            {primaryApp && (
                                <ApplicationStageBadge
                                    stage={primaryApp.stage}
                                />
                            )}
                        </div>
                        {primaryApp?.job_vacancy && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Melamar untuk:{' '}
                                <strong className="text-foreground">
                                    {primaryApp.job_vacancy.title}
                                </strong>{' '}
                                ({primaryApp.job_vacancy.department})
                            </p>
                        )}
                    </div>

                    {canMutate && (
                        <div className="flex flex-wrap items-center gap-2">
                            {primaryApp && (
                                <Select
                                    value={primaryApp.stage}
                                    onValueChange={(val) =>
                                        handleStageChange(
                                            val as ApplicationStage,
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-40 text-xs">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="applied">
                                            Melamar
                                        </SelectItem>
                                        <SelectItem value="screening">
                                            Screening
                                        </SelectItem>
                                        <SelectItem value="interview">
                                            Wawancara
                                        </SelectItem>
                                        <SelectItem value="offering">
                                            Penawaran
                                        </SelectItem>
                                        <SelectItem value="hired">
                                            Diterima
                                        </SelectItem>
                                        <SelectItem value="rejected">
                                            Ditolak
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleReprocess}
                            >
                                <RefreshCw className="size-3.5" />
                                Proses Ulang AI
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setArchiveOpen(true)}
                                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40"
                            >
                                <Archive className="size-3.5" />
                                Arsipkan
                            </Button>
                        </div>
                    )}
                </div>

                {/* Split-View: Left PDF Viewer, Right AI Score + Verification Form */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left Pane: PDF Viewer */}
                    <Card className="flex flex-col overflow-hidden lg:col-span-6">
                        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
                            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                                <FileText className="size-4 text-[#F97316]" />
                                Dokumen CV PDF
                            </div>
                            <div className="flex items-center gap-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-7"
                                    onClick={() =>
                                        setScale((s) => Math.max(0.6, s - 0.15))
                                    }
                                    title="Perkecil"
                                >
                                    <ZoomOut className="size-3.5" />
                                </Button>
                                <span className="w-11 text-center text-[11px] font-medium tabular-nums">
                                    {Math.round(scale * 100)}%
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-7"
                                    onClick={() =>
                                        setScale((s) => Math.min(2, s + 0.15))
                                    }
                                    title="Perbesar"
                                >
                                    <ZoomIn className="size-3.5" />
                                </Button>
                                {pdfUrl && (
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="icon"
                                        className="size-7"
                                        title="Buka di tab baru"
                                    >
                                        <a
                                            href={pdfUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <ExternalLink className="size-3.5" />
                                        </a>
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="flex min-h-[540px] flex-1 flex-col items-center justify-center overflow-auto bg-slate-100 p-4 dark:bg-slate-900/60">
                            {pdfError ? (
                                <div className="max-w-sm rounded-xl border border-border bg-card p-6 text-center">
                                    <FileText className="mx-auto mb-2 size-8 text-muted-foreground" />
                                    <p className="text-sm font-semibold text-foreground">
                                        Pratinjau PDF Tidak Tersedia
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {pdfError}
                                    </p>
                                    {candidate.raw_cv_text && (
                                        <div className="mt-4 max-h-60 overflow-y-auto rounded-lg border border-border bg-muted/50 p-3 text-left font-mono text-[11px] whitespace-pre-wrap text-foreground/80">
                                            {candidate.raw_cv_text}
                                        </div>
                                    )}
                                </div>
                            ) : !pdfUrl ? (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Spinner />
                                    Memuat pratinjau CV...
                                </div>
                            ) : (
                                <Document
                                    file={pdfUrl}
                                    onLoadSuccess={({ numPages: total }) =>
                                        setNumPages(total)
                                    }
                                    onLoadError={() =>
                                        setPdfError(
                                            'Gagal merender dokumen PDF dari penyimpanan.',
                                        )
                                    }
                                    loading={
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Spinner />
                                            Merender halaman PDF...
                                        </div>
                                    }
                                >
                                    <Page
                                        pageNumber={pageNumber}
                                        scale={scale}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={false}
                                        className="shadow-md"
                                    />
                                </Document>
                            )}
                        </div>

                        {pdfUrl && !pdfError && numPages > 1 && (
                            <div className="flex items-center justify-center gap-3 border-t border-border bg-card px-4 py-2 text-xs">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="size-7"
                                    disabled={pageNumber <= 1}
                                    onClick={() =>
                                        setPageNumber((p) => Math.max(1, p - 1))
                                    }
                                >
                                    <ChevronLeft className="size-3.5" />
                                </Button>
                                <span className="tabular-nums">
                                    Halaman {pageNumber} / {numPages}
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="size-7"
                                    disabled={pageNumber >= numPages}
                                    onClick={() =>
                                        setPageNumber((p) =>
                                            Math.min(numPages, p + 1),
                                        )
                                    }
                                >
                                    <ChevronRight className="size-3.5" />
                                </Button>
                            </div>
                        )}
                    </Card>

                    {/* Right Pane: AI Match Score + Verification Form */}
                    <div className="flex flex-col gap-5 lg:col-span-6">
                        {/* AI Match Score Card */}
                        {primaryApp && (
                            <Card>
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <CardTitle className="flex items-center gap-2 text-base">
                                            <Sparkles className="size-4 text-[#F97316]" />
                                            Analisis Kecocokan AI
                                        </CardTitle>
                                        <AiMatchScoreBadge score={score} />
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Progress Bar */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-muted-foreground">
                                                Skor Kecocokan Keseluruhan
                                            </span>
                                            <span className="font-bold text-foreground tabular-nums">
                                                {score !== null
                                                    ? `${score}%`
                                                    : '—'}
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={cn(
                                                    'h-full rounded-full transition-all',
                                                    scoreBarColor,
                                                )}
                                                style={{
                                                    width: `${Math.min(100, Math.max(0, score ?? 0))}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {primaryApp.ai_match_summary && (
                                        <p className="rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-foreground/90">
                                            {primaryApp.ai_match_summary}
                                        </p>
                                    )}

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div>
                                            <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                                                Kriteria Terpenuhi
                                            </p>
                                            {(primaryApp
                                                .matched_requirements_json
                                                ?.length ?? 0) === 0 ? (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Belum ada data.
                                                </p>
                                            ) : (
                                                <ul className="mt-1.5 space-y-1.5">
                                                    {primaryApp.matched_requirements_json.map(
                                                        (item, i) => (
                                                            <li
                                                                key={i}
                                                                className="flex items-start gap-1.5 text-xs"
                                                            >
                                                                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                                                                <span>
                                                                    <strong>
                                                                        {
                                                                            item.requirement
                                                                        }
                                                                    </strong>
                                                                    {item.evidence && (
                                                                        <span className="block text-[11px] text-muted-foreground">
                                                                            {
                                                                                item.evidence
                                                                            }
                                                                        </span>
                                                                    )}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-[11px] font-bold tracking-wider text-rose-700 uppercase dark:text-rose-400">
                                                Kriteria Belum Terpenuhi
                                            </p>
                                            {(primaryApp
                                                .missing_requirements_json
                                                ?.length ?? 0) === 0 ? (
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Tidak ada gap utama.
                                                </p>
                                            ) : (
                                                <ul className="mt-1.5 space-y-1">
                                                    {primaryApp.missing_requirements_json.map(
                                                        (req, i) => (
                                                            <li
                                                                key={i}
                                                                className="flex items-start gap-1.5 text-xs text-rose-700 dark:text-rose-300"
                                                            >
                                                                <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                                                                <span>
                                                                    {req}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Human-in-the-Loop Verification Form */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">
                                    Verifikasi Data Kandidat &amp; Catatan HR
                                </CardTitle>
                                <CardDescription>
                                    {canMutate
                                        ? 'Koreksi hasil ekstraksi AI jika diperlukan sebelum menyimpan.'
                                        : 'Mode baca saja (Read-Only) untuk role Management.'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleSave}
                                    className="space-y-4"
                                >
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-1.5 sm:col-span-2">
                                            <Label>Nama Lengkap</Label>
                                            <Input
                                                value={form.data.full_name}
                                                disabled={!canMutate}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'full_name',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <InputError
                                                message={form.errors.full_name}
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label>Email</Label>
                                            <Input
                                                type="email"
                                                value={form.data.email}
                                                disabled={!canMutate}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={form.errors.email}
                                            />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <Label>No. Telepon / WA</Label>
                                            <Input
                                                value={form.data.phone}
                                                disabled={!canMutate}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'phone',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={form.errors.phone}
                                            />
                                        </div>
                                        <div className="grid gap-1.5 sm:col-span-2">
                                            <Label>
                                                Keahlian / Skills (pisahkan
                                                dengan koma)
                                            </Label>
                                            <Input
                                                value={skillsText}
                                                disabled={!canMutate}
                                                onChange={(e) =>
                                                    setSkillsText(
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-1.5 sm:col-span-2">
                                            <Label>Catatan Evaluasi HR</Label>
                                            <textarea
                                                rows={3}
                                                value={form.data.hr_notes}
                                                disabled={!canMutate}
                                                onChange={(e) =>
                                                    form.setData(
                                                        'hr_notes',
                                                        e.target.value,
                                                    )
                                                }
                                                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
                                                placeholder="Catat hasil wawancara, ekspektasi gaji, atau ketersediaan bergabung..."
                                            />
                                        </div>
                                    </div>

                                    {canMutate && (
                                        <div className="flex justify-end">
                                            <Button
                                                type="submit"
                                                disabled={form.processing}
                                            >
                                                {form.processing ? (
                                                    <Spinner />
                                                ) : (
                                                    <Save className="size-4" />
                                                )}
                                                Simpan Verifikasi
                                            </Button>
                                        </div>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog open={archiveOpen} onOpenChange={setArchiveOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Arsipkan Kandidat?</DialogTitle>
                        <DialogDescription>
                            Kandidat <strong>{candidate.full_name}</strong> akan
                            diarsipkan (soft-delete) sementara riwayat audit log
                            tetap tersimpan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setArchiveOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleArchive}
                        >
                            Ya, Arsipkan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

CandidateShow.layout = {
    breadcrumbs: [
        {
            title: 'Lowongan Kerja',
            href: jobsIndex(),
        },
        {
            title: 'Profil & Split-View CV',
            href: '#',
        },
    ],
};
