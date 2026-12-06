/**
 * Payment status hierarchy (ascending access):
 * not_paid < reg_paid < inst1_paid < inst2_paid < full_paid
 */

import { Batch, Session, Student } from '../types';

const PAYMENT_HIERARCHY: Record<string, number> = {
    not_paid: 0,
    reg_paid: 1,
    inst1_paid: 2,
    inst2_paid: 3,
    full_paid: 4,
};

const ACCESS_MODE_MIN: Record<string, number> = {
    open: 0,
    reg_or_above: 1,
    inst1_or_above: 2,
    full_only: 4,
};

export const canAccessSession = (
    sessionAccessMode: Session['access_mode'],
    studentPaymentStatus: Student['payment_status'],
    student: Student,
    sessionId: string,
    isRecording: boolean = false,
    batchStatus?: Batch['status'],
    now: number = Date.now()
): boolean => {
    const effectiveAccessMode = getEffectiveAccessMode(sessionAccessMode, batchStatus);

    // Completed courses are closed to everyone except students who completed full payment.
    if (effectiveAccessMode === 'full_only' && batchStatus === 'completed') {
        return studentPaymentStatus === 'full_paid';
    }

    // 1. Normal payment-based logic (check first — provisional is only a fallback grant)
    if (effectiveAccessMode === 'open') return true;

    const studentLevel = PAYMENT_HIERARCHY[studentPaymentStatus] ?? 0;
    const requiredLevel = ACCESS_MODE_MIN[effectiveAccessMode] ?? 0;
    if (studentLevel >= requiredLevel) return true;

    // 2. Provisional Access: Class-based (multi-session) — only as fallback
    if (student.provisional_session_ids?.length) {
        const isGrantedSession = student.provisional_session_ids.includes(sessionId);
        if (isGrantedSession) {
            // Restriction: Cannot watch recordings under provisional access
            if (isRecording) return false;

            // Restriction: Expiry is required and must be valid & unexpired (fail closed)
            const rawExpiry = student.provisional_access_expiry?.trim();
            if (!rawExpiry) return false;
            const expiry = new Date(rawExpiry).getTime();
            if (Number.isNaN(expiry) || now > expiry) return false;

            return true;
        }
    }

    // 3. Date-based Provisional Access (no specific classes, just expiry date)
    if (student.access_status === 'allowed' && student.provisional_access_expiry?.trim()) {
        const expiry = new Date(student.provisional_access_expiry.trim()).getTime();
        if (!Number.isNaN(expiry) && now <= expiry) {
            // Active date-based provisional: allow live access only, no recordings
            if (isRecording) return false;
            return true;
        }
    }

    return false;
};

export function getEffectiveAccessMode(
    sessionAccessMode: Session['access_mode'],
    batchStatus?: Batch['status']
): Session['access_mode'] {
    return batchStatus === 'completed' ? 'full_only' : sessionAccessMode;
}

export function getAccessModeLabel(mode: string): string {
    const labels: Record<string, string> = {
        open: 'Open to All',
        reg_or_above: 'Registration Fee Paid & Above',
        inst1_or_above: '1st Installment Paid & Above',
        full_only: 'Fully Paid Only',
    };
    return labels[mode] || mode;
}
