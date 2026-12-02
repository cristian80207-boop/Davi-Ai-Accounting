export type RoleId =
  | 'receptionist'
  | 'leasing_apm'
  | 'property_manager'
  | 'offsite_accounting';

export type AccountingMode =
  | 'HYBRID_ONSITE_OFFSITE'
  | 'ONSITE'
  | 'OFFSITE_ACCOUNTING';

export type DashboardTab =
  | 'invoices_sod'
  | 'ledger_rent'
  | 'hud4350_tax'
  | 'supervisor_gaap';

export type InvoiceStage =
  | 'NEEDS_RECEPTION_VERIFY'
  | 'NEEDS_PM_APPROVAL'
  | 'READY_FOR_CHECK'
  | 'CHECK_PROCESSED';

export interface AccountingRole {
  id: RoleId;
  roleTitle: string;
  shortLabel: string;
  locationType: string;
  userName: string;
  dutiesSummary: string;
  canScanVerify: boolean;
  canApprove: boolean;
  canProcessCheck: boolean;
  canSubmitTax: boolean;
  canConfigureSupervisor: boolean;
}

export interface LedgerEntry {
  id: string;
  date: string;
  property: string;
  unit: string;
  resident: string;
  program: string;
  category: string;
  description: string;
  tenantShare: number;
  subsidyShare: number;
  expenseAmount: number;
  gaapAccount: string;
  status: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  vendorName: string;
  property: string;
  unit: string;
  amount: number;
  dueDate: string;
  gaapAccount: string;
  stage: InvoiceStage;
  scannedByAgent: boolean;
  aiConfidence: string;
  verifiedByReceptionist: string | null;
  approvedByManager: string | null;
  checkNumber: string | null;
  notes: string;
}

export interface SupervisorRule {
  id: string;
  name: string;
  category: string;
  autonomousMode: boolean;
  description: string;
  thresholdRule: string;
}

export interface TaxSubmission {
  id: string;
  property: string;
  filingType: string;
  taxYear: string;
  agencyTarget: string;
  dueDate: string;
  grossRentAndSubsidy: number;
  allowableDeductions: number;
  taxableOrCreditBasis: number;
  status: 'IN_PREPARATION' | 'READY_FOR_MANAGER_SUBMIT' | 'SUBMITTED';
  filingRef: string | null;
  notes: string;
}

export interface SampleInvoicePreset {
  label: string;
  invoiceNumber: string;
  vendorName: string;
  property: string;
  unit: string;
  amount: number;
  dueDate: string;
  gaapAccount: string;
  notes: string;
}

export interface ToastNotice {
  message: string;
  tone: 'success' | 'warning';
}
