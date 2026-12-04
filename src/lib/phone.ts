/**
 * Canonical phone key used for duplicate detection.
 * Sri Lankan mobiles in any format (771234567, 0771234567, 94771234567,
 * +94 77 123 4567, 0094-77..., +940771234567, "p:+94...") all become +94771234567.
 */
export function normalizePhone(raw: string): string {
  if (!raw) return '';
  const s = String(raw).replace(/p:/gi, '').trim();
  const hasPlus = s.startsWith('+');
  let d = s.replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  else if (!hasPlus) {
    if (d.length === 10 && d.startsWith('0')) d = '94' + d.slice(1);
    else if (d.length === 9 && d.startsWith('7')) d = '94' + d;
  }
  // "+94 0771234567" style (trunk zero kept after country code)
  if (d.startsWith('940') && d.length === 12) d = '94' + d.slice(3);
  return '+' + d;
}

/** Valid if it looks like a real number after normalization. */
export function isValidPhone(normalized: string): boolean {
  const d = normalized.replace(/\D/g, '');
  if (d.startsWith('94')) return d.length === 11;
  return d.length >= 9 && d.length <= 15;
}

/** Finds the first phone-like run in free text, allowing spaces/hyphens/brackets. */
export function extractPhone(text: string): { raw: string; index: number } | null {
  const m = text.match(/(?:p:\s*)?(\+?\(?\d[\d\s\-().]{7,}\d)/i);
  if (!m || m.index === undefined) return null;
  const digits = m[1].replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) return null;
  return { raw: m[1], index: m.index };
}
