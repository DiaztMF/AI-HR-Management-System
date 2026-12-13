import {
    closestCorners,
    defaultDropAnimationSideEffects,
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    pointerWithin,
    TouchSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type {
    CollisionDetection,
    DragEndEvent,
    DragStartEvent,
    DropAnimation,
} from '@dnd-kit/core';
import {
    Head,
    Link,
    router,
    useForm,
    usePage,
    usePoll,
} from '@inertiajs/react';
import {
    ArrowLeft,
    FileUp,
    GripVertical,
    Kanban,
    Loader2,
    Search,
    Table2,
    Trash2,
    UploadCloud,
    UserCheck,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/hr/empty-state';
import {
    AiMatchScoreBadge,
    ApplicationStageBadge,
    ExtractionStatusBadge,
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
import { cn } from '@/lib/utils';
import { convertEmployee } from '@/routes/applications';
import { update as updateApplicationStage } from '@/routes/applications/stage';
import { show as candidatesShow } from '@/routes/candidates';
import { cvUpload, index as jobsIndex, show as jobsShow } from '@/routes/jobs';
import { index as jobApplicationsIndex } from '@/routes/jobs/applications';
import type {
    Application,
    ApplicationStage,
    EmploymentStatus,
    JobVacancy,
} from '@/types';

type Filters = {
    sort?: string;
    direction?: string;
    stage?: string;
};

type Props = {
    job: JobVacancy;
    applications: Application[];
    filters: Filters;
    suggested_employee_code: string;
};

const STAGES: Array<{
    key: ApplicationStage;
    label: string;
    accent: string;
}> = [
    { key: 'applied', label: 'Melamar', accent: 'bg-slate-400' },
    { key: 'screening', label: 'Screening', accent: 'bg-sky-500' },
    { key: 'interview', label: 'Wawancara', accent: 'bg-amber-500' },
    { key: 'offering', label: 'Penawaran', accent: 'bg-violet-500' },
    { key: 'hired', label: 'Diterima', accent: 'bg-emerald-500' },
    { key: 'rejected', label: 'Ditolak', accent: 'bg-rose-500' },
];

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.4',
            },
        },
    }),
};

const kanbanCollisionDetection: CollisionDetection = (args) => {
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) {
        return pointerCollisions;
    }
    return closestCorners(args);
};

function KanbanCardContent({
    app,
    canMutate,
    isOverlay = false,
    onStageChange,
    onConvert,
}: {
    app: Application;
    canMutate: boolean;
    isOverlay?: boolean;
    onStageChange?: (appId: string, stage: ApplicationStage) => void;
    onConvert?: (app: Application) => void;
}) {
    const candidate = app.candidate;
    const skills = candidate?.skills_array ?? [];

    return (
        <>
            <div className="flex items-start justify-between gap-2">
                {isOverlay ? (
                    <span className="line-clamp-1 min-w-0 flex-1 text-sm font-bold text-foreground">
                        {candidate?.full_name ?? 'Kandidat Tanpa Nama'}
                    </span>
                ) : (
                    <Link
                        href={candidatesShow(app.candidate_id)}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="min-w-0 flex-1 text-sm font-bold text-foreground transition-colors hover:text-[#F97316]"
                    >
                        <span className="line-clamp-1">
                            {candidate?.full_name ?? 'Kandidat Tanpa Nama'}
                        </span>
                    </Link>
                )}

                {canMutate && (
                    <span
                        className={cn(
                            'rounded p-0.5 text-muted-foreground/70 transition-colors',
                            !isOverlay &&
                                'group-hover/card:bg-muted group-hover/card:text-foreground',
                        )}
                        aria-hidden="true"
                    >
                        <GripVertical className="size-4" />
                    </span>
                )}
            </div>

            {candidate?.email && (
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {candidate.email}
                </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <AiMatchScoreBadge
                    score={app.ai_match_score}
                    showLabel={false}
                />
                {candidate && candidate.extraction_status !== 'ready' && (
                    <ExtractionStatusBadge
                        status={candidate.extraction_status}
                    />
                )}
            </div>

            {skills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                    {skills.slice(0, 3).map((skill) => (
                        <span
                            key={skill}
                            className="rounded-sm bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground"
                        >
                            {skill}
                        </span>
                    ))}
                    {skills.length > 3 && (
                        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            +{skills.length - 3}
                        </span>
                    )}
                </div>
            )}

            {canMutate && !isOverlay && onStageChange && onConvert && (
                <div
                    className="mt-3 flex flex-col gap-2 border-t border-border/70 pt-2.5"
                    onPointerDown={(e) => e.stopPropagation()}
                >
                    <Select
                        value={app.stage}
                        onValueChange={(val) =>
                            onStageChange(app.id, val as ApplicationStage)
                        }
                    >
                        <SelectTrigger className="h-7 cursor-pointer text-[11px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {STAGES.map((st) => (
                                <SelectItem key={st.key} value={st.key}>
                                    {st.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {app.stage === 'hired' && !app.has_employee && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => onConvert(app)}
                            className="h-7 w-full gap-1 bg-emerald-600 text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                            <UserCheck className="size-3.5" />
                            Konversi → Karyawan
                        </Button>
                    )}

                    {app.has_employee && (
                        <span className="inline-flex items-center justify-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <UserCheck className="size-3" />
                            Sudah Jadi Karyawan
                        </span>
                    )}
                </div>
            )}
        </>
    );
}

