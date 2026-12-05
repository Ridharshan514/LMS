/** Neutralize spreadsheet formula injection and quote a CSV cell. */
export function csvCell(value: unknown): string {
    let s = value === null || value === undefined ? '' : String(value);
    const trimmed = s.trimStart();
    const isPlainNumber = /^-?\d+(\.\d+)?$/.test(trimmed);
    if (!isPlainNumber && (/^[\t\r\n]/.test(s) || /^[=+\-@]/.test(trimmed))) {
        s = `'${s}`;
    }
    return `"${s.replace(/"/g, '""')}"`;
}

export function csvRow(values: unknown[]): string {
    return values.map(csvCell).join(',');
}
