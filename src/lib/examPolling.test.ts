import { describe, expect, it } from 'vitest';
import { shouldAutoMonitorExam, shouldRefreshStudentExam } from './examPolling';

const scheduledExam = {
    is_active: true,
    scheduled_start: '2026-11-13T10:30:00+05:30',
    scheduled_end: '2026-11-13T12:00:00+05:30',
    duration_minutes: 90,
};

describe('exam refresh policy', () => {
    it('keeps discovering exams when no active exam has been returned yet', () => {
        expect(shouldRefreshStudentExam(null)).toBe(true);
        expect(shouldRefreshStudentExam(undefined)).toBe(true);
    });

    it('monitors final submissions throughout the server five-minute submission grace period', () => {
        expect(shouldAutoMonitorExam(scheduledExam, Date.parse('2026-11-13T12:00:01+05:30'))).toBe(true);
        expect(shouldAutoMonitorExam(scheduledExam, Date.parse('2026-11-13T12:05:00+05:30'))).toBe(true);
        expect(shouldAutoMonitorExam(scheduledExam, Date.parse('2026-11-13T12:05:01+05:30'))).toBe(false);
    });

    it('keeps staff monitoring available during an active exam', () => {
        expect(shouldAutoMonitorExam(scheduledExam, Date.parse('2026-11-13T11:00:00+05:30'))).toBe(true);
    });

    it('does not poll the student exam list hours before opening', () => {
        expect(shouldRefreshStudentExam(scheduledExam, Date.parse('2026-11-13T08:00:00+05:30'))).toBe(false);
    });

    it('starts student refresh five minutes before the scheduled opening', () => {
        expect(shouldRefreshStudentExam(scheduledExam, Date.parse('2026-11-13T10:25:00+05:30'))).toBe(true);
    });

    it('does not refresh an inactive unscheduled exam', () => {
        expect(shouldRefreshStudentExam({ ...scheduledExam, is_active: false, scheduled_start: null, scheduled_end: null })).toBe(false);
    });
});
