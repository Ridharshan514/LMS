export type UserRole = 'super_admin' | 'accountant' | 'admin' | 'student' | 'manager';

export interface User {
    id: string;
    email: string;
    role: UserRole;
    full_name: string;
}

export interface Batch {
    id: string;
    name: string;
    medium: 'sinhala' | 'english';
    status: 'upcoming' | 'active' | 'completed';
    start_date: string;
    end_date?: string;
    class_day: 'saturday' | 'sunday';
    manager_id: string;
    recording_expiry_days?: number;
    /** When true, recording expiry applies to full-paid students too (unless individually extended). */
    strict_recording_expiry?: boolean;
    created_at?: string;
}

export interface Student extends User {
    student_id: string;
    admission_number: string;
    password?: string;
    batch_id: string;
    payment_plan: 'full_payment' | 'installment';
    payment_status: 'not_paid' | 'reg_paid' | 'inst1_paid' | 'inst2_paid' | 'full_paid';
    medium: 'sinhala' | 'english';
    phone?: string;
    whatsapp?: string;

    registration_amount?: number;
    registration_date?: string;
    registration_mode?: string;

    inst1_amount?: number;
    inst1_date?: string;
    inst1_mode?: string;

    inst2_amount?: number;
    inst2_date?: string;
    inst2_mode?: string;

    total_paid?: number;
    total_fees?: number;
    total_outstanding?: number;
    coordinator_id?: string;
    enrolled_via_webinar?: string; // e.g. "1st webinar (2026.01.13)"
    access_status?: 'allowed' | 'restricted';
    provisional_session_ids?: string[];
    provisional_access_expiry?: string;
    is_carryover?: boolean;
    is_flagged?: boolean;
    flag_reason?: string;
}

export interface Session {
    id: string;
    batch_id: string;
    session_number: number;
    title: string;
    scheduled_at: string;
    status: 'scheduled' | 'open' | 'live' | 'completed' | 'cancelled';
    access_mode: 'open' | 'reg_or_above' | 'inst1_or_above' | 'full_only';
    zoom_id?: string;
    zoom_join_url?: string; // This will be the general meeting link (fallback)
    recording_url?: string;
    recording_passcode?: string;
    material_ids?: string[];
    quiz_ids?: string[];
    recording_available_until?: string;
    student_recording_overrides?: Record<string, string | null>;
    available_at?: string; // ISO date string for drip release
    available_until?: string; // ISO date string for drip expiry
    created_at?: string;
}

export interface CourseMaterial {
    id: string;
    title: string;
    file_type: string;
    file_name: string;
    file_data_b64?: string;
    category?: string;
    uploaded_by: string;
    uploaded_at: string;
}

export interface StudentSession {
    student_id: string;
    session_id: string;
    join_url: string;
    status: 'pending' | 'approved' | 'denied';
    attended_duration?: number;
    last_attended_at?: string;
}

export interface Payment {
    id: string;
    student_id: string;
    amount: number;
    payment_type: 'registration' | 'installment_1' | 'installment_2' | 'full_payment' | (string & {});
    date: string;
    recorded_by?: string;
}

export interface SessionProgress {
    student_id: string;
    session_id: string;
    watched_minutes: number;
    completed: boolean;
}

export interface Question {
    id: string;
    session_id: string;
    student_id: string;
    text: string;
    timestamp: string;
    replies: { id: string; author_id: string; text: string; timestamp: string }[];
}

export interface HomeworkSubmission {
    id: string;
    session_id: string;
    student_id: string;
    file_url: string;
    submitted_at: string;
    grade?: 'pass' | 'fail';
}

export interface AuditLog {
    id: string;
    user_id: string;
    user_name: string;
    action: string;
    details: string;
    timestamp: string;
    entity_type?: string;
    entity_id?: string;
    before_value?: string;
    after_value?: string;
}

export interface Announcement {
    id: string;
    title: string;
    content: string;
    author_name: string;
    timestamp: string;
    is_active: boolean;
}

export interface QuizQuestion {
    id: string;
    session_id?: string;
    question_text: string;
    options: { id: string; text: string }[];
    correct_option_id: string;
}

