/**
 * Format an ISO date string into Indonesian short date (e.g. "13 Des 2026").
 */
export function formatDateId(
    iso: string | null | undefined,
    fallback = '—',
): string {
    if (!iso) return fallback;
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

/**
 * Format an ISO timestamp into Indonesian date + time (e.g. "13 Des 2026, 21.20").
 */
export function formatDateTimeId(
    iso: string | null | undefined,
    options?: { includeSeconds?: boolean; fallback?: string },
): string {
    const fallback = options?.fallback ?? '—';
    if (!iso) return fallback;
    try {
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            ...(options?.includeSeconds ? { second: '2-digit' } : {}),
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

/**
 * Safely extract a non-empty string filter value from Inertia props.
 * Protects against PHP empty arrays `[]` serialized as JS Arrays (where `[].sort` is a Function)
 * and empty strings `""` which cause Radix `<Select>` to render blank.
 */
export function safeFilterValue(value: unknown, fallback: string): string {
    return typeof value === 'string' && value.length > 0 ? value : fallback;
}
