import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PaginatedResponse } from '@/types';

type Props<T> = {
    paginated: PaginatedResponse<T>;
    className?: string;
};

export function PaginationBar<T>({ paginated, className }: Props<T>) {
    if (paginated.last_page <= 1) {
        return null;
    }

    const from =
        paginated.total === 0
            ? 0
            : (paginated.current_page - 1) * paginated.per_page + 1;
    const to = Math.min(
        paginated.current_page * paginated.per_page,
        paginated.total,
    );

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row',
                className,
            )}
        >
            <p className="text-xs text-muted-foreground tabular-nums">
                Menampilkan{' '}
                <span className="font-semibold text-foreground">{from}</span>–
                <span className="font-semibold text-foreground">{to}</span> dari{' '}
                <span className="font-semibold text-foreground">
                    {paginated.total}
                </span>{' '}
                data
            </p>

            <nav
                aria-label="Navigasi halaman"
                className="flex items-center gap-1"
            >
                {paginated.links.map((link, idx) => {
                    const isPrev = idx === 0;
                    const isNext = idx === paginated.links.length - 1;
                    const label = link.label
                        .replace(/&laquo;|&raquo;/g, '')
                        .trim();

                    if (!link.url) {
                        return (
                            <span
                                key={`${link.label}-${idx}`}
                                className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-border/60 px-2 text-xs text-muted-foreground/50 select-none"
                            >
                                {isPrev ? (
                                    <ChevronLeft className="size-4" />
                                ) : isNext ? (
                                    <ChevronRight className="size-4" />
                                ) : (
                                    label
                                )}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={`${link.label}-${idx}`}
                            href={link.url}
                            preserveScroll
                            preserveState
                            className={cn(
                                'inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2.5 text-xs font-medium tabular-nums transition-colors',
                                link.active
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border bg-card text-foreground hover:bg-muted',
                            )}
                        >
                            {isPrev ? (
                                <ChevronLeft className="size-4" />
                            ) : isNext ? (
                                <ChevronRight className="size-4" />
                            ) : (
                                label
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
