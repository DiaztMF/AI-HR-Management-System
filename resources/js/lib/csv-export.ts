/**
 * Export tabular data to a UTF-8 CSV file (with BOM for Microsoft Excel compatibility)
 * and trigger an immediate browser download.
 */
export function downloadCsv(
    filename: string,
    headers: string[],
    rows: Array<Array<string | number | boolean | null | undefined>>,
): void {
    const escapeCell = (
        value: string | number | boolean | null | undefined,
    ): string => {
        if (value === null || value === undefined) {
            return '';
        }
        const str = String(value);
        if (/[",\r\n]/.test(str)) {
            return `"${str.replaceAll('"', '""')}"`;
        }
        return str;
    };

    const lines = [
        headers.map(escapeCell).join(','),
        ...rows.map((row) => row.map(escapeCell).join(',')),
    ];

    // Prepend UTF-8 BOM so Excel opens Indonesian characters cleanly
    const csvContent = `\uFEFF${lines.join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
}
