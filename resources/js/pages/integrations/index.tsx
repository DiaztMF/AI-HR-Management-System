import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Check,
    CheckCircle2,
    Clock,
    Copy,
    KeyRound,
    RefreshCw,
    Save,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { index as integrationsIndex } from '@/routes/integrations';
import {
    resync as sheetsResync,
    update as sheetsUpdate,
} from '@/routes/integrations/sheets';
import { linkCode as telegramLinkCode } from '@/routes/integrations/telegram';
import type { IntegrationSettings } from '@/types';

function getXsrfToken(): string {
    const match = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='));
    return match ? decodeURIComponent(match.split('=')[1]) : '';
}

function formatDateTime(iso: string | null): string {
    if (!iso) return 'Belum pernah disinkronkan';
    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

export default function IntegrationsIndex({
    sheets,
    telegram,
}: IntegrationSettings) {
    const { auth } = usePage().props;
    const isAdmin = auth.user?.role === 'admin';
    const [, copy] = useClipboard();

    // Google Sheets Form (Admin only)
    const sheetsForm = useForm({
        spreadsheet_id: sheets.spreadsheet_id ?? '',
    });
    const [resyncing, setResyncing] = useState(false);

    // Telegram 6-Digit Code State
    const [generatingCode, setGeneratingCode] = useState(false);
    const [codeData, setCodeData] = useState<{
        code: string;
        expiresAtMs: number;
    } | null>(null);
    const [secondsLeft, setSecondsLeft] = useState<number>(0);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!codeData) {
            setSecondsLeft(0);
            return;
        }
        const update = () => {
            const diff = Math.max(
                0,
                Math.floor((codeData.expiresAtMs - Date.now()) / 1000),
            );
            setSecondsLeft(diff);
            if (diff === 0) {
                setCodeData(null);
            }
        };
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, [codeData]);

    const handleSheetsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isAdmin) return;
        sheetsForm.put(sheetsUpdate().url, { preserveScroll: true });
    };

    const handleResync = () => {
        if (!isAdmin) return;
        setResyncing(true);
        router.post(
            sheetsResync().url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setResyncing(false),
            },
        );
    };

    const handleGenerateCode = async () => {
        setGeneratingCode(true);
        try {
            const res = await fetch(telegramLinkCode().url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': getXsrfToken(),
                },
                credentials: 'same-origin',
            });
            if (!res.ok) {
                throw new Error('Gagal membuat kode verifikasi Telegram.');
            }
            const json = (await res.json()) as {
                code: string;
                expires_at: string;
            };
            setCodeData({
                code: json.code,
                expiresAtMs: new Date(json.expires_at).getTime(),
            });
            toast.success('Kode verifikasi Telegram berlaku 10 menit.');
        } catch (err) {
            toast.error(
                err instanceof Error
                    ? err.message
                    : 'Terjadi kesalahan saat membuat kode.',
            );
        } finally {
            setGeneratingCode(false);
        }
    };

    const handleCopyCode = async () => {
        if (!codeData) return;
        const ok = await copy(`/link ${codeData.code}`);
        if (ok) {
            setCopied(true);
            toast.success('Perintah /link berhasil disalin.');
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;

    return (
        <>
            <Head title="Integrasi" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Konektivitas Eksternal
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                        Integrasi Google Sheets &amp; AI Telegram Bot
                    </h1>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Card 1: Google Sheets */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/50">
                                        <img
                                            src="/images/jmk/google-sheets-logo.svg"
                                            alt="Google Sheets"
                                            className="size-6"
                                        />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">
                                            Google Sheets Auto-Sync
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Sinkronisasi otomatis data Karyawan,
                                            Lowongan, Kandidat &amp; Lamaran.
                                        </CardDescription>
                                    </div>
                                </div>
                                {sheets.spreadsheet_id ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                        <CheckCircle2 className="size-3" />
                                        Terhubung
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                                        Belum Diatur
                                    </span>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
                                <span className="text-muted-foreground">
                                    Sinkronisasi terakhir:{' '}
                                </span>
                                <span className="font-semibold text-foreground tabular-nums">
                                    {formatDateTime(sheets.last_synced_at)}
                                </span>
                            </div>

                            <form
                                onSubmit={handleSheetsSubmit}
                                className="space-y-4"
                            >
                                <div className="grid gap-1.5">
                                    <Label htmlFor="spreadsheet-id">
                                        Google Spreadsheet ID
                                    </Label>
                                    <Input
                                        id="spreadsheet-id"
                                        value={sheetsForm.data.spreadsheet_id}
                                        disabled={!isAdmin}
                                        onChange={(e) =>
                                            sheetsForm.setData(
                                                'spreadsheet_id',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                                        className="font-mono text-xs"
                                    />
                                    <InputError
                                        message={
                                            sheetsForm.errors.spreadsheet_id
                                        }
                                    />
                                    {!isAdmin && (
                                        <p className="text-[11px] text-muted-foreground">
                                            Hanya Administrator yang dapat
                                            mengubah Spreadsheet ID dan memicu
                                            sinkronisasi massal.
                                        </p>
                                    )}
                                </div>

                                {isAdmin && (
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="submit"
                                            disabled={sheetsForm.processing}
                                        >
                                            {sheetsForm.processing ? (
                                                <Spinner />
                                            ) : (
                                                <Save className="size-4" />
                                            )}
                                            Simpan Spreadsheet ID
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={resyncing}
                                            onClick={handleResync}
                                        >
                                            {resyncing ? (
                                                <Spinner />
                                            ) : (
                                                <RefreshCw className="size-4" />
                                            )}
                                            Resync Semua Data
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </CardContent>
                    </Card>

                    {/* Card 2: Telegram AI Bot */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/50">
                                        <img
                                            src="/images/jmk/telegram-logo.svg"
                                            alt="Telegram"
                                            className="size-6"
                                        />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base">
                                            AI Telegram HR Bot
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Tautkan akun Telegram Anda untuk
                                            bertanya data HR &amp; menerima
                                            notifikasi langsung.
                                        </CardDescription>
                                    </div>
                                </div>
                                {telegram.is_linked ? (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                        <CheckCircle2 className="size-3" />
                                        Tertaut
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                        Belum Tertaut
                                    </span>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {telegram.is_linked && (
                                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                                    Akun Telegram tertaut:{' '}
                                    <strong>
                                        @
                                        {telegram.telegram_username ??
                                            'terverifikasi'}
                                    </strong>
                                </div>
                            )}

                            {codeData ? (
                                <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/60 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                                            Kode Verifikasi Sementara
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 tabular-nums dark:text-amber-300">
                                            <Clock className="size-3.5" />
                                            {String(mins).padStart(2, '0')}:
                                            {String(secs).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-4 py-3">
                                        <code className="text-2xl font-bold tracking-[0.25em] text-foreground tabular-nums">
                                            {codeData.code}
                                        </code>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={handleCopyCode}
                                            className="gap-1.5 text-xs"
                                        >
                                            {copied ? (
                                                <>
                                                    <Check className="size-3.5 text-emerald-600" />
                                                    Tersalin
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="size-3.5" />
                                                    Salin /link
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Kirim pesan{' '}
                                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                                            /link {codeData.code}
                                        </code>{' '}
                                        ke bot Telegram resmi JMK HR sebelum
                                        waktu habis.
                                    </p>
                                </div>
                            ) : (
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Klik tombol di bawah untuk membuat kode
                                    verifikasi 6 digit (berlaku 10 menit), lalu
                                    kirim perintah{' '}
                                    <code className="rounded bg-muted px-1 py-0.5 font-mono">
                                        /link &lt;kode&gt;
                                    </code>{' '}
                                    pada chat bot Telegram Anda.
                                </p>
                            )}

                            <Button
                                type="button"
                                onClick={handleGenerateCode}
                                disabled={generatingCode}
                            >
                                {generatingCode ? (
                                    <Spinner />
                                ) : (
                                    <KeyRound className="size-4" />
                                )}
                                {codeData
                                    ? 'Buat Kode Baru'
                                    : 'Buat Kode Verifikasi 6 Digit'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

IntegrationsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Integrasi',
            href: integrationsIndex(),
        },
    ],
};
