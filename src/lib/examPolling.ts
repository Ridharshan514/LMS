import type { FinalExam } from '../types';

const STUDENT_REFRESH_LEAD_MS = 5 * 60 * 1000;
const SUBMISSION_GRACE_MS = 5 * 60 * 1000;

type ExamSchedule = Pick<FinalExam, 'is_active' | 'scheduled_start' | 'scheduled_end' | 'duration_minutes'>;

const parseTime = (value?: string | null) => {
    if (!value) return null;
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
};

/** Staff monitoring auto-refreshes only while the exam is active and inside its scheduled window. */
export const shouldAutoMonitorExam = (exam: ExamSchedule, now = Date.now()) => {
    if (!exam.is_active) return false;
    const end = parseTime(exam.scheduled_end);
    return end === null || now <= end + SUBMISSION_GRACE_MS;
};

/** Discover newly activated exams; known schedules still limit idle polling. */
export const shouldRefreshStudentExam = (exam: ExamSchedule | null | undefined, now = Date.now()) => {
    if (!exam) return true;
    if (!shouldAutoMonitorExam(exam, now)) return false;
    const start = parseTime(exam.scheduled_start);
    if (start === null) return true;
    return now >= start - STUDENT_REFRESH_LEAD_MS;
};

export const studentExamWarmupTime = (exam: ExamSchedule) => {
    const start = parseTime(exam.scheduled_start);
    return start === null ? null : start - STUDENT_REFRESH_LEAD_MS;
};
