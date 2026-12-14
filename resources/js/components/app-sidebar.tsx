import { Link, usePage } from '@inertiajs/react';
import {
    Briefcase,
    FileClock,
    LayoutDashboard,
    Plug,
    RefreshCw,
    Settings,
    UserCog,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as employeesIndex } from '@/routes/employees';
import { index as integrationsIndex } from '@/routes/integrations';
import { index as jobsIndex } from '@/routes/jobs';
import { edit as profileEdit } from '@/routes/profile';
import { index as syncLogsIndex } from '@/routes/sync-logs';
import { index as usersIndex } from '@/routes/users';
import type { NavItem, UserRole } from '@/types';

function getNavigationGroups(role: UserRole | undefined): {
    primary: NavItem[];
    system: NavItem[];
} {
    const primary: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutDashboard,
        },
        {
            title: 'Lowongan',
            href: jobsIndex(),
            icon: Briefcase,
        },
        {
            title: 'Karyawan',
            href: employeesIndex(),
            icon: Users,
        },
    ];

    const system: NavItem[] = [];

    if (role === 'admin') {
        system.push({
            title: 'Manajemen User',
            href: usersIndex(),
            icon: UserCog,
        });
    }

    system.push({
        title: 'Integrasi',
        href: integrationsIndex(),
        icon: Plug,
    });

    if (role === 'admin' || role === 'management') {
        system.push(
            {
                title: 'Audit Log',
                href: auditLogsIndex(),
                icon: FileClock,
            },
            {
                title: 'Sync Log',
                href: syncLogsIndex(),
                icon: RefreshCw,
            },
        );
    }

    system.push({
        title: 'Pengaturan',
        href: profileEdit(),
        icon: Settings,
    });

    return { primary, system };
}

export function AppSidebar() {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const { primary, system } = getNavigationGroups(role);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarSeparator className="mx-3 bg-sidebar-border/80" />

            <SidebarContent className="pt-2">
                <NavMain items={primary} label="Operasional HR" />
                <NavMain items={system} label="Sistem & Tata Kelola" />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/80 pt-2">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
