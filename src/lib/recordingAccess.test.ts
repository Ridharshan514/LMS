import { describe, it, expect } from 'vitest';
import { computeRecordingAccess } from './recordingAccess';

const NOW = new Date('2026-10-19T04:00:00Z').getTime();
const expiredSession = { id: 's1', access_mode: 'inst1_or_above', recording_available_until: '2026-10-11T09:38:22Z', student_recording_overrides: {} };
const fullPaid = { id: 'u1', student_id: 'LMS/C01/1001', payment_status: 'full_paid' };

describe('recording access', () => {
    it('strict cohort: full-paid student loses access after the 7-day window', () => {
        const r = computeRecordingAccess({ session: expiredSession, studentKey: 'u1', student: fullPaid, batch: { status: 'active', strict_recording_expiry: true }, now: NOW });
        expect(r.status).toBe('expired');
    });

    it('non-strict batch: full-paid student keeps lifetime access', () => {
        const r = computeRecordingAccess({ session: expiredSession, studentKey: 'u1', student: fullPaid, batch: { status: 'completed', strict_recording_expiry: false }, now: NOW });
        expect(r.status).toBe('active');
    });

    it('within the 7-day window every eligible student has access', () => {
        const s = { ...expiredSession, recording_available_until: '2026-10-26T18:30:00Z' };
        const r = computeRecordingAccess({ session: s, studentKey: 'u2', student: { id: 'u2', payment_status: 'inst1_paid' }, batch: { status: 'active', strict_recording_expiry: true }, now: NOW });
        expect(r.status).toBe('active');
    });

    it('admin extension restores access after expiry in a strict batch', () => {
        const s = { ...expiredSession, student_recording_overrides: { u1: '2026-10-25T00:00:00Z' } };
        const r = computeRecordingAccess({ session: s, studentKey: 'u1', student: fullPaid, batch: { status: 'active', strict_recording_expiry: true }, now: NOW });
        expect(r.status).toBe('active');
    });

    it('admin revoke blocks even a full-paid student', () => {
        const s = { ...expiredSession, recording_available_until: null, student_recording_overrides: { u1: null } };
        const r = computeRecordingAccess({ session: s, studentKey: 'u1', student: fullPaid, batch: { status: 'active', strict_recording_expiry: false }, now: NOW });
        expect(r.status).toBe('revoked');
    });

    it('registration-only student is locked from 1st-installment recordings', () => {
        const s = { ...expiredSession, recording_available_until: '2026-10-26T18:30:00Z' };
        const r = computeRecordingAccess({ session: s, studentKey: 'u3', student: { id: 'u3', payment_status: 'reg_paid' }, batch: { status: 'active', strict_recording_expiry: true }, now: NOW });
        expect(r.status).toBe('locked');
    });
});
