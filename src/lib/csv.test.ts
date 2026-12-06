import { describe, expect, it } from 'vitest';
import { csvCell, csvRow } from './csv';

describe('csv formula injection protection and quoting', () => {
  it('handles null, undefined, and plain strings safely', () => {
    expect(csvCell(null)).toBe('""');
    expect(csvCell(undefined)).toBe('""');
    expect(csvCell('Student Name')).toBe('"Student Name"');
  });

  it('escapes embedded double quotes per RFC 4180', () => {
    expect(csvCell('Cohort "Alpha"')).toBe('"Cohort ""Alpha"""');
  });

  it('preserves plain positive and negative numbers without prefixing', () => {
    expect(csvCell(15000)).toBe('"15000"');
    expect(csvCell(-42.5)).toBe('"-42.5"');
    expect(csvCell('-100')).toBe('"-100"');
  });

  it('neutralizes formula triggers (=, +, -, @) and leading control characters', () => {
    expect(csvCell('=SUM(A1:A5)')).toBe('"\'=SUM(A1:A5)"');
    expect(csvCell('+CMD|\' /C calc\'!A0')).toBe('"\'+CMD|\' /C calc\'!A0"');
    expect(csvCell('-2+3+cmd|\' /C calc\'!A0')).toBe('"\'-2+3+cmd|\' /C calc\'!A0"');
    expect(csvCell('@SUM(1+1)')).toBe('"\'@SUM(1+1)"');
    expect(csvCell('\t=1+1')).toBe('"\'\t=1+1"');
    expect(csvCell('\n=1+1')).toBe('"\'\n=1+1"');
  });

  it('neutralizes formulas disguised with leading spaces or control-prefixed numbers', () => {
    expect(csvCell('  =HYPERLINK("https://example.com")')).toBe('"\'  =HYPERLINK(""https://example.com"")"');
    expect(csvCell('\t-42')).toBe('"\'\t-42"');
    expect(csvCell('\r\n-10')).toBe('"\'\r\n-10"');
    expect(csvCell(' -5')).toBe('"\' -5"');
  });

  it('joins multiple cells into a single CSV row', () => {
    expect(csvRow(['LMS/C01/1001', 'Demo Student', 30000, '=1+1'])).toBe(
      '"LMS/C01/1001","Demo Student","30000","\'=1+1"'
    );
  });
});
