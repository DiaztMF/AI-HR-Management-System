import { Check, CheckCircle2, Copy, FileText, Mail } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { WelcomeCopy } from '@/data/welcome-i18n';
import { useClipboard } from '@/hooks/use-clipboard';

export function ApplyGuideModal({
    open,
    onOpenChange,
    hrEmail,
    position,
    copy: modalCopy,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    hrEmail: string;
    position: string;
    copy: WelcomeCopy['modal'];
}) {
    const [copiedField, setCopiedField] = useState<'email' | 'subject' | null>(
        null,
    );
    const [, copyToClipboard] = useClipboard();

    const emailSubject = `${modalCopy.subjectPrefix} - ${position} - ${modalCopy.subjectPlaceholder}`;
    const mailtoHref = `mailto:${hrEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
        modalCopy.bodyTemplate(position),
    )}`;

    const handleCopy = async (value: string, field: 'email' | 'subject') => {
        const ok = await copyToClipboard(value);
        if (ok) {
            setCopiedField(field);
            toast.success(
                field === 'email'
                    ? modalCopy.toastEmail
                    : modalCopy.toastSubject,
            );
            setTimeout(() => setCopiedField(null), 2500);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <div className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F97316]/30 bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C]">
                        <FileText className="size-3" />
                        {modalCopy.badge}
                    </div>
                    <DialogTitle className="text-lg font-bold text-[#0B172A] dark:text-white">
                        {modalCopy.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs leading-relaxed">
                        {modalCopy.description}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            {modalCopy.emailLabel}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                            <code className="text-sm font-bold text-foreground">
                                {hrEmail}
                            </code>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleCopy(hrEmail, 'email')}
                                className="h-8 gap-1.5 text-xs"
                            >
                                {copiedField === 'email' ? (
                                    <>
                                        <Check className="size-3.5 text-emerald-600" />
                                        {modalCopy.copied}
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-3.5" />
                                        {modalCopy.copyEmail}
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            {modalCopy.subjectLabel}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-foreground">
                                {emailSubject}
                            </p>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    handleCopy(emailSubject, 'subject')
                                }
                                className="h-8 shrink-0 gap-1.5 text-xs"
                            >
                                {copiedField === 'subject' ? (
                                    <>
                                        <Check className="size-3.5 text-emerald-600" />
                                        {modalCopy.copied}
                                    </>
                                ) : (
                                    <>
                                        <Copy className="size-3.5" />
                                        {modalCopy.copySubject}
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                        <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                            {modalCopy.reqTitle}
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs text-emerald-800 dark:text-emerald-200/90">
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                <span>
                                    {modalCopy.req1Pre}
                                    <strong>{modalCopy.req1Bold}</strong>
                                    {modalCopy.req1Post}
                                </span>
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                {modalCopy.req2}
                            </li>
                            <li className="flex items-center gap-2">
                                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                {modalCopy.req3}
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {modalCopy.close}
                    </Button>
                    <Button
                        asChild
                        className="bg-[#F97316] font-bold text-[#0B172A] hover:bg-[#EA580C] hover:text-white"
                    >
                        <a href={mailtoHref}>
                            <Mail className="size-4" />
                            {modalCopy.openMailApp}
                        </a>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