export type FinalExamQuestionType = 'mcq' | 'short_answer';

export interface FinalExamQuestion {
    id: string;
    type: FinalExamQuestionType;
    question_text: string;
    marks: number;
    options?: { id: string; text: string }[];
    correct_option_id?: string;
    keywords?: string[];
}

export interface QuizSubmission {
    id: string;
    session_id: string;
    student_id: string;
    score: number;
    total_questions: number;
    answers: Record<string, string>;
    submitted_at: string;
}

// ── NEW TYPES ─────────────────────────────────────────────────────────────────

export interface LockedPeriod {
    id: string;
    year: number;
    month: number;
    locked_by: string;
    locked_by_name: string;
    locked_at: string;
    unlocked_by?: string;
    unlocked_at?: string;
}

export interface TaxConfig {
    id: string;
    name: string;
    rate: number;
    applies_to: string;
    active: boolean;
    created_by: string;
    created_at: string;
    deadline_day?: number;
}

export interface BankTransaction {
    id: string;
    import_date: string;
    amount: number;
    description: string;
    status: 'unmatched' | 'matched' | 'manually_linked' | 'ignored';
    matched_student_id?: string;
    matched_student_name?: string;
    imported_at: string;
    batch_label?: string;
}

// General financial transactions (income / expense)
export interface FinancialTransaction {
    id: string;
    date: string;
    type: 'income' | 'expense';
    category: string;
    description: string;
    amount: number;
    payment_mode: string;
    reference?: string;
    attachment_id?: string;
    created_by: string;
    created_at: string;
    notes?: string;
    batch_ids?: string[];        // New: Link to one or more batches
}

// Invoices
export interface Invoice {
    id: string;
    invoice_number: string;
    client_name: string;
    client_email?: string;
    issue_date: string;
    due_date: string;
    line_items: InvoiceLineItem[];
    total: number;
    amount_paid: number;
    status: 'draft' | 'sent' | 'partial' | 'paid' | 'overdue';
    notes?: string;
    created_by: string;
    created_at: string;
    attachment_id?: string;
}

export interface InvoiceLineItem {
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate: number;
    total: number;
}

// Expenses
export interface Expense {
    id: string;
    date: string;
    category: string;
    vendor: string;
    description: string;
    amount: number;
    payment_mode: string;
    status: 'pending' | 'approved' | 'rejected';
    approved_by?: string;
    approved_at?: string;
    attachment_id?: string;
    created_by: string;
    created_at: string;
    batch_ids?: string[];        // New: Link to one or more batches
}


export interface DocumentAttachment {
    id: string;
    entity_type: 'payment' | 'journal' | 'transaction';
    entity_id: string;
    student_id?: string;
    filename: string;
    file_data_b64?: string;
    file_type: string;
    uploaded_by: string;
    uploaded_at: string;
}

export interface JournalEntry {
    id: string;
    date: string;
    description: string;
    debit_account: string;
    credit_account: string;
    amount: number;
    created_by: string;
    created_at: string;
    period_locked?: boolean;
    attachments?: string[];
}

export interface AccountantPermission {
    accountant_id: string;
    permission_key: string;
    granted: boolean;
}

export type AccountantPermissionKey =
    | 'can_access_finance'
    | 'can_manage_finance'
    | 'can_lock_periods'
    | 'can_export_reports'
    | 'can_bulk_import'
    | 'can_attach_documents'
    | 'can_create_journal_entries'
    | 'can_reconcile_banks'
    | 'can_manage_tax';

// ── Lecturer Payment System ──────────────────────────────────────
export interface Lecturer {
    id: string;
    name: string;
    module: string;
}

export interface LecturerPayment {
    id: string;
    lecturer_id: string;
    lecture_title: string;
    lecture_date: string;
    batch_ids?: string[];        // New: IDs of batches covered by this lecture
    amount: number;
    status: 'pending' | 'notified' | 'paid';
    notified_at?: string;
    paid_at?: string;
    notes?: string;
    proof_reference?: string;   // e.g. bank transfer / cheque reference
    proof_note?: string;         // accountant's note on payment release
    proof_file_url?: string;     // Base64 encoded file or URL of the receipt
}

