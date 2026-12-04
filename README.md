# Student LMS

A multi-role Learning Management System, CRM, and integrated accounting platform built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

> **Portfolio Repository Notice:** This public repository is an independent, sanitized portfolio showcase derived from a live production application. To protect active business operations, customer privacy, and production security, backend SQL migrations, Row-Level Security (RLS) definitions, serverless Edge Functions, and live credentials are intentionally excluded. The included source code demonstrates the core TypeScript domain models, reliability primitives, access-control rules, unit tests, and an interactive local mock-mode showcase.

---

## 1. Purpose and Problem Solved

Training academies running cohort-based live courses often juggle disconnected tools for student onboarding, Zoom class delivery, payment-gated recordings, timed final examinations, sales lead tracking, and financial accounting. This fragmentation causes:

- **Access mismatches** between what staff see in admin panels and what students can actually open or stream.
- **Exam reliability failures** under concurrent cohort logins, flaky connections, or browser refreshes.
- **Financial drift** when installment payments, cohort profitability, and double-entry ledgers live in separate spreadsheets.

**Student LMS** consolidates academic delivery, enrollment CRM, exam administration, and double-entry accounting into a single role-based web platform.

---

## 2. Key Features

- **Five Role-Based Portals (RBAC):** Dedicated interfaces and route boundaries for `student`, `admin` (coordinator), `manager`, `accountant`, and `super_admin`.
- **Reliable Final Examinations:** Server-derived exam deadlines, atomic draft autosaving, monotone revision merging (rejecting stale out-of-order saves or post-finalization drafts), and repeat-safe final submission with bounded retry.
- **Payment-Gated Live & Recorded Classes:** Tiered payment access (`not_paid` → `reg_paid` → `inst1_paid` → `inst2_paid` → `full_paid`), cohort strict-expiry windows, individual admin overrides/revocations, and Safari-compatible fullscreen playback with a theater-mode fallback.
- **Shared-Network Login Resilience:** Bounded, jittered exponential backoff for transient rate limits (e.g., an entire cohort signing in from the same venue/IP) while failing immediately on invalid credentials.
- **Cost-Aware Background Polling:** Adaptive exam polling that pauses in hidden tabs and outside active exam windows while preserving autosave and submission reliability.
- **Enrollment CRM & Operations:** Lead assignment, personal follow-up queues, bulk CSV/Excel student intake, and formula-injection-safe CSV exports.
- **Integrated Double-Entry Accounting:** Invoices, receipts, payment ledger, expenses, lecturer payouts, journal entries, bank reconciliation, aged receivables, cohort Profit & Loss, Balance Sheet, Cash Flow, and Super Admin period locks.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript 5, Vite 5, React Router v7, Tailwind CSS v4, Lucide React |
| **Testing** | Vitest 2 (unit & reliability tests) |
| **Linting & Quality** | ESLint 9, TypeScript ESLint, React Hooks ESLint plugin |
| **Production Backend (Private)** | Supabase (PostgreSQL, Auth, Row-Level Security, Storage, RPCs, Deno Edge Functions) |
| **Production Integrations (Private)** | Zoom API (live sessions & secure recording streaming), PDF/DOCX/XLSX/CSV document utilities |

---

## 4. System Architecture

The production platform separates client state, server-enforced database rules, and privileged serverless workflows:

```mermaid
flowchart LR
    subgraph Client["React + TypeScript SPA"]
        UI["Role-Based Portals\n(Student / Admin / Manager / Accountant / Super Admin)"]
        Lib["Core Domain Logic (src/lib)\nExam Merge · Recording Rules · Auth Retry · Polling · Payment Calc"]
        UI --> Lib
    end

    subgraph Backend["Supabase Platform (Private Production)"]
        Auth["Supabase Auth\n(JWT + Role Claims)"]
        PG["PostgreSQL + RLS\n(Atomic RPCs & Access Functions)"]
        Storage["Private Object Storage\n(Course Materials & Receipts)"]
        Edge["Deno Edge Functions\n(Zoom Stream · Student Auth · Bulk Import · Exam Parser)"]
    end

    subgraph External["External Services"]
        Zoom["Zoom API\n(Live Classes & Recordings)"]
    end

    UI -->|"HTTPS / JWT"| Auth
    UI -->|"RPC & Filtered Queries"| PG
    UI -->|"Signed URLs"| Storage
    UI -->|"Authenticated Requests"| Edge
    Edge -->|"Service / Verified Caller Client"| PG
    Edge -->|"OAuth / Server-to-Server"| Zoom
```

