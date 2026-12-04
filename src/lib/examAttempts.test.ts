import { describe, it, expect } from 'vitest';
import { remainingExamSeconds, uniqueExamAttempts, retryExamSubmission, mergeExamAttempt } from './examAttempts';

describe('exam reliability rules', () => {
    it('opens at the scheduled UTC+05:30 start time with a 90-minute duration', () => {
        const start = Date.parse('2026-11-29T10:30:00+05:30');
        expect(start).toBe(Date.parse('2026-11-29T05:00:00Z'));
        expect(remainingExamSeconds('2026-11-29T12:00:00+05:30', start)).toBe(5400);
    });
    it('late autosave responses cannot regress newer answers', () => {
        const newer = { id: 'attempt', exam_id: 'exam', student_id: 'student', score: 0, submitted_at: '2026-11-29', is_draft: true, revision: 20, answers: { q1: 'b' } };
        expect(mergeExamAttempt([newer], { ...newer, revision: 19, answers: { q1: 'a' } })[0].answers).toEqual({ q1: 'b' });
    });
    it('late draft responses cannot undo final submission', () => {
        const final = { id: 'attempt', exam_id: 'exam', student_id: 'student', score: 0, submitted_at: '2026-11-29', is_draft: false, answers: { q1: 'b' } };
        expect(mergeExamAttempt([final], { ...final, is_draft: true })[0].is_draft).toBe(false);
    });
    it('opens at 10:30 UTC+05:30 and closes at 12:00 for 90 minutes', () => {
        const start = Date.parse('2026-11-01T10:30:00+05:30');
        const end = '2026-11-01T12:00:00+05:30';
        expect(start).toBe(Date.parse('2026-11-01T05:00:00Z'));
        expect(remainingExamSeconds(end, start)).toBe(5400);
    });
    it('refresh cannot restore expired time', () => {
        expect(remainingExamSeconds('2026-11-01T12:00:00+05:30', Date.parse('2026-11-01T12:01:00+05:30'))).toBe(0);
    });
    it('deduplicates repeated saved copies to unique student participants', () => {
        const rows = Array.from({ length: 411 }, (_, i) => ({ id: String(i), exam_id: 'cohort-exam', student_id: String(i % 4), answers: {}, score: 0, submitted_at: new Date(i * 1000).toISOString(), is_draft: true }));
        expect(uniqueExamAttempts(rows)).toHaveLength(4);
    });
    it('final paper wins over a later legacy draft', () => {
        const base = { exam_id: 'exam', student_id: 'student', answers: {}, score: 0 };
        expect(uniqueExamAttempts([{ ...base, id: 'final', submitted_at: '2026-11-01', is_draft: false }, { ...base, id: 'draft', submitted_at: '2026-11-02', is_draft: true }])[0].id).toBe('final');
    });
    it('retries failed submissions without losing the operation', async () => {
        let calls = 0;
        const result = await retryExamSubmission(async () => { calls++; if (calls < 3) throw new Error('Network unavailable'); return 'same-attempt'; }, async () => {});
        expect(calls).toBe(3); expect(result).toBe('same-attempt');
    });
    it('does not retry an ineligible student', async () => {
        let calls = 0;
        await expect(retryExamSubmission(async () => { calls++; throw new Error('Not eligible for this exam'); }, async () => {})).rejects.toThrow('Not eligible');
        expect(calls).toBe(1);
    });
});