import { router, usePage } from '@inertiajs/react';
import {
    Briefcase,
    FileClock,
    Globe,
    LayoutDashboard,
    Moon,
    Plug,
    RefreshCw,
    Search,
    Settings,
    Sun,
    UserCog,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { UserRoleBadge } from '@/components/hr/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, home } from '@/routes';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as employeesIndex } from '@/routes/employees';
import { index as integrationsIndex } from '@/routes/integrations';
import { index as jobsIndex } from '@/routes/jobs';
import { edit as profileEdit } from '@/routes/profile';
import { index as syncLogsIndex } from '@/routes/sync-logs';
import { index as usersIndex } from '@/routes/users';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

type QuickAction = {
    title: string;
    description: string;
    href: string;
    icon: typeof LayoutDashboard;
    keywords: string;
};

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setSearchOpen((prev) => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const actions = useMemo<QuickAction[]>(() => {
        const list: QuickAction[] = [
            {
                title: 'Dashboard Eksekutif',
                description:
                    'Ringkasan KPI, funnel rekrutmen, dan aktivitas terbaru',
                href: dashboard().url,
                icon: LayoutDashboard,
                keywords: 'dashboard kpi ringkasan beranda',
            },
            {
                title: 'Lowongan Kerja & ATS',
                description:
                    'Kelola lowongan, upload CV PDF, dan Kanban pelamar',
                href: jobsIndex().url,
                icon: Briefcase,
                keywords: 'lowongan jobs rekrutmen ats cv kanban',
            },
            {
                title: 'Direktori Karyawan',
                description:
                    'Daftar karyawan aktif, NIP, departemen, dan status kerja',
                href: employeesIndex().url,
                icon: Users,
                keywords: 'karyawan employee nip direktori staff',
            },
            {
                title: 'Integrasi Sheets & Telegram',
                description:
                    'Sinkronisasi Google Sheets dan penautan bot AI Telegram',
                href: integrationsIndex().url,
                icon: Plug,
                keywords: 'integrasi google sheets telegram bot',
            },
        ];

        if (role === 'admin') {
            list.push({
                title: 'Manajemen User',
                description: 'Tambah akun staf, atur role, dan status aktif',
                href: usersIndex().url,
                icon: UserCog,
                keywords: 'user akun role admin hr management',
            });
        }

        if (role === 'admin' || role === 'management') {
            list.push(
                {
                    title: 'Audit Log',
                    description:
                        'Riwayat aktivitas Web & Telegram beserta perubahan data',
                    href: auditLogsIndex().url,
                    icon: FileClock,
                    keywords: 'audit log riwayat diff aktivitas',
                },
                {
                    title: 'Sync Log',
                    description: 'Status sinkronisasi antrean ke Google Sheets',
                    href: syncLogsIndex().url,
                    icon: RefreshCw,
                    keywords: 'sync log sinkronisasi sheets gagal berhasil',
                },
            );
        }

        list.push(
            {
                title: 'Pengaturan Profil & Akun',
                description: 'Ubah profil, kata sandi, dan preferensi tampilan',
                href: profileEdit().url,
                icon: Settings,
                keywords: 'pengaturan settings profil password tema',
            },
            {
                title: 'Halaman Profil Perusahaan (Publik)',
                description:
                    'Lihat halaman Company Profile & Pengumuman Karir JMK',
                href: home().url,
                icon: Globe,
                keywords: 'welcome publik company profile karir',
            },
        );

        return list;
    }, [role]);

    const filteredActions = useMemo(() => {
        const trimmed = query.trim().toLowerCase();
        if (!trimmed) {
            return actions;
        }
        return actions.filter(
            (item) =>
                item.title.toLowerCase().includes(trimmed) ||
                item.description.toLowerCase().includes(trimmed) ||
                item.keywords.includes(trimmed),
        );
    }, [actions, query]);

    const handleSelectAction = (href: string) => {
        setSearchOpen(false);
        setQuery('');
        router.visit(href);
    };

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <>
            <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border/80 bg-card/60 px-4 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-6">
                <div className="flex min-w-0 items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>

                <div className="flex items-center gap-2">
                    {/* Quick Search Trigger (Ctrl+K) */}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSearchOpen(true)}
                        className="h-8 gap-2 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                        aria-label="Pencarian cepat"
                    >
                        <Search className="size-3.5" />
                        <span className="hidden sm:inline">Cari cepat...</span>
                        <kbd className="pointer-events-none hidden h-5 items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
                            Ctrl K
                        </kbd>
                    </Button>

                    {/* Light / Dark Mode Toggle */}
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={toggleTheme}
                        className="size-8"
                        aria-label={
                            resolvedAppearance === 'dark'
                                ? 'Ganti ke mode terang'
                                : 'Ganti ke mode gelap'
                        }
                        title={
                            resolvedAppearance === 'dark'
                                ? 'Ganti ke mode terang'
                                : 'Ganti ke mode gelap'
                        }
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4 text-amber-400" />
                        ) : (
                            <Moon className="size-4 text-slate-600" />
                        )}
                    </Button>

                    {role && (
                        <UserRoleBadge
                            role={role}
                            className="hidden md:inline-flex"
                        />
                    )}
                </div>
            </header>

            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
                <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Navigasi Cepat</DialogTitle>
                        <DialogDescription>
                            Cari halaman dan modul di Portal HR JMK Group
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex items-center border-b border-border px-3">
                        <Search className="mr-2 size-4 shrink-0 text-muted-foreground" />
                        <Input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Ketik nama menu (mis. Lowongan, Karyawan, Audit)..."
                            className="h-12 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
                            autoFocus
                        />
                    </div>

                    <div className="max-h-72 overflow-y-auto p-2">
                        {filteredActions.length === 0 ? (
                            <p className="py-8 text-center text-xs text-muted-foreground">
                                Tidak ada menu yang cocok dengan &ldquo;{query}
                                &rdquo;.
                            </p>
                        ) : (
                            <ul className="space-y-1">
                                {filteredActions.map((item) => (
                                    <li key={item.href}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectAction(item.href)
                                            }
                                            className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted focus:bg-muted focus:outline-none"
                                        >
                                            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary dark:bg-primary/15">
                                                <item.icon className="size-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-foreground">
                                                    {item.title}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