---

## 5. Project Directory Structure

```text
LMS/
├── index.html                        # Application entry HTML
├── package.json                      # Dependencies and scripts (dev, build, lint, test)
├── vite.config.ts                    # Vite + React + Tailwind v4 configuration
├── tsconfig.json                     # TypeScript project references
├── tsconfig.app.json                 # Strict application compiler configuration
├── tsconfig.node.json                # Node/tooling compiler configuration
├── eslint.config.js                  # ESLint flat configuration
├── .env.example                      # Safe placeholder environment variables
├── .gitignore                        # Excludes .env, node_modules, dist, logs
├── LICENSE                           # All Rights Reserved (portfolio view-only)
├── SECURITY.md                       # Security policy and redaction scope
├── CONTRIBUTING.md                   # Portfolio repository guidelines
└── src/
    ├── main.tsx                      # React root mount + Router + AuthProvider
    ├── App.tsx                       # Role-based route definitions
    ├── index.css                     # Tailwind v4 theme tokens and responsive utilities
    ├── components/
    │   └── AuthContext.tsx           # Local mock-mode RBAC provider for portfolio demo
    ├── pages/
    │   └── PortfolioShowcase.tsx     # Interactive demo exercising real src/lib modules
    ├── types/
    │   └── index.ts                  # Sanitized domain TypeScript interfaces
    └── lib/
        ├── authRetry.ts              # Bounded jittered login retry for shared networks
        ├── authRetry.test.ts
        ├── csv.ts                    # CSV export with spreadsheet formula-injection guard
        ├── constants.ts              # Sanitized placeholder fee tiers & demo coordinators
        ├── examAttempts.ts           # Monotone revision merge, deadline clamp & retry
        ├── examAttempts.test.ts
        ├── examPolling.ts            # Visibility- and window-aware polling scheduler
        ├── examPolling.test.ts
        ├── paymentAccess.ts          # Payment hierarchy & provisional session access
        ├── phone.ts                  # Phone normalization & validation helpers
        ├── phone.test.ts
        ├── recordingAccess.ts        # Deterministic recording access & expiry evaluation
        ├── recordingAccess.test.ts
        ├── recordingFullscreen.ts    # Capability-checked fullscreen + Safari theater fallback
        ├── recordingFullscreen.test.ts
        └── studentUtils.ts           # Single-source student payment & status calculations
```

---

## 6. Frontend Architecture

- **Strict TypeScript Domain Layer (`src/types/index.ts`):** Shared interfaces for users, cohorts/batches, sessions, students, payments, exam attempts, CRM sheets, and accounting records.
- **Pure, Testable Logic Modules (`src/lib/`):** Business-critical rules (exam attempt deduplication/merging, recording access parity, payment classification, auth backoff, polling intervals, fullscreen fallback, CSV escaping) are isolated as pure TypeScript modules independent of React components so they can be unit-tested deterministically.
- **Role-Based Routing (`src/App.tsx`, `src/components/AuthContext.tsx`):** Users are routed to isolated role prefixes (`/student/*`, `/admin/*`, `/manager/*`, `/accountant/*`, `/superadmin/*`). In this portfolio repository, `AuthContext` runs in local demonstration mode so reviewers can switch roles without requiring backend credentials.

---

## 7. Backend Architecture (Private Production Overview)

In production, backend responsibilities are split cleanly between PostgreSQL RPCs and Deno Edge Functions:

- **Atomic Exam RPCs:** Exam drafts and finalizations run inside locked server-side PostgreSQL functions using server-derived student identity and server timestamps, paired with a partial unique attempt index to prevent duplicate papers or client-side timer resets.
- **Single-Source Recording Access:** A PostgreSQL function evaluates payment tier, admin overrides/revocations, cohort strict-expiry mode, and extensions. Both the frontend display helper (`src/lib/recordingAccess.ts`) and the secure recording streaming endpoint mirror the same rule order.
- **Privileged Edge Functions:** Operations requiring elevated permissions—such as bulk student onboarding, protected student account relinking, exam question parsing, and Zoom recording streaming—execute in Deno Edge Functions using verified caller identity checks.

