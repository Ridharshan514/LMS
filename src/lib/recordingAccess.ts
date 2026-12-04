/**
 * Recording access rules — mirrors the backend function `public.recording_access_ok`
 * exactly, so the admin panel and student pages show the same result the server enforces.
 *
 * Order of rules:
 * 1. Payment level must meet the session's access mode (completed batch => full-paid only).
 * 2. An individual admin override decides: null = revoked, date = access until that date.
 * 3. Full-paid students keep lifetime access, unless the batch uses strict recording expiry.
 * 4. Otherwise the session's "recording available until" date applies (or an active extension).
 */

export type RecordingAccessStatus = 'active' | 'expired' | 'revoked' | 'locked';

export interface RecordingAccessResult {
    status: RecordingAccessStatus;
    daysLeft: number;
    expiryDate: string | null;
    reason: 'payment' | 'revoked' | 'override' | 'full_paid_lifetime' | 'batch_window' | 'extension' | 'no_expiry';
}

const LEVEL: Record<string, number> = { not_paid: 0, reg_paid: 1, inst1_paid: 2, inst2_paid: 3, full_paid: 4 };
const REQ: Record<string, number> = { open: 0, reg_or_above: 1, inst1_or_above: 2, full_only: 4 };

export interface RecordingAccessInput {
    session: {
        id: string;
        access_mode: string;
        recording_available_until?: string | null;
        student_recording_overrides?: Record<string, string | null> | null;
    };
    studentKey: string;
    student?: { id: string; student_id?: string; payment_status: string } | null;
    batch?: { status?: string; strict_recording_expiry?: boolean } | null;
    extensions?: { session_id: string; student_id: string; extended_until: string }[];
    now?: number;
}

const daysUntil = (iso: string, now: number) => Math.ceil((new Date(iso).getTime() - now) / 86400000);

export function computeRecordingAccess(input: RecordingAccessInput): RecordingAccessResult {
    const { session, studentKey, student, batch } = input;
    const now = input.now ?? Date.now();

    if (student) {
        const mode = batch?.status === 'completed' ? 'full_only' : session.access_mode;
        if ((LEVEL[student.payment_status] ?? 0) < (REQ[mode] ?? 0)) {
            return { status: 'locked', daysLeft: 0, expiryDate: null, reason: 'payment' };
        }
    }

    const overrides = session.student_recording_overrides || {};
    if (Object.prototype.hasOwnProperty.call(overrides, studentKey)) {
        const ov = overrides[studentKey];
        if (ov === null || ov === 'null') return { status: 'revoked', daysLeft: 0, expiryDate: null, reason: 'revoked' };
        if (typeof ov === 'string' && ov !== '') {
            const t = new Date(ov).getTime();
            if (Number.isNaN(t) || now > t) return { status: 'expired', daysLeft: 0, expiryDate: ov, reason: 'override' };
            return { status: 'active', daysLeft: Math.max(1, daysUntil(ov, now)), expiryDate: ov, reason: 'override' };
        }
    }

    if (student?.payment_status === 'full_paid' && !batch?.strict_recording_expiry) {
        return { status: 'active', daysLeft: Infinity, expiryDate: null, reason: 'full_paid_lifetime' };
    }

    const until = session.recording_available_until;
    if (!until) return { status: 'active', daysLeft: Infinity, expiryDate: null, reason: 'no_expiry' };
    if (now <= new Date(until).getTime()) {
        return { status: 'active', daysLeft: Math.max(1, daysUntil(until, now)), expiryDate: until, reason: 'batch_window' };
    }

    const ids = new Set([studentKey, student?.id, student?.student_id].filter(Boolean) as string[]);
    const ext = (input.extensions || [])
        .filter(e => e.session_id === session.id && ids.has(e.student_id) && new Date(e.extended_until).getTime() > now)
        .sort((a, b) => new Date(b.extended_until).getTime() - new Date(a.extended_until).getTime())[0];
    if (ext) {
        return { status: 'active', daysLeft: Math.max(1, daysUntil(ext.extended_until, now)), expiryDate: ext.extended_until, reason: 'extension' };
    }

    return { status: 'expired', daysLeft: 0, expiryDate: until, reason: 'batch_window' };
}
