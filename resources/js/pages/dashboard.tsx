import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Briefcase,
    CalendarCheck2,
    Clock,
    FileUser,
    Users,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { EmptyState } from '@/components/hr/empty-state';
import { AuditSourceBadge } from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatDateTimeId } from '@/lib/formatters';
import { dashboard } from '@/routes';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as employeesIndex } from '@/routes/employees';
import { index as jobsIndex } from '@/routes/jobs';
import type { ApplicationStage, DashboardSummary } from '@/types';

const STAGE_META: Record<ApplicationStage, { label: string; color: string }> = {
    applied: { label: 'Melamar', color: '#64748B' },
    screening: { label: 'Screening', color: '#0284C7' },
    interview: { label: 'Wawancara', color: '#F97316' },
    offering: { label: 'Penawaran', color: '#7C3AED' },
    hired: { label: 'Diterima', color: '#059669' },
    rejected: { label: 'Ditolak', color: '#E11D48' },
};

const ACTION_LABELS: Record<string, string> = {
    create_user: 'Menambahkan user',
    update_user: 'Memperbarui user',
    create_job: 'Membuat lowongan',
    update_job: 'Memperbarui lowongan',
    upload_cv: 'Mengunggah CV kandidat',
    update_application_stage: 'Memindahkan tahap lamaran',
    convert_to_employee: 'Mengonversi kandidat ke karyawan',
    update_candidate: 'Memperbarui data kandidat',
    archive_candidate: 'Mengarsipkan kandidat',
    reprocess_cv: 'Memproses ulang CV',
    create_employee: 'Menambahkan karyawan',
    update_employee: 'Memperbarui karyawan',
    archive_employee: 'Mengarsipkan karyawan',
    update_sheets_integration: 'Mengatur integrasi Sheets',
    resync_sheets: 'Sinkronisasi ulang Sheets',
    generate_telegram_link_code: 'Membuat kode tautan Telegram',
};