export interface RecordingExtension {
    id: string;
    session_id: string;
    student_id: string;
    extended_until: string;
    granted_by: string;
    granted_at: string;
}

export interface MaterialDownload {
    id: string;
    material_id: string;
    student_id: string;
    timestamp: string;
}

export interface SessionFeedback {
    id: string;
    session_id: string;
    student_id: string;
    rating: number; // 1-5
    comment: string;
    timestamp: string;
}

// ── FINAL HUB TYPES ──────────────────────────────────────────────

export interface FinalExam {
    id: string;
    batch_id: string;
    title: string;
    description: string;
    duration_minutes: number;
    total_marks: number;
    passing_marks: number;
    questions: FinalExamQuestion[];
    is_active: boolean;
    require_fullscreen?: boolean;
    scheduled_start?: string | null;
    scheduled_end?: string | null;
    full_paid_only?: boolean;
    reliable_attempts?: boolean;
}

export interface FinalExamSubmission {
    id: string;
    exam_id: string;
    student_id: string;
    score: number;
    answers: Record<string, string>;
    submitted_at: string;
    feedback?: string;
    results_released?: boolean;
    auto_score?: number | null;
    manual_score?: number | null;
    exit_reasons?: { at: string; reason: string }[];
    is_draft?: boolean;
    started_at?: string | null;
    deadline_at?: string | null;
    revision?: number;
}

export interface ExamSupportMessage {
    id: string;
    exam_id: string;
    student_id: string;
    sender: 'student' | 'admin';
    sender_name?: string;
    message: string;
    created_at: string;
    is_read?: boolean;
}

export interface FinalAssignment {
    id: string;
    batch_id: string;
    title: string;
    description: string;
    deadline?: string;
    is_active: boolean;
}

export interface FinalAssignmentSubmission {
    id: string;
    assignment_id: string;
    student_id: string;
    file_url: string;
    submitted_at: string;
    grade?: number;
    feedback?: string;
}
// ── BATCH FINANCIAL & COMMISSION TYPES ────────────────────────────────

export interface BatchFinancials {
    batch_id: string;
    marketing_costs: number;
    hosting_costs: number;
    subscription_costs: number; // New: Subscription costs for this batch
    lecturer_costs: number; // Sum of lecturer payments for this batch
    other_costs: number;
}

export interface CommissionRelease {
    id: string;
    batch_id: string;
    coordinator_id: string;
    sinhala_count: number;
    english_count: number;
    total_amount: number;
    release_date: string;
    status: 'pending' | 'approved' | 'released';
    created_at: string;
}

export interface CoordinatorBatchAssignment {
    coordinator_id: string;
    batch_id: string;
    assigned_at: string;
}

export interface ReceiptSubmission {
    id: string;
    student_id: string;
    amount: number;
    payment_date: string;
    payment_type: 'registration' | 'installment_1' | 'installment_2' | 'full_payment' | (string & {});
    receipt_url: string; // Base64 image
    status: 'pending' | 'approved' | 'rejected';
    submitted_at: string;
    verified_by?: string; // User Name
    verified_at?: string;
    notes?: string;
}

export interface Notification {
    id: string;
    user_id?: string; // Target user (if specific)
    role?: 'manager' | 'accountant' | 'admin' | 'super_admin' | 'student'; // Target roles
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    link?: string;
    is_read: boolean;
    created_at: string;
}

export interface WebinarLead {
    id: string;
    batch_id?: string;
    date: string;
    total_leads: number;
    coordinator_leads: Record<string, number>;
    whatsapp_joined: number;
    whatsapp_didnt_join: number;
    zoom_participants: number;
    total_registered: number;
    webinar_reg: number;
    followup_reg: number;
    coordinator_sales: Record<string, number>;
    is_hotline: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface CRMSheet {
    id: string;
    title: string;
    owner_id: string;
    settings: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

export interface CRMSheetRow {
    id: string;
    sheet_id: string;
    row_index: number;
    data: Record<string, unknown>;
}

export interface CRMSheetShare {
    id: string;
    sheet_id: string;
    user_id: string;
    access_level: 'view' | 'edit';
    created_at: string;
}
