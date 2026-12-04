/** Neutralize spreadsheet formula injection and quote a CSV cell. */
export function csvCell(value: unknown): string {
    let s = value === null || value === undefined ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
}

export function csvRow(values: unknown[]): string {
    return values.map(csvCell).join(',');
}