export default function Dashboard({ summary }: { summary: DashboardSummary }) {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const canViewLogs = role === 'admin' || role === 'management';

    const funnelData = summary.recruitment_funnel.map((item) => ({
        stage: item.stage,
        label: STAGE_META[item.stage]?.label ?? item.stage,
        count: item.count,
        color: STAGE_META[item.stage]?.color ?? '#0F1E2E',
    }));

    const deptData = summary.department_distribution;

    const kpis = [
        {
            title: 'Karyawan Aktif',
            value: summary.active_employees_count,
            subtitle: 'Tercatat di direktori JMK',
            icon: Users,
            href: employeesIndex(),
            highlight: false,
        },
        {
            title: 'Lowongan Terbuka',
            value: summary.open_jobs_count,
            subtitle: 'Sedang menerima kandidat',
            icon: Briefcase,
            href: jobsIndex(),
            highlight: false,
        },
        {
            title: 'Lamaran Bulan Ini',
            value: summary.monthly_applications_count,
            subtitle: 'Masuk bulan berjalan',
            icon: FileUser,
            href: jobsIndex(),
            highlight: false,
        },
        {
            title: 'Wawancara & Penawaran',
            value: summary.interview_offering_count,
            subtitle: 'Prioritas tindak lanjut HR',
            icon: CalendarCheck2,
            href: jobsIndex(),
            highlight: true,
        },
    ];

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Ringkasan Operasional SDM
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                            Dashboard Eksekutif JMK Group
                        </h1>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                        >
                            <Link href={employeesIndex()}>
                                <Users className="size-3.5" />
                                Direktori Karyawan
                            </Link>
                        </Button>
                        <Button asChild size="sm" className="gap-1.5">
                            <Link href={jobsIndex()}>
                                Kelola Lowongan
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {kpis.map((kpi) => (
                        <Link
                            key={kpi.title}
                            href={kpi.href}
                            className="group rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <Card
                                className={
                                    kpi.highlight
                                        ? 'border-orange-300/80 bg-orange-50/60 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md dark:border-orange-500/30 dark:bg-orange-950/20'
                                        : 'transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md'
                                }
                            >
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="flex items-center gap-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                        {kpi.title}
                                        <ArrowUpRight className="size-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                                    </CardTitle>
                                    <div
                                        className={
                                            kpi.highlight
                                                ? 'flex size-8 items-center justify-center rounded-lg bg-[#F97316] text-white'
                                                : 'flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/15'
                                        }
                                    >
                                        <kpi.icon className="size-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
                                        {kpi.value}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {kpi.subtitle}
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* 2 Charts Grid */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Funnel Rekrutmen */}
                    <Card className="lg:col-span-7">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">
                                Funnel Rekrutmen (6 Tahap)
                            </CardTitle>
                            <CardDescription>
                                Distribusi seluruh lamaran aktif pada setiap
                                tahapan pipeline ATS.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-72 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={funnelData}
                                        margin={{
                                            top: 8,
                                            right: 12,
                                            left: -16,
                                            bottom: 0,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            className="stroke-border"
                                        />
                                        <XAxis
                                            dataKey="label"
                                            tick={{ fontSize: 12 }}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis
                                            allowDecimals={false}
                                            tick={{ fontSize: 12 }}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            cursor={{
                                                fill: 'rgba(148, 163, 184, 0.12)',
                                            }}
                                            contentStyle={{
                                                borderRadius: '8px',
                                                border: '1px solid var(--border)',
                                                backgroundColor: 'var(--card)',
                                                color: 'var(--foreground)',
                                                fontSize: '12px',
                                            }}
                                            formatter={(value) => [
                                                `${String(value ?? 0)} pelamar`,
                                                'Jumlah',
                                            ]}
                                        />
                                        <Bar
                                            dataKey="count"
                                            radius={[6, 6, 0, 0]}
                                            maxBarSize={44}
                                            isAnimationActive={false}
                                        >
                                            {funnelData.map((entry) => (
                                                <Cell
                                                    key={entry.stage}
                                                    fill={entry.color}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Distribusi Departemen */}
                    <Card className="lg:col-span-5">
                        <CardHeader>
                            <CardTitle className="text-base font-semibold">
                                Distribusi Karyawan per Departemen
                            </CardTitle>
                            <CardDescription>
                                Komposisi karyawan aktif berdasarkan unit kerja.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {deptData.length === 0 ? (
                                <EmptyState
                                    icon={Users}
                                    title="Belum ada data departemen"
                                    description="Tambahkan karyawan aktif untuk melihat distribusi departemen."
                                />
                            ) : (
                                <div className="h-72 w-full">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <BarChart
                                            data={deptData}
                                            layout="vertical"
                                            margin={{
                                                top: 4,
                                                right: 16,
                                                left: 8,
                                                bottom: 0,
                                            }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                horizontal={false}
                                                className="stroke-border"
                                            />
                                            <XAxis
                                                type="number"
                                                allowDecimals={false}
                                                tick={{ fontSize: 12 }}
                                                tickLine={false}
                                                axisLine={false}
                                            />
                                            <YAxis
                                                type="category"
                                                dataKey="department"
                                                width={110}
                                                tick={{ fontSize: 12 }}
                                                tickLine={false}
                                                axisLine={false}
                                            />
                                            <Tooltip
                                                cursor={{
                                                    fill: 'rgba(148, 163, 184, 0.12)',
                                                }}
                                                contentStyle={{
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border)',
                                                    backgroundColor:
                                                        'var(--card)',
                                                    color: 'var(--foreground)',
                                                    fontSize: '12px',
                                                }}
                                                formatter={(value) => [
                                                    `${String(value ?? 0)} orang`,
                                                    'Karyawan',
                                                ]}
                                            />
                                            <Bar
                                                dataKey="count"
                                                fill="#0284C7"
                                                radius={[0, 6, 6, 0]}
                                                maxBarSize={26}
                                                isAnimationActive={false}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Aktivitas Terbaru */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <div>
                            <CardTitle className="text-base font-semibold">
                                Aktivitas Terbaru
                            </CardTitle>
                            <CardDescription>
                                10 catatan audit terakhir dari Web App maupun
                                Telegram Bot.
                            </CardDescription>
                        </div>
                        {canViewLogs && (
                            <Button asChild variant="outline" size="sm">
                                <Link href={auditLogsIndex()}>
                                    Lihat Semua Audit Log
                                </Link>
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        {summary.recent_activities.length === 0 ? (
                            <EmptyState
                                icon={Clock}
                                title="Belum ada aktivitas tercatat"
                                description="Aktivitas perubahan data HR akan muncul otomatis di sini."
                            />
                        ) : (
                            <div className="divide-y divide-border">
                                {summary.recent_activities.map((log) => (
                                    <div
                                        key={log.id}
                                        className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                                    >
                                        <div className="min-w-0 space-y-0.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-foreground">
                                                    {log.actor?.name ??
                                                        'Sistem'}
                                                </span>
                                                <AuditSourceBadge
                                                    source={log.source}
                                                />
                                                <span className="text-xs text-muted-foreground">
                                                    {ACTION_LABELS[
                                                        log.action
                                                    ] ?? log.action}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Entitas:{' '}
                                                <span className="font-mono text-[11px] text-foreground">
                                                    {log.entity_type}
                                                </span>
                                            </p>
                                        </div>
                                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                            {formatDateTimeId(log.created_at)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
