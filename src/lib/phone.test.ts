import { describe, it, expect } from 'vitest';
import { normalizePhone, isValidPhone, extractPhone } from './phone';

describe('normalizePhone', () => {
  const same = ['771234567', '0771234567', '+94771234567', '94771234567', '+94 77 123 4567',
    '077-123-4567', '0094771234567', '+94 (77) 123-4567', 'p:+94771234567', '+940771234567'];
  it.each(same)('%s -> +94771234567', v => expect(normalizePhone(v)).toBe('+94771234567'));
  it('rejects too-short numbers', () => expect(isValidPhone(normalizePhone('12345'))).toBe(false));
});

describe('extractPhone', () => {
  it('finds spaced numbers in free text', () =>
    expect(normalizePhone(extractPhone('Kamal Perera 077 123 4567')!.raw)).toBe('+94771234567'));
});
