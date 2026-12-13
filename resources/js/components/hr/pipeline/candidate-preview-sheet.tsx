import { Link } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { PIPELINE_STAGES } from '@/components/hr/pipeline/stages';
import {
    AiMatchScoreBadge,
    ApplicationStageBadge,
} from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { show as candidatesShow } from '@/routes/candidates';
import type { Application, ApplicationStage } from '@/types';

export function CandidatePreviewSheet({
    app,
    canMutate,
    onClose,
    onStageChange,
}: {
    app: Application | null;
    canMutate: boolean;
    onClose: () => void;
    onStageChange: (appId: string, nextStage: ApplicationStage) => void;
}) {
    return (
        <Sheet
            open={app !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg">
                {app && (
                    <>
                        <SheetHeader className="border-b border-border px-5 py-4">
                            <div className="flex flex-wrap items-center gap-2 pr-6">
                                <AiMatchScoreBadge score={app.ai_match_score} />
                                <ApplicationStageBadge stage={app.stage} />
                            </div>
                            <SheetTitle className="mt-1.5 text-lg font-bold">
                                {app.candidate?.full_name ??
                                    'Kandidat Tanpa Nama'}
                            </SheetTitle>
                            <SheetDescription className="text-xs">
                                {app.candidate?.email ?? '—'}
                                {app.candidate?.phone
                                    ? ` · ${app.candidate.phone}`
                                    : ''}
                            </SheetDescription>
                        </SheetHeader>

                        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm">
                            {canMutate && (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-muted-foreground uppercase">
                                        Tahap Seleksi
                                    </Label>
                                    <Select
                                        value={app.stage}
                                        onValueChange={(val) =>
                                            onStageChange(
                                                app.id,
                                                val as ApplicationStage,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-9 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {PIPELINE_STAGES.map((st) => (
                                                <SelectItem
                                                    key={st.key}
                                                    value={st.key}
                                                >
                                                    {st.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            {app.ai_match_summary && (
                                <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                                    <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                        Ringkasan Evaluasi AI
                                    </p>
                                    <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                                        {app.ai_match_summary}
                                    </p>
                                </div>
                            )}

                            {app.matched_requirements_json.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                                        Persyaratan Terpenuhi (
                                        {app.matched_requirements_json.length})
                                    </p>
                                    <ul className="space-y-1.5">
                                        {app.matched_requirements_json.map(
                                            (m, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2 rounded-md border border-emerald-200/70 bg-emerald-50/50 p-2 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/30"
                                                >
                                                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                                    <div>
                                                        <p className="font-semibold text-foreground">
                                                            {m.requirement}
                                                        </p>
                                                        {m.evidence && (
                                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                                                {m.evidence}
                                                            </p>
                                                        )}
                                                    </div>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            )}

                            {app.missing_requirements_json.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[11px] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-400">
                                        Celah Persyaratan (
                                        {app.missing_requirements_json.length})
                                    </p>
                                    <ul className="space-y-1">
                                        {app.missing_requirements_json.map(
                                            (miss, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-2 rounded-md border border-amber-200/70 bg-amber-50/50 px-2.5 py-1.5 text-xs text-foreground dark:border-amber-900/60 dark:bg-amber-950/30"
                                                >
                                                    <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                                                    <span>{miss}</span>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            )}

                            {(app.candidate?.skills_array?.length ?? 0) > 0 && (
                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                        Keahlian Terdeteksi
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {app.candidate?.skills_array.map(
                                            (sk) => (
                                                <span
                                                    key={sk}
                                                    className="rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                                                >
                                                    {sk}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                </div>
                            )}

                            {app.hr_notes && (
                                <div className="rounded-lg border border-border p-3">
                                    <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                                        Catatan HR
                                    </p>
                                    <p className="mt-1 text-xs whitespace-pre-line text-foreground">
                                        {app.hr_notes}
                                    </p>
                                </div>
                            )}
                        </div>

                        <SheetFooter className="border-t border-border bg-muted/30 px-5 py-3">
                            <Button
                                asChild
                                className="w-full gap-1.5 bg-[#0B172A] text-white hover:bg-[#1E293B] dark:bg-[#F97316] dark:text-[#0B172A] dark:hover:bg-[#FB923C]"
                            >
                                <Link href={candidatesShow(app.candidate_id)}>
                                    Buka Split-View CV Lengkap
                                    <ExternalLink className="size-3.5" />
                                </Link>
                            </Button>
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
