import type { FinalExamSubmission } from '../types';

export function remainingExamSeconds(deadline: string, now = Date.now()) {
    return Math.max(0, Math.ceil((new Date(deadline).getTime() - now) / 1000));
}

export function mapExamAttempt(row: Record<string, unknown>): FinalExamSubmission {
    const base = row as unknown as FinalExamSubmission;
    return { ...base, score: base.score ?? 0, answers: base.answers || {}, exit_reasons: base.exit_reasons || [] };
}

/** Network responses can arrive out of order; never restore an older draft or undo finalization. */
export function mergeExamAttempt(rows: FinalExamSubmission[], incoming: FinalExamSubmission) {
    const previous = rows.find(row => row.exam_id === incoming.exam_id && row.student_id === incoming.student_id);
    if (previous && ((!previous.is_draft && incoming.is_draft) ||
        (previous.is_draft && incoming.is_draft && (previous.revision ?? 0) > (incoming.revision ?? 0)))) return rows;
    return [...rows.filter(row => !(row.exam_id === incoming.exam_id && row.student_id === incoming.student_id)), incoming];
}

export function uniqueExamAttempts(rows: FinalExamSubmission[], canonical: (id: string) => string = id => id) {
    const result = new Map<string, FinalExamSubmission>();
    for (const row of rows) {
        const key = canonical(row.student_id);
        const previous = result.get(key);
        if (!previous || (previous.is_draft && !row.is_draft) || (Boolean(previous.is_draft) === Boolean(row.is_draft) && row.submitted_at > previous.submitted_at)) result.set(key, row);
    }
    return [...result.values()];
}

export async function retryExamSubmission<T>(operation: () => Promise<T>, wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))) {
    for (let attempt = 0; ; attempt++) {
        try { return await operation(); }
        catch (error) {
            const errMessage = typeof error === 'object' && error !== null && 'message' in error
                ? String((error as { message?: unknown }).message)
                : String(error);
            const message = error instanceof Error ? error.message : errMessage;
            if (attempt >= 4 || /not eligible|not started|window has closed|invalid exam|not authorized/i.test(message)) throw error;
            await wait(1000 * 2 ** attempt);
        }
    }
}