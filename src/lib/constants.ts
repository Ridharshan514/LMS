import { User } from '../types';

/**
 * Sample fee tiers for local portfolio demonstration only.
 * Production pricing and coordinator records are excluded from this public repository.
 */
export const PROGRAM_FEES = {
    sinhala: {
        full_payment: 30000,
        installment: {
            registration: 5000,
            inst1: 15000,
            inst2: 15000,
            total: 35000,
        },
    },
    english: {
        full_payment: 45000,
        installment: {
            registration: 10000,
            inst1: 20000,
            inst2: 20000,
            total: 50000,
        },
    },
};

export const COORDINATORS: User[] = [
    { id: 'coord-super-01', email: 'superadmin@example.com', full_name: 'Alex Morgan', role: 'super_admin' },
    { id: 'coord-mgr-01', email: 'manager@example.com', full_name: 'Jordan Lee', role: 'manager' },
    { id: 'coord-adm-01', email: 'coordinator1@example.com', full_name: 'Samira Patel', role: 'admin' },
    { id: 'coord-adm-02', email: 'coordinator2@example.com', full_name: 'Daniel Brooks', role: 'admin' },
];
