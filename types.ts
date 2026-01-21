
export enum AppStep {
  LANDING = 0,
  INTAKE = 1,
  LIVENESS = 2,
  ADJUDICATION = 3,
  DECISION = 4
}

export interface UploadedFile {
  id: string;
  name: string;
  category: 'BILL' | 'POLICY';
  status: 'pending' | 'scanning' | 'ready';
  base64?: string;
  mimeType?: string;
}

export interface PatientDetails {
  dob: string;
  idNumber: string;
  address: string;
  phone: string;
}

export interface ClaimData {
  patientName: string;
  claimId: string;
  files: UploadedFile[];
  details: PatientDetails;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  source: 'System' | 'Gemini-3-Flash' | 'Gemini-3-Pro' | 'ClaimGuard-AI';
  action: string;
  details: any;
}

export interface Deduction {
  item_name: string;
  deducted_amount: number;
  policy_clause: string;
  reason: string;
}

export interface RejectionReasoning {
  primary_reason: 'WAITING_PERIOD' | 'EXCLUSION' | 'SUB_LIMIT_EXCEEDED' | 'FRAUD_SUSPECTED' | 'INCOMPLETE_DOCS' | 'NONE';
  customer_explanation: string;
  irdai_guideline_reference?: string;
}

export interface PolicyMetadata {
  plan_name: string;
  sum_insured: number;
  room_rent_limit: string;
  copay_percentage: number;
  major_exclusions: string[];
}

export interface AdjudicationResult {
  claim_id: string;
  status: 'APPROVED' | 'PARTIALLY_APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';
  claimed_amount: number;
  approved_amount: number;
  processing_time_seconds: number;
  fraud_risk_score: number; // 0-100
  deductions: Deduction[];
  rejection_reasoning?: RejectionReasoning;
  policySummary: string; // Kept for backward compat
  policy_metadata: PolicyMetadata;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETE' | 'FLAGGED';
  detail: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
