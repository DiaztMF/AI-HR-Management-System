import { Head, router } from '@inertiajs/react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/hr/empty-state';
import { PaginationBar } from '@/components/hr/pagination-bar';
import { SyncStatusBadge } from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDateTimeId, safeFilterValue } from '@/lib/formatters';
import { index as syncLogsIndex } from '@/routes/sync-logs';
import type { PaginatedResponse, SyncLog } from '@/types';

type Filters = {
    entity_type?: string;
    status?: string;
};

type Props = {
    logs: PaginatedResponse<SyncLog>;
    filters: Filters;
};

export default function SyncLogsIndex({ logs, filters }: Props) {
    const [entityType, setEntityType] = useState(
        safeFilterValue(filters?.entity_type, 'all'),
    );
    const [status, setStatus] = useState(
        safeFilterValue(filters?.status, 'all'),
    );

    const applyFilters = (next?: Partial<Filters>) => {
        const params: Record<string, string> = {};
        const e = next?.entity_type ?? entityType;
        const s = next?.status ?? status;

        if (e && e !== 'all') params.entity_type = e;
        if (s && s !== 'all') params.status = s;

        router.get(syncLogsIndex().url, params, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setEntityType('all');
        setStatus('all');
        router.get(
            syncLogsIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Sync Log" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Monitoring Antrean Google Sheets
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                        Sync Log
                    </h1>
                </div>

                {/* Filter Bar */}
                <Card>
                    <CardContent className="pt-5">
                        <div className="grid gap-3 sm:grid-cols-12">
                            <div className="sm:col-span-5">
                                <Select
                                    value={entityType}
                                    onValueChange={(val) => {
                                        setEntityType(val);
                                        applyFilters({ entity_type: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Jenis Entitas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Entitas
                                        </SelectItem>
                                        <SelectItem value="employee">
                                            Karyawan (employee)
                                        </SelectItem>
                                        <SelectItem value="job_vacancy">
                                            Lowongan (job_vacancy)
                                        </SelectItem>
                                        <SelectItem value="candidate">
                                            Kandidat (candidate)
                                        </SelectItem>
                                        <SelectItem value="application">
                                            Lamaran (application)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="sm:col-span-5">
                                <Select
                                    value={status}
                                    onValueChange={(val) => {
                                        setStatus(val);
                                        applyFilters({ status: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status Sync" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="success">
                                            Berhasil
                                        </SelectItem>
                                        <SelectItem value="pending">
                                            Menunggu
                                        </SelectItem>
                                        <SelectItem value="failed">
                                            Gagal
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex justify-end sm:col-span-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilters}
                                    className="w-full gap-1.5"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        {logs.data.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    icon={RefreshCw}
                                    title="Belum ada riwayat sinkronisasi"
                                    description="Status sinkronisasi ke Google Sheets akan muncul di sini setiap kali ada perubahan data."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Dibuat
                                            </th>
                                            <th className="px-4 py-3">
                                                Entitas
                                            </th>
                                            <th className="px-4 py-3">
                                                Operasi
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3">
                                                Waktu Sync
                                            </th>
                                            <th className="px-4 py-3">
                                                Catatan Error
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {logs.data.map((log) => (
                                            <tr
                                                key={log.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateTimeId(
                                                        log.created_at,
                                                        {
                                                            includeSeconds: true,
                                                        },
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <span className="font-semibold text-foreground">
                                                        {log.entity_type}
                                                    </span>
                                                    <span className="block max-w-[160px] truncate font-mono text-[11px] text-muted-foreground">
                                                        {log.entity_id}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-foreground">
                                                    {log.operation}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <SyncStatusBadge
                                                        status={log.status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                                                    {formatDateTimeId(
                                                        log.synced_at,
                                                        {
                                                            includeSeconds: true,
                                                        },
                                                    )}
                                                </td>
                                                <td className="max-w-xs px-4 py-3 text-xs">
                                                    {log.error_message ? (
                                                        <span className="line-clamp-2 text-rose-600 dark:text-rose-400">
                                                            {log.error_message}
                                                        </span>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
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
        </>
    );
}

SyncLogsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Sync Log',
            href: syncLogsIndex(),
        },
    ],
};
