import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    PointerSensor,
    TouchSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { Link } from '@inertiajs/react';
import { Eye, GripVertical, Scale, UserCheck } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
    kanbanCollisionDetection,
    kanbanDropAnimation,
    PIPELINE_STAGES,
} from '@/components/hr/pipeline/stages';
import {
    AiMatchScoreBadge,
    ExtractionStatusBadge,
} from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { show as candidatesShow } from '@/routes/candidates';
import type { Application, ApplicationStage } from '@/types';

function KanbanCardContent({
    app,
    canMutate,
    isOverlay = false,
    isCompared = false,
    onPreview,
    onToggleCompare,
    onStageChange,
    onConvert,
}: {
    app: Application;
    canMutate: boolean;
    isOverlay?: boolean;
    isCompared?: boolean;
    onPreview?: (app: Application) => void;
    onToggleCompare?: (appId: string) => void;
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

                <div
                    className="flex items-center gap-0.5"
                    onPointerDown={(e) => e.stopPropagation()}
                >
                    {!isOverlay && onPreview && (
                        <button
                            type="button"
                            onClick={() => onPreview(app)}
                            className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-[#F97316]"
                            title="Intip ringkasan kandidat"
                            aria-label="Intip ringkasan kandidat"
                        >
                            <Eye className="size-3.5" />
                        </button>
                    )}
                    {!isOverlay && onToggleCompare && (
                        <button
                            type="button"
                            onClick={() => onToggleCompare(app.id)}
                            className={cn(
                                'rounded p-1 transition-colors',
                                isCompared
                                    ? 'bg-[#F97316]/15 text-[#EA580C] dark:text-[#FB923C]'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                            )}
                            title={
                                isCompared
                                    ? 'Hapus dari perbandingan'
                                    : 'Pilih untuk dibandingkan'
                            }
                            aria-label="Pilih untuk dibandingkan"
                        >
                            <Scale className="size-3.5" />
                        </button>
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
                            {PIPELINE_STAGES.map((st) => (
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
    isCompared,
    onPreview,
    onToggleCompare,
    onStageChange,
    onConvert,
}: {
    app: Application;
    canMutate: boolean;
    isCompared: boolean;
    onPreview: (app: Application) => void;
    onToggleCompare: (appId: string) => void;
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
                isCompared && 'border-[#F97316] ring-1 ring-[#F97316]/40',
                isDragging &&
                    'border-dashed border-[#F97316]/60 bg-[#F97316]/5 opacity-35 shadow-none',
            )}
        >
            <KanbanCardContent
                app={app}
                canMutate={canMutate}
                isCompared={isCompared}
                onPreview={onPreview}
                onToggleCompare={onToggleCompare}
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
    compareIds,
    onPreview,
    onToggleCompare,
    onStageChange,
    onConvert,
}: {
    stage: ApplicationStage;
    label: string;
    accent: string;
    items: Application[];
    canMutate: boolean;
    isDraggingAny: boolean;
    compareIds: string[];
    onPreview: (app: Application) => void;
    onToggleCompare: (appId: string) => void;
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
                            isCompared={compareIds.includes(app.id)}
                            onPreview={onPreview}
                            onToggleCompare={onToggleCompare}
                            onStageChange={onStageChange}
                            onConvert={onConvert}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export function KanbanBoard({
    items,
    allItems,
    canMutate,
    compareIds,
    onPreview,
    onToggleCompare,
    onStageChange,
    onConvert,
}: {
    items: Application[];
    allItems: Application[];
    canMutate: boolean;
    compareIds: string[];
    onPreview: (app: Application) => void;
    onToggleCompare: (appId: string) => void;
    onStageChange: (appId: string, nextStage: ApplicationStage) => void;
    onConvert: (app: Application) => void;
}) {
    const [activeDragId, setActiveDragId] = useState<string | null>(null);
    const boardRef = useRef<HTMLDivElement | null>(null);
    const panState = useRef<{
        active: boolean;
        startX: number;
        scrollLeft: number;
    }>({ active: false, startX: 0, scrollLeft: 0 });
    const [isPanning, setIsPanning] = useState(false);

    const activeDragApp = useMemo(
        () =>
            activeDragId
                ? (allItems.find((a) => a.id === activeDragId) ?? null)
                : null,
        [activeDragId, allItems],
    );

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 6 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 180, tolerance: 6 },
        }),
        useSensor(KeyboardSensor),
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveDragId(String(event.active.id));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveDragId(null);
        const { active, over } = event;
        if (!over) return;
        onStageChange(String(active.id), String(over.id) as ApplicationStage);
    };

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

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={kanbanCollisionDetection}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveDragId(null)}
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
                {PIPELINE_STAGES.map((st) => (
                    <KanbanColumn
                        key={st.key}
                        stage={st.key}
                        label={st.label}
                        accent={st.accent}
                        items={items.filter((a) => a.stage === st.key)}
                        canMutate={canMutate}
                        isDraggingAny={activeDragId !== null}
                        compareIds={compareIds}
                        onPreview={onPreview}
                        onToggleCompare={onToggleCompare}
                        onStageChange={onStageChange}
                        onConvert={onConvert}
                    />
                ))}
            </div>

            <DragOverlay dropAnimation={kanbanDropAnimation}>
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
    );
}
