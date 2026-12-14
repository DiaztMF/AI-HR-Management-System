import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Archive,
    Download,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/hr/empty-state';
import { PaginationBar } from '@/components/hr/pagination-bar';
import { EmploymentStatusBadge } from '@/components/hr/status-badge';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { downloadCsv } from '@/lib/csv-export';
import { formatDateId, safeFilterValue } from '@/lib/formatters';
import {
    destroy as employeesDestroy,
    index as employeesIndex,
    store as employeesStore,
    update as employeesUpdate,
} from '@/routes/employees';
import type { Employee, EmploymentStatus, PaginatedResponse } from '@/types';

type Filters = {
    search?: string;
    department?: string;
    employment_status?: string;
    position?: string;
};

type Props = {
    employees: PaginatedResponse<Employee>;
    filters: Filters;
    suggested_employee_code: string;
};

export default function EmployeesIndex({
    employees,
    filters,
    suggested_employee_code,
}: Props) {
    const { auth } = usePage().props;
    const canMutate =
        auth.user?.role === 'admin' || auth.user?.role === 'hr_staff';

    const [search, setSearch] = useState(safeFilterValue(filters?.search, ''));
    const [department, setDepartment] = useState(
        safeFilterValue(filters?.department, ''),
    );
    const [status, setStatus] = useState(
        safeFilterValue(filters?.employment_status, 'all'),
    );

    const handleExportCsv = () => {
        downloadCsv(
            'karyawan-jmk.csv',
            [
                'NIP',
                'Nama Lengkap',
                'Email',
                'Telepon',
                'Departemen',
                'Jabatan',
                'Status Kerja',
                'Tanggal Bergabung',
                'Status Aktif',
            ],
            employees.data.map((emp) => [
                emp.employee_code,
                emp.full_name,
                emp.email,
                emp.phone ?? '',
                emp.department,
                emp.position,
                emp.employment_status,
                emp.join_date.slice(0, 10),
                emp.is_active ? 'Aktif' : 'Nonaktif',
            ]),
        );
        toast.success(
            `${employees.data.length} data karyawan diekspor ke CSV.`,
        );
    };

    const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
    const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
    const [archivingEmp, setArchivingEmp] = useState<Employee | null>(null);

    const form = useForm({
        employee_code: suggested_employee_code,
        full_name: '',
        email: '',
        phone: '',
        department: '',
        position: '',
        employment_status: 'permanent' as EmploymentStatus,
        join_date: new Date().toISOString().slice(0, 10),
        is_active: true,
    });

    const applyFilters = (next?: Partial<Filters>) => {
        const params: Record<string, string> = {};
        const s = next?.search ?? search;
        const d = next?.department ?? department;
        const st = next?.employment_status ?? status;

        if (s.trim()) params.search = s.trim();
        if (d.trim()) params.department = d.trim();
        if (st && st !== 'all') params.employment_status = st;

        router.get(employeesIndex().url, params, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        setSearch('');
        setDepartment('');
        setStatus('all');
        router.get(
            employeesIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

    const openCreateModal = () => {
        setEditingEmp(null);
        form.setData({
            employee_code: suggested_employee_code,
            full_name: '',
            email: '',
            phone: '',
            department: '',
            position: '',
            employment_status: 'permanent',
            join_date: new Date().toISOString().slice(0, 10),
            is_active: true,
        });
        form.clearErrors();
        setModalMode('create');
    };

    const openEditModal = (emp: Employee) => {
        setEditingEmp(emp);
        form.setData({
            employee_code: emp.employee_code,
            full_name: emp.full_name,
            email: emp.email,
            phone: emp.phone ?? '',
            department: emp.department,
            position: emp.position,
            employment_status: emp.employment_status,
            join_date: emp.join_date.slice(0, 10),
            is_active: emp.is_active,
        });
        form.clearErrors();
        setModalMode('edit');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (modalMode === 'edit' && editingEmp) {
            form.patch(employeesUpdate(editingEmp.id).url, {
                preserveScroll: true,
                onSuccess: () => {
                    setModalMode(null);
                    setEditingEmp(null);
                },
            });
            return;
        }

        form.post(employeesStore().url, {
            preserveScroll: true,
            onSuccess: () => {
                setModalMode(null);
                form.reset();
            },
        });
    };

    const handleArchive = () => {
        if (!archivingEmp) return;
        router.delete(employeesDestroy(archivingEmp.id).url, {
            preserveScroll: true,
            onSuccess: () => setArchivingEmp(null),
        });
    };

    return (
        <>
            <Head title="Direktori Karyawan" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                            Basis Data SDM Aktif
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                            Direktori Karyawan
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleExportCsv}
                            disabled={employees.data.length === 0}
                        >
                            <Download className="size-4" />
                            Export CSV
                        </Button>

                        {canMutate && (
                            <Button type="button" onClick={openCreateModal}>
                                <Plus className="size-4" />
                                Tambah Karyawan
                            </Button>
                        )}
                    </div>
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
                                    placeholder="Cari nama, NIP, atau email..."
                                    className="pl-9"
                                />
                            </div>

                            <div className="md:col-span-3">
                                <Input
                                    value={department}
                                    onChange={(e) =>
                                        setDepartment(e.target.value)
                                    }
                                    placeholder="Departemen (eksak)"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Select
                                    value={status}
                                    onValueChange={(val) => {
                                        setStatus(val);
                                        applyFilters({
                                            employment_status: val,
                                        });
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="permanent">
                                            Tetap
                                        </SelectItem>
                                        <SelectItem value="contract">
                                            Kontrak
                                        </SelectItem>
                                        <SelectItem value="probation">
                                            Probation
                                        </SelectItem>
                                        <SelectItem value="intern">
                                            Magang
                                        </SelectItem>
                                        <SelectItem value="resigned">
                                            Resign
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
                        {employees.data.length === 0 ? (
                            <div className="p-6">
                                <EmptyState
                                    icon={Users}
                                    title="Belum ada data karyawan"
                                    description="Tambahkan karyawan baru atau konversi kandidat Hired dari Pipeline Pelamar."
                                />
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-4 py-3">NIP</th>
                                            <th className="px-4 py-3">
                                                Karyawan
                                            </th>
                                            <th className="px-4 py-3">
                                                Departemen &amp; Jabatan
                                            </th>
                                            <th className="px-4 py-3">
                                                Status
                                            </th>
                                            <th className="px-4 py-3">
                                                Bergabung
                                            </th>
                                            {canMutate && (
                                                <th className="px-4 py-3 text-right">
                                                    Aksi
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {employees.data.map((emp) => (
                                            <tr
                                                key={emp.id}
                                                className="hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground tabular-nums">
                                                    {emp.employee_code}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-foreground">
                                                        {emp.full_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {emp.email}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="font-medium text-foreground">
                                                        {emp.position}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {emp.department}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <EmploymentStatusBadge
                                                        status={
                                                            emp.employment_status
                                                        }
                                                    />
                                                </td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground tabular-nums">
                                                    {formatDateId(
                                                        emp.join_date,
                                                    )}
                                                </td>
                                                {canMutate && (
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex justify-end gap-1.5">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8"
                                                                onClick={() =>
                                                                    openEditModal(
                                                                        emp,
                                                                    )
                                                                }
                                                                title="Edit karyawan"
                                                            >
                                                                <Pencil className="size-3.5" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="icon"
                                                                className="size-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40"
                                                                onClick={() =>
                                                                    setArchivingEmp(
                                                                        emp,
                                                                    )
                                                                }
                                                                title="Arsipkan karyawan"
                                                            >
                                                                <Archive className="size-3.5" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="px-4 pb-4">
                            <PaginationBar paginated={employees} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Modal Tambah / Edit Karyawan */}
            <Dialog
                open={modalMode !== null}
                onOpenChange={(open) => !open && setModalMode(null)}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {modalMode === 'edit'
                                ? 'Edit Data Karyawan'
                                : 'Tambah Karyawan Baru'}
                        </DialogTitle>
                        <DialogDescription>
                            Data akan tersinkronisasi otomatis ke tab Employees
                            di Google Sheets.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label>NIP / Kode Karyawan</Label>
                                <Input
                                    value={form.data.employee_code}
                                    onChange={(e) =>
                                        form.setData(
                                            'employee_code',
                                            e.target.value,
                                        )
                                    }
                                    className="font-mono tabular-nums"
                                    required
                                />
                                <InputError
                                    message={form.errors.employee_code}
                                />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Tanggal Bergabung</Label>
                                <Input
                                    type="date"
                                    value={form.data.join_date}
                                    onChange={(e) =>
                                        form.setData(
                                            'join_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.join_date} />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Nama Lengkap</Label>
                                <Input
                                    value={form.data.full_name}
                                    onChange={(e) =>
                                        form.setData(
                                            'full_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.full_name} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>No. Telepon</Label>
                                <Input
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Departemen</Label>
                                <Input
                                    value={form.data.department}
                                    onChange={(e) =>
                                        form.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.department} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label>Jabatan</Label>
                                <Input
                                    value={form.data.position}
                                    onChange={(e) =>
                                        form.setData('position', e.target.value)
                                    }
                                    required
                                />
                                <InputError message={form.errors.position} />
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <Label>Status Kepegawaian</Label>
                                <Select
                                    value={form.data.employment_status}
                                    onValueChange={(v) =>
                                        form.setData(
                                            'employment_status',
                                            v as EmploymentStatus,
                                        )
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="permanent">
                                            Tetap
                                        </SelectItem>
                                        <SelectItem value="contract">
                                            Kontrak
                                        </SelectItem>
                                        <SelectItem value="probation">
                                            Probation
                                        </SelectItem>
                                        <SelectItem value="intern">
                                            Magang
                                        </SelectItem>
                                        <SelectItem value="resigned">
                                            Resign
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setModalMode(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing && <Spinner />}
                                {modalMode === 'edit'
                                    ? 'Simpan Perubahan'
                                    : 'Tambah Karyawan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Arsip */}
            <Dialog
                open={archivingEmp !== null}
                onOpenChange={(open) => !open && setArchivingEmp(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Arsipkan Karyawan?</DialogTitle>
                        <DialogDescription>
                            <strong>{archivingEmp?.full_name}</strong> (
                            {archivingEmp?.employee_code}) akan dinonaktifkan
                            dan diarsipkan (soft-delete).
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setArchivingEmp(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleArchive}
                        >
                            Ya, Arsipkan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

EmployeesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Direktori Karyawan',
            href: employeesIndex(),
        },
    ],
};
