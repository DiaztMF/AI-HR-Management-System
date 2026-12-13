import { Link } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Scale, X } from 'lucide-react';
import {
    AiMatchScoreBadge,
    ApplicationStageBadge,
} from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { show as candidatesShow } from '@/routes/candidates';
import type { Application } from '@/types';

export function CandidateCompareBar({
    count,
    onCompare,
    onReset,
}: {
    count: number;
    onCompare: () => void;
    onReset: () => void;
}) {
    if (count === 0) return null;

    return (
        <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#F97316]/40 bg-[#0B172A] px-4 py-2 text-xs text-white shadow-2xl">
            <Scale className="size-4 text-[#FB923C]" />
            <span className="font-semibold">{count} kandidat dipilih</span>
            <Button
                type="button"
                size="sm"
                disabled={count < 2}
                onClick={onCompare}
                className="h-7 rounded-full bg-[#F97316] px-3 text-xs font-semibold text-[#0B172A] hover:bg-[#EA580C] hover:text-white disabled:opacity-50"
            >
                Bandingkan Sekarang
            </Button>
            <button
                type="button"
                onClick={onReset}
                className="rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label="Reset pilihan perbandingan"
            >
                <X className="size-3.5" />
            </button>
        </div>
    );
}

export function CandidateCompareDialog({
    open,
    onOpenChange,
    apps,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    apps: Application[];
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-5xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Scale className="size-5 text-[#F97316]" />
                        Perbandingan Kandidat ({apps.length})
                    </DialogTitle>
                    <DialogDescription>
                        Bandingkan skor kecocokan AI, keahlian, pengalaman, dan
                        celah persyaratan secara berdampingan.
                    </DialogDescription>
                </DialogHeader>

                <div
                    className={cn(
                        'grid gap-4',
                        apps.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3',
                    )}
                >
                    {apps.map((app) => (
                        <div
                            key={app.id}
                            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
                        >
                            <div className="border-b border-border pb-3">
                                <div className="flex items-center justify-between gap-2">
                                    <AiMatchScoreBadge
                                        score={app.ai_match_score}
                                    />
                                    <ApplicationStageBadge stage={app.stage} />
                                </div>
                                <Link
                                    href={candidatesShow(app.candidate_id)}
                                    className="mt-2 block text-base font-bold text-foreground hover:text-[#F97316]"
                                >
                                    {app.candidate?.full_name ?? 'Kandidat'}
                                </Link>
                                <p className="text-xs text-muted-foreground">
                                    {app.candidate?.email ?? '—'}
                                </p>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                                    Keahlian
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                    {(app.candidate?.skills_array ?? []).map(
                                        (s) => (
                                            <span
                                                key={s}
                                                className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                                            >
                                                {s}
                                            </span>
                                        ),
                                    )}
                                </div>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                                    Terpenuhi (
                                    {app.matched_requirements_json.length})
                                </p>
                                <ul className="mt-1 space-y-1 text-xs text-foreground">
                                    {app.matched_requirements_json.length ===
                                    0 ? (
                                        <li className="text-muted-foreground">
                                            —
                                        </li>
                                    ) : (
                                        app.matched_requirements_json.map(
                                            (m, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-1.5"
                                                >
                                                    <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-emerald-600" />
                                                    <span>{m.requirement}</span>
                                                </li>
                                            ),
                                        )
                                    )}
                                </ul>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold tracking-wider text-amber-700 uppercase dark:text-amber-400">
                                    Celah (
                                    {app.missing_requirements_json.length})
                                </p>
                                <ul className="mt-1 space-y-1 text-xs text-foreground">
                                    {app.missing_requirements_json.length ===
                                    0 ? (
                                        <li className="text-muted-foreground">
                                            Tidak ada celah tercatat
                                        </li>
                                    ) : (
                                        app.missing_requirements_json.map(
                                            (m, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-start gap-1.5"
                                                >
                                                    <AlertCircle className="mt-0.5 size-3 shrink-0 text-amber-600" />
                                                    <span>{m}</span>
                                                </li>
                                            ),
                                        )
                                    )}
                                </ul>
                            </div>

                            {(app.candidate?.experience_json?.length ?? 0) >
                                0 && (
                                <div>
                                    <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                                        Pengalaman Terbaru
                                    </p>
                                    <p className="mt-1 text-xs font-semibold text-foreground">
                                        {
                                            app.candidate?.experience_json[0]
                                                ?.role
                                        }{' '}
                                        ·{' '}
                                        {
                                            app.candidate?.experience_json[0]
                                                ?.company
                                        }
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {
                                            app.candidate?.experience_json[0]
                                                ?.duration
                                        }
                                    </p>
                                </div>
                            )}

                            <div className="mt-auto pt-2">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="w-full text-xs"
                                >
                                    <Link
                                        href={candidatesShow(app.candidate_id)}
                                    >
                                        Buka Split-View CV →
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
