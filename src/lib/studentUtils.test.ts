import { describe, expect, it } from 'vitest';
import {
  calcDistribution,
  calcSystemRevenue,
  classifyPayment,
  getRegistrationFee,
  getStudentTotalPaid,
  isActiveStudent,
  isOfficialStudent,
} from './studentUtils';
import { COORDINATORS, PROGRAM_FEES } from './constants';
import type { Student } from '../types';

const OFFICIAL_COORD_ID = COORDINATORS[0].id;

const makeStudent = (overrides: Partial<Student> = {}): Student => ({
  id: 'stu-1',
  student_id: 'LMS/C01/1001',
  admission_number: 'LMS/C01/1001',
  email: 'student@example.com',
  full_name: 'Demo Student',
  role: 'student',
  batch_id: 'cohort-1',
  coordinator_id: OFFICIAL_COORD_ID,
  payment_plan: 'installment',
  payment_status: 'reg_paid',
  medium: 'english',
  registration_amount: 10000,
  inst1_amount: 0,
  inst2_amount: 0,
  is_carryover: false,
  ...overrides,
});

describe('studentUtils single-source payment calculations', () => {
  it('sums registration and installment payments accurately', () => {
    const s = makeStudent({ registration_amount: 10000, inst1_amount: 20000, inst2_amount: 20000 });
    expect(getStudentTotalPaid(s)).toBe(50000);
  });

  it('excludes unpaid and carryover students from active status', () => {
    expect(isActiveStudent(makeStudent({ payment_status: 'reg_paid', is_carryover: false }))).toBe(true);
    expect(isActiveStudent(makeStudent({ payment_status: 'not_paid', is_carryover: false }))).toBe(false);
    expect(isActiveStudent(makeStudent({ payment_status: 'full_paid', is_carryover: true }))).toBe(false);
  });

  it('identifies official-coordinator students accurately', () => {
    expect(isOfficialStudent(makeStudent({ coordinator_id: OFFICIAL_COORD_ID }))).toBe(true);
    expect(isOfficialStudent(makeStudent({ coordinator_id: 'unregistered-coord' }))).toBe(false);
    expect(isOfficialStudent(makeStudent({ coordinator_id: undefined }))).toBe(false);
  });

  it('classifies students into the four payment categories', () => {
    expect(classifyPayment(makeStudent({ payment_status: 'full_paid', inst1_amount: 0, inst2_amount: 0 }))).toBe('one_time_full');
    expect(classifyPayment(makeStudent({ payment_status: 'full_paid', inst1_amount: 20000, inst2_amount: 20000 }))).toBe('inst_completed');
    expect(classifyPayment(makeStudent({ payment_status: 'inst1_paid', inst1_amount: 20000 }))).toBe('inst_progress');
    expect(classifyPayment(makeStudent({ payment_status: 'reg_paid' }))).toBe('reg_only');
  });

  it('returns medium-specific registration fee', () => {
    expect(getRegistrationFee(makeStudent({ medium: 'english' }))).toBe(PROGRAM_FEES.english.installment.registration);
    expect(getRegistrationFee(makeStudent({ medium: 'sinhala' }))).toBe(PROGRAM_FEES.sinhala.installment.registration);
  });

  it('calculates distribution and system revenue using only active official students', () => {
    const students: Student[] = [
      makeStudent({ id: '1', payment_status: 'full_paid', registration_amount: 45000, inst1_amount: 0, inst2_amount: 0 }),
      makeStudent({ id: '2', payment_status: 'inst1_paid', registration_amount: 10000, inst1_amount: 20000, inst2_amount: 0 }),
      // Excluded: carryover
      makeStudent({ id: '3', payment_status: 'full_paid', registration_amount: 45000, is_carryover: true }),
      // Excluded: non-official coordinator
      makeStudent({ id: '4', payment_status: 'reg_paid', registration_amount: 10000, coordinator_id: 'external-coord' }),
    ];

    const dist = calcDistribution(students);
    expect(dist.find(d => d.name === 'One-Time Full')?.value).toBe(1);
    expect(dist.find(d => d.name === 'Inst. Progress')?.value).toBe(1);
    expect(dist.find(d => d.name === 'One-Time Full')?.percentage).toBe(50);
    expect(calcSystemRevenue(students)).toBe(75000);
  });
});
