import { describe, expect, it } from 'vitest';
import { canAccessSession, getAccessModeLabel, getEffectiveAccessMode } from './paymentAccess';
import type { Student } from '../types';

const NOW = Date.parse('2026-10-19T10:00:00Z');

const makeStudent = (overrides: Partial<Student> = {}): Student => ({
  id: 'stu-1',
  student_id: 'LMS/C01/1001',
  admission_number: 'LMS/C01/1001',
  email: 'student@example.com',
  full_name: 'Demo Student',
  role: 'student',
  batch_id: 'cohort-1',
  payment_plan: 'installment',
  payment_status: 'not_paid',
  medium: 'english',
  ...overrides,
});

describe('paymentAccess rules', () => {
  it('enforces ascending payment hierarchy for active cohorts', () => {
    const regStudent = makeStudent({ payment_status: 'reg_paid' });
    expect(canAccessSession('open', 'not_paid', makeStudent(), 's1', false, 'active', NOW)).toBe(true);
    expect(canAccessSession('reg_or_above', 'reg_paid', regStudent, 's1', false, 'active', NOW)).toBe(true);
    expect(canAccessSession('inst1_or_above', 'reg_paid', regStudent, 's1', false, 'active', NOW)).toBe(false);
    expect(canAccessSession('full_only', 'inst2_paid', makeStudent({ payment_status: 'inst2_paid' }), 's1', false, 'active', NOW)).toBe(false);
    expect(canAccessSession('full_only', 'full_paid', makeStudent({ payment_status: 'full_paid' }), 's1', false, 'active', NOW)).toBe(true);
  });

  it('restricts completed cohorts strictly to full-paid students', () => {
    expect(getEffectiveAccessMode('open', 'completed')).toBe('full_only');
    expect(canAccessSession('open', 'inst2_paid', makeStudent({ payment_status: 'inst2_paid' }), 's1', false, 'completed', NOW)).toBe(false);
    expect(canAccessSession('open', 'full_paid', makeStudent({ payment_status: 'full_paid' }), 's1', false, 'completed', NOW)).toBe(true);
  });

  it('allows live class access via class-based provisional grant before expiry, but never recordings', () => {
    const provisional = makeStudent({
      payment_status: 'reg_paid',
      provisional_session_ids: ['s-live'],
      provisional_access_expiry: '2026-10-20T10:00:00Z',
    });

    expect(canAccessSession('inst1_or_above', 'reg_paid', provisional, 's-live', false, 'active', NOW)).toBe(true);
    expect(canAccessSession('inst1_or_above', 'reg_paid', provisional, 's-live', true, 'active', NOW)).toBe(false);
    expect(canAccessSession('inst1_or_above', 'reg_paid', provisional, 's-other', false, 'active', NOW)).toBe(false);
  });

  it('fails closed on missing, blank, expired, or malformed provisional expiry dates', () => {
    const missing = makeStudent({
      payment_status: 'reg_paid',
      provisional_session_ids: ['s-live'],
      provisional_access_expiry: undefined,
    });
    const blank = makeStudent({
      payment_status: 'reg_paid',
      provisional_session_ids: ['s-live'],
      provisional_access_expiry: '   ',
    });
    const expired = makeStudent({
      payment_status: 'reg_paid',
      provisional_session_ids: ['s-live'],
      provisional_access_expiry: '2026-10-18T10:00:00Z',
    });
    const malformed = makeStudent({
      payment_status: 'reg_paid',
      provisional_session_ids: ['s-live'],
      provisional_access_expiry: 'not-a-real-date',
    });

    expect(canAccessSession('inst1_or_above', 'reg_paid', missing, 's-live', false, 'active', NOW)).toBe(false);
    expect(canAccessSession('inst1_or_above', 'reg_paid', blank, 's-live', false, 'active', NOW)).toBe(false);
    expect(canAccessSession('inst1_or_above', 'reg_paid', expired, 's-live', false, 'active', NOW)).toBe(false);
    expect(canAccessSession('inst1_or_above', 'reg_paid', malformed, 's-live', false, 'active', NOW)).toBe(false);
  });

  it('allows date-based provisional live access only when access_status is allowed and unexpired', () => {
    const allowed = makeStudent({
      payment_status: 'not_paid',
      access_status: 'allowed',
      provisional_access_expiry: '2026-10-20T00:00:00Z',
    });
    const blankDate = makeStudent({
      payment_status: 'not_paid',
      access_status: 'allowed',
      provisional_access_expiry: '   ',
    });

    expect(canAccessSession('inst1_or_above', 'not_paid', allowed, 's1', false, 'active', NOW)).toBe(true);
    expect(canAccessSession('inst1_or_above', 'not_paid', allowed, 's1', true, 'active', NOW)).toBe(false);
    expect(canAccessSession('inst1_or_above', 'not_paid', blankDate, 's1', false, 'active', NOW)).toBe(false);
  });

  it('returns readable labels for known access modes and falls back for unknown modes', () => {
    expect(getAccessModeLabel('full_only')).toBe('Fully Paid Only');
    expect(getAccessModeLabel('custom_mode')).toBe('custom_mode');
  });
});