function KanbanCard({
    app,
    canMutate,
    onStageChange,
    onConvert,
}: {
    app: Application;
    canMutate: boolean;
    onStageChange: (appId: string, stage: ApplicationStage) => void;
    onConvert: (app: Application) => void;
}) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: app.id,
        disabled: !canMutate,
    });

    return (
        <div
            ref={setNodeRef}
            data-kanban-card="true"
            {...(canMutate ? listeners : {})}
            {...(canMutate ? attributes : {})}
            className={cn(
                'group/card rounded-lg border border-border bg-card p-3.5 shadow-xs transition-all duration-150',
                canMutate &&
                    'cursor-grab touch-none select-none hover:border-[#F97316]/50 hover:shadow-md active:cursor-grabbing',
                isDragging &&
                    'border-dashed border-[#F97316]/60 bg-[#F97316]/5 opacity-35 shadow-none',
            )}
        >
            <KanbanCardContent
                app={app}
                canMutate={canMutate}
                onStageChange={onStageChange}
                onConvert={onConvert}
            />
        </div>
    );
}

function KanbanColumn({
    stage,
    label,
    accent,
    items,
    canMutate,
    isDraggingAny,
    onStageChange,
    onConvert,
}: {
    stage: ApplicationStage;
    label: string;
    accent: string;
    items: Application[];
    canMutate: boolean;
    isDraggingAny: boolean;
    onStageChange: (appId: string, next: ApplicationStage) => void;
    onConvert: (app: Application) => void;
}) {
    const { isOver, setNodeRef } = useDroppable({
        id: stage,
        disabled: !canMutate,
    });

    return (
        <div
            ref={setNodeRef}
            data-kanban-column={stage}
            className={cn(
                'flex min-h-[460px] w-[280px] shrink-0 flex-col rounded-xl border border-border bg-muted/40 transition-all duration-150 select-none',
                isOver &&
                    'border-[#F97316] bg-orange-50/50 ring-1 ring-[#F97316]/40 dark:bg-orange-950/25',
            )}
        >
            <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                    <span className={cn('size-2 rounded-full', accent)} />
                    <h3 className="text-xs font-bold tracking-wide text-foreground uppercase">
                        {label}
                    </h3>
                </div>
                <span
                    className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors',
                        isOver
                            ? 'bg-[#F97316] text-white'
                            : 'bg-card text-muted-foreground',
                    )}
                >
                    {items.length}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 p-2.5">
                {isOver && (
                    <div className="rounded-md border border-dashed border-[#F97316]/70 bg-[#F97316]/10 px-2.5 py-1.5 text-center text-[11px] font-semibold text-[#EA580C] dark:text-[#FB923C]">
                        Lepaskan untuk pindah ke {label}
                    </div>
                )}

                {items.length === 0 ? (
                    <div
                        className={cn(
                            'flex flex-1 items-center justify-center rounded-lg border border-dashed p-4 text-center text-[11px] transition-colors',
                            isOver
                                ? 'border-[#F97316]/70 bg-[#F97316]/5 font-medium text-[#EA580C] dark:text-[#FB923C]'
                                : isDraggingAny
                                  ? 'border-border text-muted-foreground'
                                  : 'border-border/70 text-muted-foreground',
                        )}
                    >
                        {isOver
                            ? `Lepaskan kartu di ${label}`
                            : isDraggingAny
                              ? `Tarik kartu ke ${label}`
                              : 'Belum ada pelamar di tahap ini'}
                    </div>
                ) : (
                    items.map((app) => (
                        <KanbanCard
                            key={app.id}
                            app={app}
                            canMutate={canMutate}
                            onStageChange={onStageChange}
                            onConvert={onConvert}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default function JobApplications({
    job,
    applications: initialApplications,
    filters,
    suggested_employee_code,
}: Props) {
    const { auth } = usePage().props;
    const canMutate =
        auth.user?.role === 'admin' || auth.user?.role === 'hr_staff';

    const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
    const [items, setItems] = useState<Application[]>(initialApplications);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeDragId, setActiveDragId] = useState<string | null>(null);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [convertingApp, setConvertingApp] = useState<Application | null>(
        null,
    );
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const boardRef = useRef<HTMLDivElement | null>(null);
    const panState = useRef<{
        active: boolean;
        startX: number;
        scrollLeft: number;
    }>({ active: false, startX: 0, scrollLeft: 0 });
    const [isPanning, setIsPanning] = useState(false);

    useEffect(() => {
        setItems(initialApplications);
    }, [initialApplications]);

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return items;
        return items.filter((app) => {
            const name = app.candidate?.full_name?.toLowerCase() ?? '';
            const email = app.candidate?.email?.toLowerCase() ?? '';
            const skills = (app.candidate?.skills_array ?? [])
                .join(' ')
                .toLowerCase();
            return name.includes(q) || email.includes(q) || skills.includes(q);
        });
    }, [items, searchQuery]);

    const activeDragApp = useMemo(
        () =>
            activeDragId
                ? (items.find((a) => a.id === activeDragId) ?? null)
                : null,
        [activeDragId, items],
    );

    const handleBoardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0 || !boardRef.current) return;
        const target = e.target as HTMLElement;
        if (
            target.closest(
                '[data-kanban-card="true"], button, a, input, select, [role="combobox"]',
            )
        ) {
            return;
        }
        panState.current = {
            active: true,
            startX: e.clientX,
            scrollLeft: boardRef.current.scrollLeft,
        };
        setIsPanning(true);
    };

    const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!panState.current.active || !boardRef.current) return;
        const dx = e.clientX - panState.current.startX;
        boardRef.current.scrollLeft = panState.current.scrollLeft - dx;
    };

    const stopBoardPan = () => {
        if (!panState.current.active) return;
        panState.current.active = false;
        setIsPanning(false);
    };

    const hasPendingExtraction = useMemo(
        () =>
            items.some(
                (a) =>
                    a.candidate?.extraction_status === 'pending' ||
                    a.candidate?.extraction_status === 'processing',
            ),
        [items],
    );

    const { start, stop } = usePoll(
        3000,
        { only: ['applications'] },
        { autoStart: false },
    );

    useEffect(() => {
        if (hasPendingExtraction) {
            start();
        } else {
            stop();
        }
    }, [hasPendingExtraction, start, stop]);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 6 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 180, tolerance: 6 },
        }),
        useSensor(KeyboardSensor),
    );

    const handleStageChange = (appId: string, nextStage: ApplicationStage) => {
        if (!canMutate) return;
        const target = items.find((a) => a.id === appId);
        if (!target || target.stage === nextStage) return;

        setItems((prev) =>
            prev.map((a) => (a.id === appId ? { ...a, stage: nextStage } : a)),
        );

        router.patch(
            updateApplicationStage(appId).url,
            { stage: nextStage },
            {
                preserveScroll: true,
                onError: () => setItems(initialApplications),
            },
        );
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveDragId(String(event.active.id));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveDragId(null);
        const { active, over } = event;
        if (!over) return;
        const appId = String(active.id);
        const nextStage = String(over.id) as ApplicationStage;
        handleStageChange(appId, nextStage);
    };

    const handleDragCancel = () => {
        setActiveDragId(null);
    };

    // Batch CV Upload Form
    const uploadForm = useForm<{ files: File[] }>({
        files: [],
    });

    const addFiles = (incoming: FileList | null) => {
        if (!incoming) return;
        const next = [...uploadForm.data.files];
        for (const file of Array.from(incoming)) {
            if (file.type !== 'application/pdf') {
                toast.error(`${file.name} bukan file PDF.`);
                continue;
            }
            if (file.size > MAX_FILE_SIZE) {
                toast.error(`${file.name} melebihi batas 5 MB.`);
                continue;
            }
            if (next.length >= MAX_FILES) {
                toast.error(`Maksimal ${MAX_FILES} file PDF per unggahan.`);
                break;
            }
            next.push(file);
        }
        uploadForm.setData('files', next);
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadForm.data.files.length === 0) {
            toast.error('Pilih minimal 1 file CV PDF.');
            return;
        }
        uploadForm.post(cvUpload(job.id).url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setUploadOpen(false);
                uploadForm.reset();
            },
        });
    };

    // Convert to Employee Form
    const convertForm = useForm({
        employee_code: suggested_employee_code,
        department: job.department,
        position: job.title,
        employment_status: 'probation' as EmploymentStatus,
        join_date: new Date().toISOString().slice(0, 10),
    });

    const openConvertModal = (app: Application) => {
        setConvertingApp(app);
        convertForm.setData({
            employee_code: suggested_employee_code,
            department: job.department,
            position: job.title,
            employment_status: 'probation',
            join_date: new Date().toISOString().slice(0, 10),
        });
        convertForm.clearErrors();
    };

    const handleConvertSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!convertingApp) return;
        convertForm.post(convertEmployee(convertingApp.id).url, {
            preserveScroll: true,
            onSuccess: () => setConvertingApp(null),
        });
    };

    const updateSort = (sortKey: string) => {
        const [sort, direction] = sortKey.split(':');
        router.get(
            jobApplicationsIndex(job.id).url,
            { ...filters, sort, direction },
            { preserveState: true, replace: true },
        );
    };

    const sortKey =
        typeof filters?.sort === 'string' && filters.sort
            ? filters.sort
            : 'created_at';
    const sortDir =
        typeof filters?.direction === 'string' && filters.direction
            ? filters.direction
            : 'desc';
    const currentSortValue = `${sortKey}:${sortDir}`;

    return (
        <>
            <Head title={`Pipeline — ${job.title}`} />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <Link
                                href={jobsIndex()}
                                className="inline-flex items-center gap-1 hover:text-foreground"
                            >
                                <ArrowLeft className="size-3.5" />
                                Lowongan
                            </Link>
                            <span>/</span>
                            <Link
                                href={jobsShow(job.id)}
                                className="hover:text-foreground"
                            >
                                Detail Posisi
                            </Link>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                {job.title}
                            </h1>
                            {hasPendingExtraction && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                    <Loader2 className="size-3 animate-spin" />
                                    AI sedang memproses CV...
                                </span>
                            )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {job.department} · {job.location} ·{' '}
                            <span className="font-semibold text-foreground tabular-nums">
                                {items.length} Pelamar
                            </span>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari kandidat / skill..."
                                className="h-9 w-48 pr-7 pl-8 text-xs"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    aria-label="Hapus pencarian"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>

                        <Select
                            value={currentSortValue}
                            onValueChange={updateSort}
                        >
                            <SelectTrigger className="h-9 w-48 text-xs">
                                <SelectValue placeholder="Urutkan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ai_match_score:desc">
                                    Skor AI Tertinggi
                                </SelectItem>
                                <SelectItem value="created_at:desc">
                                    Terbaru Masuk
                                </SelectItem>
                                <SelectItem value="created_at:asc">
                                    Terlama Masuk
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="inline-flex rounded-md border border-border bg-card p-0.5">
                            <Button
                                type="button"
                                size="sm"
                                variant={
                                    viewMode === 'kanban'
                                        ? 'secondary'
                                        : 'ghost'
                                }
                                onClick={() => setViewMode('kanban')}
                                className="h-8 gap-1.5 text-xs"
                            >
                                <Kanban className="size-3.5" />
                                Kanban
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant={
                                    viewMode === 'table' ? 'secondary' : 'ghost'
                                }
                                onClick={() => setViewMode('table')}
                                className="h-8 gap-1.5 text-xs"
                            >
                                <Table2 className="size-3.5" />
                                Tabel
                            </Button>
                        </div>

                        {canMutate && (
                            <Button
                                type="button"
                                onClick={() => {
                                    uploadForm.reset();
                                    setUploadOpen(true);
                                }}
                                className="bg-[#F97316] font-semibold text-[#0B172A] hover:bg-[#EA580C] hover:text-white"
                            >
                                <FileUp className="size-4" />
                                Upload CV (PDF)
                            </Button>
                        )}
                    </div>
                </div>

                {/* Content: Kanban 6 Columns OR Table */}
                {items.length === 0 ? (
                    <EmptyState
                        icon={Users}
                        title="Belum ada pelamar pada lowongan ini"
                        description="Unggah hingga 5 file CV PDF sekaligus untuk diekstrak dan dinilai otomatis oleh AI."
                        action={
                            canMutate && (
                                <Button
                                    type="button"
                                    onClick={() => setUploadOpen(true)}
                                >
                                    <FileUp className="size-4" />
                                    Upload CV Pertama
                                </Button>
                            )
                        }
                    />
                ) : viewMode === 'kanban' ? (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={kanbanCollisionDetection}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                        onDragCancel={handleDragCancel}
                    >
                        <div
                            ref={boardRef}
                            onPointerDown={handleBoardPointerDown}
                            onPointerMove={handleBoardPointerMove}
                            onPointerUp={stopBoardPan}
                            onPointerLeave={stopBoardPan}
                            className={cn(
                                'flex gap-4 overflow-x-auto pb-4',
                                isPanning ? 'cursor-grabbing' : 'cursor-grab',
                            )}
                        >
                            {STAGES.map((st) => (
                                <KanbanColumn
                                    key={st.key}
                                    stage={st.key}
                                    label={st.label}
                                    accent={st.accent}
                                    items={filteredItems.filter(
                                        (a) => a.stage === st.key,
                                    )}
                                    canMutate={canMutate}
                                    isDraggingAny={activeDragId !== null}
                                    onStageChange={handleStageChange}
                                    onConvert={openConvertModal}
                                />
                            ))}
                        </div>

                        <DragOverlay dropAnimation={dropAnimation}>
                            {activeDragApp ? (
                                <div className="w-[260px] rotate-[1.5deg] cursor-grabbing rounded-lg border border-[#F97316] bg-card p-3.5 shadow-2xl ring-2 ring-[#F97316]/60 select-none">
                                    <KanbanCardContent
                                        app={activeDragApp}
                                        canMutate={canMutate}
                                        isOverlay
                                    />
                                </div>
                            ) : null}
                        </DragOverlay>
                    </DndContext>
                ) : (
                    <Card>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Kandidat
                                            </th>
                                            <th className="px-4 py-3">
                                                Skor AI
                                            </th>
                                            <th className="px-4 py-3">
                                                Ekstraksi
                                            </th>
                                            <th className="px-4 py-3">Tahap</th>
                                            <th className="px-4 py-3 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredItems.map((app) => (
                                            <tr
                                                key={app.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3">
                                                    <Link
                                                        href={candidatesShow(
                                                            app.candidate_id,
                                                        )}
                                                        className="font-semibold text-foreground hover:text-primary"
                                                    >
                                                        {app.candidate
                                                            ?.full_name ??
                                                            'Kandidat'}
                                                    </Link>
                                                    <p className="text-xs text-muted-foreground">
                                                        {app.candidate?.email ??
                                                            '—'}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <AiMatchScoreBadge
                                                        score={
                                                            app.ai_match_score
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    {app.candidate && (
                                                        <ExtractionStatusBadge
                                                            status={
                                                                app.candidate
                                                                    .extraction_status
                                                            }
                                                        />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {canMutate ? (
                                                        <Select
                                                            value={app.stage}
                                                            onValueChange={(
                                                                val,
                                                            ) =>
                                                                handleStageChange(
                                                                    app.id,
                                                                    val as ApplicationStage,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger className="h-8 w-36 text-xs">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {STAGES.map(
                                                                    (st) => (
                                                                        <SelectItem
                                                                            key={
                                                                                st.key
                                                                            }
                                                                            value={
                                                                                st.key
                                                                            }
                                                                        >
                                                                            {
                                                                                st.label
                                                                            }
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    ) : (
                                                        <ApplicationStageBadge
                                                            stage={app.stage}
                                                        />
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            asChild
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 text-xs"
                                                        >
                                                            <Link
                                                                href={candidatesShow(
                                                                    app.candidate_id,
                                                                )}
                                                            >
                                                                Split-View CV
                                                            </Link>
                                                        </Button>
                                                        {canMutate &&
                                                            app.stage ===
                                                                'hired' &&
                                                            !app.has_employee && (
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openConvertModal(
                                                                            app,
                                                                        )
                                                                    }
                                                                    className="h-8 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                                                                >
                                                                    Konversi
                                                                </Button>
                                                            )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Modal Batch Upload CV PDF */}
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            Upload Batch CV Kandidat (PDF)
                        </DialogTitle>
                        <DialogDescription>
                            Maksimal 5 file PDF sekaligus (masing-masing ≤ 5
                            MB). AI akan mengekstrak data dan menilai kecocokan
                            secara otomatis.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUploadSubmit} className="space-y-4">
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                addFiles(e.dataTransfer.files);
                            }}
                            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/40 px-6 py-8 text-center transition-colors hover:border-[#F97316] hover:bg-muted/70"
                        >
                            <UploadCloud className="mb-2 size-8 text-[#F97316]" />
                            <p className="text-sm font-semibold text-foreground">
                                Klik atau seret file CV PDF ke sini
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Format PDF · Maks. 5 file · 5 MB per file
                            </p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="application/pdf"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                    addFiles(e.target.files);
                                    e.target.value = '';
                                }}
                            />
                        </div>

                        {uploadForm.data.files.length > 0 && (
                            <ul className="space-y-2">
                                {uploadForm.data.files.map((file, index) => (
                                    <li
                                        key={`${file.name}-${index}`}
                                        className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-foreground">
                                                {file.name}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground tabular-nums">
                                                {(
                                                    file.size /
                                                    (1024 * 1024)
                                                ).toFixed(2)}{' '}
                                                MB
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 text-rose-600"
                                            onClick={() =>
                                                uploadForm.setData(
                                                    'files',
                                                    uploadForm.data.files.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <InputError message={uploadForm.errors.files} />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setUploadOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    uploadForm.processing ||
                                    uploadForm.data.files.length === 0
                                }
                            >
                                {uploadForm.processing && <Spinner />}
                                Unggah &amp; Proses AI (
                                {uploadForm.data.files.length})
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konversi Hired -> Karyawan */}
            <Dialog
                open={convertingApp !== null}
                onOpenChange={(open) => !open && setConvertingApp(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Konversi Pelamar Menjadi Karyawan
                        </DialogTitle>
                        <DialogDescription>
                            Kandidat{' '}
                            <strong>
                                {convertingApp?.candidate?.full_name}
                            </strong>{' '}
                            akan didaftarkan ke Direktori Karyawan aktif.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleConvertSubmit} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label>NIP / Kode Karyawan</Label>
                            <Input
                                value={convertForm.data.employee_code}
                                onChange={(e) =>
                                    convertForm.setData(
                                        'employee_code',
                                        e.target.value,
                                    )
                                }
                                className="font-mono tabular-nums"
                                required
                            />
                            <InputError
                                message={convertForm.errors.employee_code}
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label>Departemen</Label>
                                <Input
                                    value={convertForm.data.department}
                                    onChange={(e) =>
                                        convertForm.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Jabatan</Label>
                                <Input
                                    value={convertForm.data.position}
                                    onChange={(e) =>
                                        convertForm.setData(
                                            'position',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label>Status Kepegawaian</Label>
                                <Select
                                    value={convertForm.data.employment_status}
                                    onValueChange={(v) =>
                                        convertForm.setData(
                                            'employment_status',
                                            v as EmploymentStatus,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="probation">
                                            Probation
                                        </SelectItem>
                                        <SelectItem value="permanent">
                                            Tetap
                                        </SelectItem>
                                        <SelectItem value="contract">
                                            Kontrak
                                        </SelectItem>
                                        <SelectItem value="intern">
                                            Magang
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-1.5">
                                <Label>Tanggal Bergabung</Label>
                                <Input
                                    type="date"
                                    value={convertForm.data.join_date}
                                    onChange={(e) =>
                                        convertForm.setData(
                                            'join_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setConvertingApp(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={convertForm.processing}
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                                {convertForm.processing && <Spinner />}
                                Konfirmasi &amp; Buat Karyawan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

JobApplications.layout = {
    breadcrumbs: [
        {
            title: 'Lowongan Kerja',
            href: jobsIndex(),
        },
        {
            title: 'Pipeline Pelamar',
            href: '#',
        },
    ],
};
