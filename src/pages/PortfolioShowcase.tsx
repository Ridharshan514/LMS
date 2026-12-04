import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, BookOpen, Calculator, Users, Lock, CheckCircle2, Clock } from 'lucide-react';
import { ROLE_ROUTES, useAuth } from '../components/AuthContext';
import { computeRecordingAccess } from '../lib/recordingAccess';
import { mergeExamAttempt, remainingExamSeconds } from '../lib/examAttempts';
import { authRetryDelay } from '../lib/authRetry';
import { getStudentTotalPaid, isActiveStudent } from '../lib/studentUtils';
import type { Student, UserRole } from '../types';

type PaymentStatus = Student['payment_status'];

const ROLE_META: Record<UserRole, { label: string; summary: string; capabilities: string[] }> = {
  student: {
    label: 'Student Portal',
    summary: 'Live class access, payment-gated recordings, course materials, and server-timed final examinations.',
    capabilities: [
      'Payment-tier & expiry-enforced session recording playback',
      'Safari-safe fullscreen player with theater fallback',
      'Atomic draft autosave, revision conflict protection, and repeat-safe exam submission',
      'Payment schedule & installment tracking',
    ],
  },
  admin: {
    label: 'Coordinator / Admin Portal',
    summary: 'Lead pipeline assignment, student enrollment, homework tracking, and certificate workflows.',
    capabilities: [
      'CRM lead assignment and personal lead follow-ups',
      'Student enrollment & payment verification',
      'Homework review and completion certificate management',
      'Standalone in-memory lead distribution utility',
    ],
  },
  manager: {
    label: 'Manager Portal',
    summary: 'Cohort lifecycle management, bulk student intake, course material distribution, and staff oversight.',
    capabilities: [
      'Cohort/batch scheduling and strict recording expiry controls',
      'Bulk CSV/Excel student intake onboarding',
      'Course material uploads and coordinator management',
      'Operational and intake performance reports',
    ],
  },
  accountant: {
    label: 'Accountant Portal',
    summary: 'Double-entry financial operations including ledgers, reconciliation, and cohort profitability.',
    capabilities: [
      'Invoices, receipts, expenses, and lecturer payouts',
      'Journal entries, trial balance, and bank reconciliation',
      'Aged receivables, intake analysis, and tax reporting',
      'Profit & Loss (overall and per-cohort), Balance Sheet, and Cash Flow statements',
    ],
  },
  super_admin: {
    label: 'Super Admin Portal',
    summary: 'System-wide governance, audit logs, accounting period locks, and cross-role oversight.',
    capabilities: [
      'Accounting period locks and audit log review',
      'Global financial, manager, coordinator, and student oversight',
      'System-wide announcements, schedules, and configuration',
      'Protected account linking and administrative controls',
    ],
  },
};