---

## 8. Database Architecture (Conceptual Overview)

The production relational schema in PostgreSQL is organized into five domain areas:

1. **Identity & RBAC:** User profiles, role assignments, and audit logs.
2. **Academic Delivery:** Cohorts/batches, scheduled sessions, course materials, recording extensions, and Q&A feedback.
3. **Examinations:** Exam definitions, questions, locked attempt records (with revision tracking), and staff monitoring views.
4. **CRM & Operations:** Lead intake records, coordinator assignments, calendars, and collaborative sheets.
5. **Accounting:** Invoices, receipts, payment ledgers, expenses, lecturer payouts, journal entries, and period locks.

Exact SQL migrations and RLS policies are kept private in the production repository.

---

## 9. Authentication and Role-Based Access Overview

- **Production Authentication:** Email/password authentication via Supabase Auth with session persistence, bounded timeout guards, cached profile recovery, and jittered retry (`src/lib/authRetry.ts`) for transient rate limits. Invalid credentials fail immediately without retrying.
- **Authorization:** Five distinct roles (`student`, `admin`, `manager`, `accountant`, `super_admin`) enforced at both the route level in React and the data level via PostgreSQL Row-Level Security and security-definer helpers.
- **Portfolio Demo Mode:** This repository replaces live Supabase Auth with an in-memory role switcher (`src/components/AuthContext.tsx`) so the showcase runs completely offline.

---

## 10. API Integrations and External Services

- **Zoom Integration (Production):** Server-to-server Zoom integration handles live class session links and authenticated recording streaming without exposing raw cloud recording URLs to unauthorized students.
- **Document Processing (Production):** Client- and server-side utilities support PDF/DOCX exam parsing, CSV/XLSX bulk intake imports, and PDF receipt/report generation.

---

## 11. Environment Variables and Configuration

See [`.env.example`](.env.example). No live environment variables are required to run the portfolio showcase or unit tests locally. If connecting a separate development Supabase instance in your own sandbox:

```env
VITE_SUPABASE_URL=https://your-dev-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-dev-supabase-anon-key
```

---

## 12. Local Installation

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone https://github.com/Ridharshan514/LMS.git
cd LMS
npm install
```

---

## 13. Local Development

Start the Vite development server in local mock mode:

```bash
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`). Use the top navigation buttons to switch between the five RBAC roles and interactively test the recording access, payment calculation, exam revision merge, and auth backoff modules.

---

## 14. Build and Testing

Run the unit test suite (Vitest):

```bash
npm test
```

Run ESLint:

```bash
npm run lint
```

Run TypeScript type-checking and production bundle build:

```bash
npm run build
```

---

## 15. Database Setup and Migrations

Because this portfolio repository runs in self-contained local mock mode and excludes production SQL migrations for security, **no database setup is required** to install, test, or run the application locally.

---

## 16. Security Considerations

- **No Production Secrets or Identifiers:** `.env`, Supabase project IDs, service role keys, and production URLs are excluded and blocked via `.gitignore`.
- **No PII or Proprietary Data:** All real staff names, emails, phone numbers, student records, batch codes, and commercial pricing have been removed or replaced with synthetic placeholders.
- **Reduced Attack Surface:** Exact database schemas, RLS policies, and Edge Function implementations remain in the private production repository to prevent white-box reconnaissance against the live application.
- **Defense-in-Depth in Included Code:** Includes CSV formula-injection neutralization (`src/lib/csv.ts`), monotone exam state merging (`src/lib/examAttempts.ts`), and strict access-rule evaluation (`src/lib/recordingAccess.ts`, `src/lib/paymentAccess.ts`).

See [`SECURITY.md`](SECURITY.md) for additional details.

---

## 17. Live Website & Screenshots

The live production URL is intentionally kept private to protect active business operations and student accounts. To inspect the interactive interface locally, run `npm run dev`.

---

## 18. Future Improvements

- End-to-end Playwright test coverage across all five role workflows in a dedicated staging environment.
- Expanded Storybook component documentation for the accounting and exam monitoring UI primitives.
- Automated accessibility (WCAG AA) checks integrated into the local development workflow.
