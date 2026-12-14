import { usePage } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const { auth } = usePage().props;
    const isManagement = auth.user?.role === 'management';

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {isManagement && (
                    <div className="flex items-center gap-2 border-b border-sky-200 bg-sky-50/80 px-4 py-2 text-xs text-sky-900 md:px-6 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
                        <Eye className="size-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                        <span>
                            <strong>Mode Pemantauan (Read-Only):</strong> Akun
                            Management dapat meninjau seluruh data, analitik,
                            dan log tanpa melakukan perubahan data.
                        </span>
                    </div>
                )}
                {children}
            </AppContent>
        </AppShell>
    );
}
