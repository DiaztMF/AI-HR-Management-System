import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, RotateCcw, Search, UserCog } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/hr/empty-state';
import { PaginationBar } from '@/components/hr/pagination-bar';
import { UserRoleBadge } from '@/components/hr/status-badge';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { useInitials } from '@/hooks/use-initials';
import {
    index as usersIndex,
    store as usersStore,
    update as usersUpdate,
} from '@/routes/users';
import type { PaginatedResponse, User, UserRole } from '@/types';

type Filters = {
    search?: string;
    role?: string;
    is_active?: string;
};

type Props = {
    users: PaginatedResponse<User>;
    filters: Filters;
};

function formatDate(iso: string): string {
    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

export default function UsersIndex({ users, filters }: Props) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    const [search, setSearch] = useState(filters.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters.role ?? 'all');
    const [statusFilter, setStatusFilter] = useState(
        filters.is_active ?? 'all',
    );

    const [createOpen, setCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'hr_staff' as UserRole,
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'hr_staff' as UserRole,
        is_active: true,
    });

    const applyFilters = (next?: Partial<Filters>) => {
        const params: Record<string, string> = {};
        const s = next?.search ?? search;
        const r = next?.role ?? roleFilter;
        const a = next?.is_active ?? statusFilter;

        if (s.trim()) params.search = s.trim();
        if (r && r !== 'all') params.role = r;
        if (a && a !== 'all') params.is_active = a;

        router.get(usersIndex().url, params, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setSearch('');
        setRoleFilter('all');
        setStatusFilter('all');
        router.get(
            usersIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(usersStore().url, {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        editForm.setData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            is_active: user.is_active,
        });
        editForm.clearErrors();
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        editForm.patch(usersUpdate(editingUser.id).url, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingUser(null);
                editForm.reset();
            },
        });
    };

    const isEditingSelf =
        editingUser !== null && editingUser.id === auth.user?.id;

    return (
        <>
            <Head title="Manajemen User" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Tata Kelola Akses (RBAC)
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                            Manajemen User
                        </h1>
                    </div>

                    <Button
                        type="button"
                        onClick={() => {
                            createForm.reset();
                            createForm.clearErrors();
                            setCreateOpen(true);
                        }}
                    >
                        <Plus className="size-4" />
                        Tambah User
                    </Button>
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
                            <div className="relative md:col-span-5">
                                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama atau email staf..."
                                    className="pl-9"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <Select
                                    value={roleFilter}
                                    onValueChange={(val) => {
                                        setRoleFilter(val);
                                        applyFilters({ role: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua Role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Role
                                        </SelectItem>
                                        <SelectItem value="admin">
                                            Administrator
                                        </SelectItem>
                                        <SelectItem value="hr_staff">
                                            HR Staff
                                        </SelectItem>
                                        <SelectItem value="management">
                                            Management
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="md:col-span-2">
                                <Select
                                    value={statusFilter}
                                    onValueChange={(val) => {
                                        setStatusFilter(val);
                                        applyFilters({ is_active: val });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="true">
                                            Aktif
                                        </SelectItem>
                                        <SelectItem value="false">
                                            Nonaktif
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

                {/* Users Table */}
                <Card>
                    <CardContent className="p-0">
                        {users.data.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    icon={UserCog}
                                    title="Tidak ada user ditemukan"
                                    description="Coba ubah kata kunci pencarian atau filter role/status."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Pengguna
                                            </th>
                                            <th className="px-4 py-3">Role</th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3">
                                                Terdaftar
                                            </th>
                                            <th className="px-4 py-3 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {users.data.map((u) => (
                                            <tr
                                                key={u.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="size-8">
                                                            <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                                                                {getInitials(
                                                                    u.name,
                                                                )}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-foreground">
                                                                {u.name}
                                                                {u.id ===
                                                                    auth.user
                                                                        ?.id && (
                                                                    <span className="ml-1.5 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                                                        Anda
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="truncate text-xs text-muted-foreground">
                                                                {u.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <UserRoleBadge
                                                        role={u.role}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    {u.is_active ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                            <span className="size-1.5 rounded-full bg-emerald-500" />
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                                            <span className="size-1.5 rounded-full bg-rose-500" />
                                                            Nonaktif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                                                    {formatDate(u.created_at)}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            openEditModal(u)
                                                        }
                                                        className="h-8 gap-1.5 text-xs"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        Edit
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="px-4 pb-4">
                            <PaginationBar paginated={users} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal Tambah User */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tambah User Baru</DialogTitle>
                        <DialogDescription>
                            Buat akun internal untuk Administrator, HR Staff,
                            atau Management.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="create-name">Nama Lengkap</Label>
                            <Input
                                id="create-name"
                                value={createForm.data.name}
                                onChange={(e) =>
                                    createForm.setData('name', e.target.value)
                                }
                                placeholder="Contoh: Rina Wijaya"
                                required
                            />
                            <InputError message={createForm.errors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="create-email">Email</Label>
                            <Input
                                id="create-email"
                                type="email"
                                value={createForm.data.email}
                                onChange={(e) =>
                                    createForm.setData('email', e.target.value)
                                }
                                placeholder="rina@jmkgroup.co.id"
                                required
                            />
                            <InputError message={createForm.errors.email} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="create-password">
                                Kata Sandi (min. 8 karakter)
                            </Label>
                            <Input
                                id="create-password"
                                type="password"
                                value={createForm.data.password}
                                onChange={(e) =>
                                    createForm.setData(
                                        'password',
                                        e.target.value,
                                    )
                                }
                                required
                                minLength={8}
                            />
                            <InputError message={createForm.errors.password} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label>Role Akses</Label>
                            <Select
                                value={createForm.data.role}
                                onValueChange={(val) =>
                                    createForm.setData('role', val as UserRole)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">
                                        Administrator (Akses Penuh)
                                    </SelectItem>
                                    <SelectItem value="hr_staff">
                                        HR Staff (Operasional Rekrutmen &amp;
                                        SDM)
                                    </SelectItem>
                                    <SelectItem value="management">
                                        Management (Read-Only Monitoring)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <InputError message={createForm.errors.role} />
                        </div>

                        <div className="flex items-center space-x-2.5 pt-1">
                            <Checkbox
                                id="create-active"
                                checked={createForm.data.is_active}
                                onCheckedChange={(checked) =>
                                    createForm.setData(
                                        'is_active',
                                        checked === true,
                                    )
                                }
                            />
                            <Label
                                htmlFor="create-active"
                                className="cursor-pointer text-sm font-normal"
                            >
                                Akun langsung aktif
                            </Label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={createForm.processing}
                            >
                                {createForm.processing && <Spinner />}
                                Simpan User
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Edit User */}
            <Dialog
                open={editingUser !== null}
                onOpenChange={(open) => !open && setEditingUser(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Perbarui informasi profil, role, atau status aktif
                            pengguna.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-name">Nama Lengkap</Label>
                            <Input
                                id="edit-name"
                                value={editForm.data.name}
                                onChange={(e) =>
                                    editForm.setData('name', e.target.value)
                                }
                                required
                            />
                            <InputError message={editForm.errors.name} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-email">Email</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                value={editForm.data.email}
                                onChange={(e) =>
                                    editForm.setData('email', e.target.value)
                                }
                                required
                            />
                            <InputError message={editForm.errors.email} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-password">
                                Kata Sandi Baru (opsional)
                            </Label>
                            <Input
                                id="edit-password"
                                type="password"
                                value={editForm.data.password}
                                onChange={(e) =>
                                    editForm.setData('password', e.target.value)
                                }
                                placeholder="Kosongkan jika tidak ingin mengubah"
                            />
                            <InputError message={editForm.errors.password} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label>Role Akses</Label>
                            <Select
                                value={editForm.data.role}
                                onValueChange={(val) =>
                                    editForm.setData('role', val as UserRole)
                                }
                                disabled={isEditingSelf}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin">
                                        Administrator
                                    </SelectItem>
                                    <SelectItem value="hr_staff">
                                        HR Staff
                                    </SelectItem>
                                    <SelectItem value="management">
                                        Management
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            {isEditingSelf && (
                                <p className="text-[11px] text-muted-foreground">
                                    Anda tidak dapat menurunkan role akun Anda
                                    sendiri.
                                </p>
                            )}
                            <InputError message={editForm.errors.role} />
                        </div>

                        <div className="flex items-center space-x-2.5 pt-1">
                            <Checkbox
                                id="edit-active"
                                checked={editForm.data.is_active}
                                disabled={isEditingSelf}
                                onCheckedChange={(checked) =>
                                    editForm.setData(
                                        'is_active',
                                        checked === true,
                                    )
                                }
                            />
                            <Label
                                htmlFor="edit-active"
                                className="cursor-pointer text-sm font-normal"
                            >
                                Akun aktif
                            </Label>
                        </div>
                        <InputError message={editForm.errors.is_active} />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingUser(null)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                            >
                                {editForm.processing && <Spinner />}
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Manajemen User',
            href: usersIndex(),
        },
    ],
};
