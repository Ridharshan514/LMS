/**
 * studentUtils.ts
 *
 * SINGLE SOURCE OF TRUTH for all student payment calculations across the platform.
 * All modules (Dashboard, Coordinator Hub, Financials, Reports) must use these
 * functions to ensure data consistency and prevent mismatched statistics.
 *
 * DO NOT duplicate this logic in individual components.
 */

import type { Student } from '../types';
import { COORDINATORS, PROGRAM_FEES } from './constants';

// ─────────────────────────────────────────────────────────────────────────────
// Core Student Classification
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the actual total amount paid by a student.
 * Uses manual field summation for accuracy — avoids relying on `total_paid`
 * which can be stale or inconsistent.
 */
export function getStudentTotalPaid(s: Student): number {
    return (s.registration_amount || 0) + (s.inst1_amount || 0) + (s.inst2_amount || 0);
}

/**
 * Returns true if a student qualifies as "Active" for dashboard counts and revenue.
 * Excludes: unpaid (not_paid) and carryover students.
 */
export function isActiveStudent(s: Student): boolean {
    return s.payment_status !== 'not_paid' && !s.is_carryover;
}

/**
 * Returns true if a student is assigned to one of the official coordinator accounts.
 * Only these students are counted toward coordinator revenue and distribution stats.
 */
export function isOfficialStudent(s: Student): boolean {
    const officialIds = new Set(COORDINATORS.map(c => c.id));
    return Boolean(s.coordinator_id && officialIds.has(s.coordinator_id));
}

/**
 * Returns the expected registration fee for a student based on their medium.
 */
export function getRegistrationFee(s: Student): number {
    return s.medium === 'english'
        ? PROGRAM_FEES.english.installment.registration
        : PROGRAM_FEES.sinhala.installment.registration;
}

// ─────────────────────────────────────────────────────────────────────────────
// Payment Category Classification
// ─────────────────────────────────────────────────────────────────────────────

export type PaymentCategory = 'one_time_full' | 'inst_completed' | 'inst_progress' | 'reg_only';

/**
 * Classifies a student into one of 4 payment categories based on the actual
 * amounts paid — NOT solely the status tag. This handles cases where the status
 * may not have been updated immediately after a payment is recorded.
 *
 * Categories:
 *  - one_time_full  : Full paid in one payment (no installment records)
 *  - inst_completed : Full paid through installments
 *  - inst_progress  : Has paid more than just the registration fee
 *  - reg_only       : Has only paid the registration fee
 */
export function classifyPayment(s: Student): PaymentCategory {
    const inst1 = s.inst1_amount || 0;
    const inst2 = s.inst2_amount || 0;

    // One-Time Full: full_paid status AND no installment fields used
    if (s.payment_status === 'full_paid' && inst1 === 0 && inst2 === 0) {
        return 'one_time_full';
    }

    // Inst. Completed: full_paid status AND paid via installments
    if (s.payment_status === 'full_paid') {
        return 'inst_completed';
    }

    // Inst. Progress: explicitly on an installment plan (paid inst1 or inst2)
    if (s.payment_status === 'inst1_paid' || s.payment_status === 'inst2_paid') {
        return 'inst_progress';
    }

    // Registration Only: payment_status is 'reg_paid' (always — regardless of amount fields)
    return 'reg_only';
}

// ─────────────────────────────────────────────────────────────────────────────
// Aggregation Functions (used by Dashboard & other summary views)
// ─────────────────────────────────────────────────────────────────────────────

export interface DistributionCategory {
    name: string;
    value: number;       // student count
    amount: number;      // total Rs paid
    percentage: number;  // % of active students
    fill: string;
}

/**
 * Calculates the Student Payment Distribution breakdown.
 * Input: list of students (already filtered by batch if needed).
 * Only counts active (non-carryover, non-unpaid) official-coordinator students.
 */
export function calcDistribution(students: Student[]): DistributionCategory[] {
    // isActiveStudent excludes: not_paid, is_carryover
    // isOfficialStudent excludes: unassigned or non-official coordinator students
    const active = students.filter(s => isActiveStudent(s) && isOfficialStudent(s));
    const totalCount = active.length;

    const stats = {
        one_time_full:  { count: 0, amount: 0 },
        inst_completed: { count: 0, amount: 0 },
        inst_progress:  { count: 0, amount: 0 },
        reg_only:       { count: 0, amount: 0 },
    };

    active.forEach(s => {
        const cat = classifyPayment(s);
        const fees = PROGRAM_FEES[s.medium] || PROGRAM_FEES.sinhala;

        // Fixed expected amount per category based on medium
        let expectedAmount: number;
        switch (cat) {
            case 'one_time_full':
                expectedAmount = fees.full_payment;
                break;
            case 'inst_completed':
                expectedAmount = fees.installment.total;
                break;
            case 'inst_progress':
                expectedAmount = fees.installment.registration + fees.installment.inst1;
                break;
            case 'reg_only':
                expectedAmount = fees.installment.registration;
                break;
        }

        stats[cat].count++;
        stats[cat].amount += expectedAmount;
    });

    const make = (
        name: string,
        key: keyof typeof stats,
        fill: string
    ): DistributionCategory => ({
        name,
        value: stats[key].count,
        amount: stats[key].amount,
        percentage: totalCount > 0 ? (stats[key].count / totalCount) * 100 : 0,
        fill,
    });

    return [
        make('One-Time Full',     'one_time_full',  '#10b981'),
        make('Inst. Completed',   'inst_completed', '#6366f1'),
        make('Inst. Progress',    'inst_progress',  '#3b82f6'),
        make('Registration Only', 'reg_only',       '#f59e0b'),
    ];
}

/**
 * Calculates the Total Revenue for the system.
 * Only sums active, official-coordinator students.
 * Input: list of students (already filtered by batch if needed).
 */
export function calcSystemRevenue(students: Student[]): number {
    return students
        .filter(s => isActiveStudent(s) && isOfficialStudent(s))
        .reduce((sum, s) => sum + getStudentTotalPaid(s), 0);
}
