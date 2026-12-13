import { Head, router, usePage } from '@inertiajs/react';
import { Code2, FileClock, RotateCcw, Search } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/hr/empty-state';
import { PaginationBar } from '@/components/hr/pagination-bar';
import { AuditSourceBadge } from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import type { AuditLog, PaginatedResponse } from '@/types';

type Filters = {
    source?: string;
    entity_type?: string;
    action?: string;
};

type Props = {
    logs: PaginatedResponse<AuditLog>;
    filters: Filters;
};

function formatDateTime(iso: string): string {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

export default function AuditLogsIndex({ logs, filters }: Props) {
    const { auth } = usePage().props;
    const isAdmin = auth.user?.role === 'admin';

    const [source, setSource] = useState(filters.source ?? 'all');
    const [entityType, setEntityType] = useState(filters.entity_type ?? '');
    const [action, setAction] = useState(filters.action ?? '');
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

    const applyFilters = (next?: Partial<Filters>) => {
        const params: Record<string, string> = {};
        const s = next?.source ?? source;
        const e = next?.entity_type ?? entityType;
        const a = next?.action ?? action;

        if (s && s !== 'all') params.source = s;
        if (e.trim()) params.entity_type = e.trim();
        if (a.trim()) params.action = a.trim();

        router.get(auditLogsIndex().url, params, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setSource('all');
        setEntityType('');
        setAction('');
        router.get(
            auditLogsIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Audit Log" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Tata Kelola &amp; Jejak Aktivitas
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                        Audit Log
                    </h1>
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
                            <div className="relative md:col-span-4">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={action}
                                    onChange={(e) => setAction(e.target.value)}
                                    placeholder="Cari nama aksi (mis. update_employee)..."
                                    className="pl-9"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <Input
                                    value={entityType}
                                    onChange={(e) =>
                                        setEntityType(e.target.value)
                                    }
                                    placeholder="Entitas (mis. Employee)"
                                />
                            </div>
                            <div className="md:col-span-3">
                                <Select
                                    value={source}
                                    onValueChange={(val) => {
                                        setSource(val);
                                        applyFilters({ source: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sumber" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Sumber
                                        </SelectItem>
                                        <SelectItem value="web">
                                            Web App
                                        </SelectItem>
                                        <SelectItem value="telegram">
                                            Telegram Bot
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

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        {logs.data.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    icon={FileClock}
                                    title="Belum ada catatan audit"
                                    description="Setiap aktivitas mutasi data melalui Web App atau Telegram Bot akan tercatat di sini."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">Waktu</th>
                                            <th className="px-4 py-3">Aktor</th>
                                            <th className="px-4 py-3">
                                                Sumber
                                            </th>
                                            <th className="px-4 py-3">Aksi</th>
                                            <th className="px-4 py-3">
                                                Entitas
                                            </th>
                                            {isAdmin && (
                                                <th className="px-4 py-3 text-right">
                                                    Detail Diff
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {logs.data.map((log) => (
                                            <tr
                                                key={log.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateTime(
                                                        log.created_at,
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-medium text-foreground">
                                                    {log.actor?.name ??
                                                        'Sistem'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <AuditSourceBadge
                                                        source={log.source}
                                                    />
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-foreground">
                                                    {log.action}
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <span className="font-semibold text-foreground">
                                                        {log.entity_type}
                                                    </span>
                                                    <span className="block max-w-[160px] truncate font-mono text-[11px] text-muted-foreground">
                                                        {log.entity_id}
                                                    </span>
                                                </td>
                                                {isAdmin && (
                                                    <td className="px-4 py-3 text-right">
                                                        {log.before_json ||
                                                        log.after_json ? (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setSelectedLog(
                                                                        log,
                                                                    )
                                                                }
                                                                className="h-7 gap-1 text-xs"
                                                            >
                                                                <Code2 className="size-3.5" />
                                                                Lihat Diff
                                                            </Button>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="px-4 pb-4">
                            <PaginationBar paginated={logs} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal JSON Diff Before / After (Admin only) */}
            <Dialog
                open={selectedLog !== null}
                onOpenChange={(open) => !open && setSelectedLog(null)}
            >
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-base">
                            Diff JSON — {selectedLog?.action}
                        </DialogTitle>
                        <DialogDescription>
                            Entitas: {selectedLog?.entity_type} (
                            {selectedLog?.entity_id}) · Oleh{' '}
                            {selectedLog?.actor?.name ?? 'Sistem'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-1.5">
                            <p className="text-xs font-bold tracking-wider text-rose-700 uppercase dark:text-rose-400">
                                Sebelum (Before)
                            </p>
                            <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-[11px] text-foreground">
                                {selectedLog?.before_json
                                    ? JSON.stringify(
                                          selectedLog.before_json,
                                          null,
                                          2,
                                      )
                                    : 'null (Data baru)'}
                            </pre>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                                Sesudah (After)
                            </p>
                            <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-[11px] text-foreground">
                                {selectedLog?.after_json
                                    ? JSON.stringify(
                                          selectedLog.after_json,
                                          null,
                                          2,
                                      )
                                    : 'null'}
                            </pre>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

AuditLogsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Audit Log',
            href: auditLogsIndex(),
        },
    ],
};