export default function PortfolioShowcase({ activeRole }: { activeRole: UserRole }) {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();

  // Interactive demo state exercising real production logic modules from src/lib/
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('inst1_paid');
  const [strictExpiry, setStrictExpiry] = useState<boolean>(true);
  const [expiredWindow, setExpiredWindow] = useState<boolean>(false);

  const recordingResult = useMemo(() => {
    const now = Date.parse('2026-10-19T04:00:00Z');
    return computeRecordingAccess({
      session: {
        id: 'demo-session-01',
        access_mode: 'inst1_or_above',
        recording_available_until: expiredWindow ? '2026-10-11T09:00:00Z' : '2026-10-26T18:30:00Z',
        student_recording_overrides: {},
      },
      studentKey: 'demo-student-01',
      student: { id: 'demo-student-01', payment_status: paymentStatus },
      batch: { status: 'active', strict_recording_expiry: strictExpiry },
      now,
    });
  }, [paymentStatus, strictExpiry, expiredWindow]);

  const demoStudent: Student = useMemo(
    () => ({
      id: 'demo-student-01',
      student_id: 'LMS/C01/1001',
      admission_number: 'LMS/C01/1001',
      full_name: 'Demo Student',
      email: 'student@example.com',
      role: 'student',
      phone: '+15550100001',
      medium: 'english',
      batch_id: 'cohort-01',
      coordinator_id: 'coord-adm-01',
      payment_plan: paymentStatus === 'full_paid' ? 'full_payment' : 'installment',
      payment_status: paymentStatus,
      registration_amount: paymentStatus === 'not_paid' ? 0 : 10000,
      inst1_amount: ['inst1_paid', 'inst2_paid', 'full_paid'].includes(paymentStatus) ? 20000 : 0,
      inst2_amount: ['inst2_paid', 'full_paid'].includes(paymentStatus) ? 20000 : 0,
      total_paid: 0,
      is_carryover: false,
    }),
    [paymentStatus]
  );

  const examDemo = useMemo(() => {
    const current = {
      id: 'attempt-1',
      exam_id: 'final-01',
      student_id: 'demo-student-01',
      score: 0,
      submitted_at: '2026-11-01T11:00:00Z',
      is_draft: true,
      revision: 12,
      answers: { q1: 'B', q2: 'A' },
    };
    const staleIncoming = { ...current, revision: 11, answers: { q1: 'A', q2: 'A' } };
    const merged = mergeExamAttempt([current], staleIncoming)[0];
    const remaining = remainingExamSeconds('2026-11-01T12:00:00+05:30', Date.parse('2026-11-01T10:30:00+05:30'));
    return { mergedRevision: merged.revision, q1Answer: merged.answers.q1, remainingMinutes: remaining / 60 };
  }, []);

  const retrySampleMs = useMemo(() => authRetryDelay('429 Too Many Requests', 2, 0.5), []);

  const handleRoleChange = (role: UserRole) => {
    switchRole(role);
    navigate(ROLE_ROUTES[role]);
  };

  const meta = ROLE_META[activeRole];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-900 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Student LMS</h1>
              <p className="text-xs text-gray-500">Portfolio Architecture &amp; Logic Showcase (Local Mock Mode)</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(ROLE_ROUTES) as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleChange(role)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeRole === role
                    ? 'bg-gray-900 text-white'
                    : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {ROLE_META[role].label.replace(' Portal', '')}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                <Shield className="h-3.5 w-3.5" /> Active Demo Role: {user.role}
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight">{meta.label}</h2>
              <p className="mt-1 max-w-3xl text-sm text-gray-600">{meta.summary}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
              <div className="font-semibold">Portfolio Security Notice</div>
              <p className="mt-0.5 max-w-xs">
                Production database migrations, RLS SQL, Edge Functions, and live credentials are intentionally excluded.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {meta.capabilities.map((cap) => (
              <div key={cap} className="flex items-start gap-2.5 rounded-xl border border-gray-100 bg-gray-50 p-3.5 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <Lock className="h-4 w-4" />
              Live Module Check: Recording Access &amp; Payment Policy
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Backed by <code>src/lib/recordingAccess.ts</code> and <code>src/lib/studentUtils.ts</code>.
            </p>

            <div className="mt-4 space-y-3 text-sm">
              <label className="block">
                <span className="text-xs font-medium text-gray-600">Simulated Payment Status</span>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="not_paid">not_paid</option>
                  <option value="reg_paid">reg_paid</option>
                  <option value="inst1_paid">inst1_paid</option>
                  <option value="inst2_paid">inst2_paid</option>
                  <option value="full_paid">full_paid</option>
                </select>
              </label>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    checked={strictExpiry}
                    onChange={(e) => setStrictExpiry(e.target.checked)}
                  />
                  Strict Cohort Expiry
                </label>
                <label className="flex items-center gap-2 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    checked={expiredWindow}
                    onChange={(e) => setExpiredWindow(e.target.checked)}
                  />
                  Recording Window Expired
                </label>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-gray-50 p-4 text-xs">
              <div>
                <div className="text-gray-500">Access Status</div>
                <div className="mt-1 font-semibold uppercase text-gray-900">{recordingResult.status}</div>
              </div>
              <div>
                <div className="text-gray-500">Decision Reason</div>
                <div className="mt-1 font-mono text-gray-900">{recordingResult.reason}</div>
              </div>
              <div>
                <div className="text-gray-500">Calculated Paid</div>
                <div className="mt-1 font-semibold text-gray-900">
                  {getStudentTotalPaid(demoStudent).toLocaleString()} ({isActiveStudent(demoStudent) ? 'Active' : 'Inactive'})
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
              <Clock className="h-4 w-4" />
              Live Module Check: Exam Reliability &amp; Auth Backoff
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Backed by <code>src/lib/examAttempts.ts</code> and <code>src/lib/authRetry.ts</code>.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="font-semibold text-gray-800">Stale Autosave Rejection</div>
                <p className="mt-1 text-gray-600">
                  Incoming revision <code>11</code> rejected in favor of revision <code>{examDemo.mergedRevision}</code>{' '}
                  (retained answer: <code>{examDemo.q1Answer}</code>).
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <div className="font-semibold text-gray-800">Server-Derived Exam Window</div>
                <p className="mt-1 text-gray-600">
                  Calculated remaining exam duration from UTC-normalized deadline: <code>{examDemo.remainingMinutes} min</code>.
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <div className="font-semibold text-gray-800">Shared-Network Login Backoff</div>
                <p className="mt-1 text-gray-600">
                  Retry delay on HTTP 429 (attempt #2): <code>{retrySampleMs ?? 0} ms</code> (invalid credentials fail immediately).
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <Users className="h-5 w-5 text-gray-700" />
            <h3 className="mt-3 text-sm font-semibold">5-Role RBAC Architecture</h3>
            <p className="mt-1 text-xs text-gray-600">
              Dedicated portals for Student, Coordinator/Admin, Manager, Accountant, and Super Admin with strict route and data boundaries.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <Calculator className="h-5 w-5 text-gray-700" />
            <h3 className="mt-3 text-sm font-semibold">Integrated Financial Engine</h3>
            <p className="mt-1 text-xs text-gray-600">
              Single-source payment classification feeding double-entry accounting, cohort P&amp;L, reconciliation, and aged receivables.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <Shield className="h-5 w-5 text-gray-700" />
            <h3 className="mt-3 text-sm font-semibold">Tested Reliability Primitives</h3>
            <p className="mt-1 text-xs text-gray-600">
              Vitest unit suites verify exam revision safety, adaptive polling, recording access parity, Safari fullscreen fallback, and CSV injection protection.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
