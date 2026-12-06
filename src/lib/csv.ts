/** Neutralize spreadsheet formula injection and quote a CSV cell. */
export function csvCell(value: unknown): string {
    let s = value === null || value === undefined ? '' : String(value);
    const trimmed = s.trimStart();
    const hasLeadingControl = /^[\t\r\n]/.test(s);
    const isPlainNumber = /^-?\d+(\.\d+)?$/.test(s);
    if (hasLeadingControl || (!isPlainNumber && /^[=+\-@]/.test(trimmed))) {
        s = `'${s}`;
    }
    return `"${s.replace(/"/g, '""')}"`;
}

export function csvRow(values: unknown[]): string {
    return values.map(csvCell).join(',');
}
