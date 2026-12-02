import type {
  AccountingRole,
  InvoiceItem,
  LedgerEntry,
  SampleInvoicePreset,
  SupervisorRule,
  TaxSubmission,
} from '../types/accounting';

export const PORTFOLIO_PROPERTIES = [
  'Sunridge Manor',
  'Meadowbrook Commons',
  'Highland Terrace',
] as const;

export const ACCOUNTING_ROLES: AccountingRole[] = [
  {
    id: 'receptionist',
    roleTitle: 'Receptionist',
    shortLabel: 'Receptionist',
    locationType: 'On-Site Front Desk',
    userName: 'Maya Lin',
    dutiesSummary:
      'Scan incoming invoices, verify AI-extracted vendor, amount, and GAAP coding details, and route into the approval queue.',
    canScanVerify: true,
    canApprove: false,
    canProcessCheck: false,
    canSubmitTax: false,
    canConfigureSupervisor: false,
  },
  {
    id: 'leasing_apm',
    roleTitle: 'Leasing / Assistant Property Manager',
    shortLabel: 'Leasing / Asst. PM',
    locationType: 'On-Site Leasing & Ops',
    userName: 'Devon Brooks',
    dutiesSummary:
      'Review verified invoices, validate property, unit, and lease context, and approve expenses for payment.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: false,
    canSubmitTax: false,
    canConfigureSupervisor: false,
  },
  {
    id: 'property_manager',
    roleTitle: 'Property Manager / Upper Management',
    shortLabel: 'Property Manager',
    locationType: 'Property & Executive Leadership',
    userName: 'Elena Vance-Sterling',
    dutiesSummary:
      'Final oversight of rent and expense records, process checks and disbursements, submit HUD 4350 tax filings, and manage GAAP workflows.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: true,
    canSubmitTax: true,
    canConfigureSupervisor: true,
  },
  {
    id: 'offsite_accounting',
    roleTitle: 'Offsite Accounting Specialist',
    shortLabel: 'Offsite Accounting',
    locationType: 'Offsite Accounting / Shared Services',
    userName: 'Marcus Sterling',
    dutiesSummary:
      'Remote GAAP ledger reconciliation, subsidy and rent tracking, multi-property audit trail, HUD 4350 review, and check run verification.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: true,
    canSubmitTax: true,
    canConfigureSupervisor: true,
  },
];

export const INITIAL_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'LED-8041',
    date: '2026-11-25',
    property: 'Sunridge Manor',
    unit: 'Unit 304',
    resident: 'Eleanor Vance',
    program: 'Section 8 PBRA',
    category: 'Subsidy / HAP Voucher',
    description: 'Monthly HUD / PBCA HAP subsidy disbursement',
    tenantShare: 315,
    subsidyShare: 985,
    expenseAmount: 0,
    gaapAccount: '4110 - HAP Subsidy Revenue',
    status: 'POSTED',
  },
  {
    id: 'LED-8042',
    date: '2026-11-25',
    property: 'Meadowbrook Commons',
    unit: 'Unit 118',
    resident: 'Marcus & Priya Nair',
    program: 'LIHTC / CHFA',
    category: 'Tenant Rent Collection',
    description: 'Online portal rent payment + utility allowance adjustment',
    tenantShare: 1180,
    subsidyShare: 0,
    expenseAmount: 0,
    gaapAccount: '4100 - Tenant Rental Income',
    status: 'POSTED',
  },
  {
    id: 'LED-8043',
    date: '2026-11-26',
    property: 'Highland Terrace',
    unit: 'Unit 412',
    resident: 'Camila Delgado',
    program: 'LIHTC 60% AMI',
    category: 'Compliance & Audit Fee',
    description: 'Pre-submission file verification & CHFA audit prep',
    tenantShare: 0,
    subsidyShare: 0,
    expenseAmount: 420,
    gaapAccount: '5320 - Compliance & Audit Expense',
    status: 'POSTED',
  },
  {
    id: 'LED-8044',
    date: '2026-11-27',
    property: 'Sunridge Manor',
    unit: 'Unit 205',
    resident: 'Arthur Pendelton',
    program: 'Section 8 PBRA',
    category: 'Tenant Rent Collection',
    description: 'Monthly resident TTP rent posted by AI Rent Agent',
    tenantShare: 410,
    subsidyShare: 840,
    expenseAmount: 0,
    gaapAccount: '4100 - Tenant Rental Income',
    status: 'POSTED',
  },
];

export const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: 'INV-501',
    invoiceNumber: 'APEX-99412',
    vendorName: 'Apex HVAC & Mechanical',
    property: 'Sunridge Manor',
    unit: 'Unit 304',
    amount: 1480.0,
    dueDate: '2026-12-05',
    gaapAccount: '5110 - Repairs & Maintenance (HVAC)',
    stage: 'NEEDS_RECEPTION_VERIFY',
    scannedByAgent: true,
    aiConfidence: '99.2%',
    verifiedByReceptionist: null,
    approvedByManager: null,
    checkNumber: null,
    notes:
      'Scanned emergency furnace blower motor invoice; awaiting receptionist data verification.',
  },
  {
    id: 'INV-502',
    invoiceNumber: 'CLN-77208',
    vendorName: 'Summit Turnover & Cleaning Co.',
    property: 'Meadowbrook Commons',
    unit: 'Unit 118',
    amount: 640.0,
    dueDate: '2026-12-02',
    gaapAccount: '5140 - Unit Turn & Make-Ready',
    stage: 'NEEDS_PM_APPROVAL',
    scannedByAgent: true,
    aiConfidence: '98.7%',
    verifiedByReceptionist: 'Maya Lin (Receptionist)',
    approvedByManager: null,
    checkNumber: null,
    notes:
      'Verified by receptionist; routed to Leasing / Assistant PM or PM for approval.',
  },
  {
    id: 'INV-503',
    invoiceNumber: 'UTIL-30914',
    vendorName: 'Front Range Municipal Water & Power',
    property: 'Highland Terrace',
    unit: 'Building Common',
    amount: 2390.5,
    dueDate: '2026-11-30',
    gaapAccount: '5200 - Utilities & Common Electric',
    stage: 'READY_FOR_CHECK',
    scannedByAgent: true,
    aiConfidence: '99.6%',
    verifiedByReceptionist: 'Maya Lin (Receptionist)',
    approvedByManager: 'Devon Brooks (Leasing / Assistant Property Manager)',
    checkNumber: null,
    notes:
      'Approved by Assistant Property Manager; ready for Property Manager or Offsite Accounting check processing.',
  },
  {
    id: 'INV-504',
    invoiceNumber: 'LND-44109',
    vendorName: 'Alpine Grounds & Snow Removal',
    property: 'Sunridge Manor',
    unit: 'Property Grounds',
    amount: 925.0,
    dueDate: '2026-11-22',
    gaapAccount: '5160 - Grounds & Snow Removal',
    stage: 'CHECK_PROCESSED',
    scannedByAgent: true,
    aiConfidence: '99.4%',
    verifiedByReceptionist: 'Maya Lin (Receptionist)',
    approvedByManager: 'Elena Vance-Sterling (Property Manager / Upper Management)',
    checkNumber: 'CHK-10482',
    notes: 'Check CHK-10482 issued and posted to GAAP expense ledger.',
  },
];

export const INITIAL_SUPERVISOR_RULES: SupervisorRule[] = [
  {
    id: 'GAAP-01',
    name: 'GAAP Accrual & Expense Coding Guardrail',
    category: 'GAAP Compliance',
    autonomousMode: true,
    description:
      'Automatically maps scanned invoices to chart-of-accounts codes, enforces invoice date/period matching, and blocks duplicate invoice numbers.',
    thresholdRule:
      'Zero duplicate invoice numbers allowed; period matched to service/invoice date.',
  },
  {
    id: 'GAAP-02',
    name: 'Separation of Duties Routing Workflow',
    category: 'Internal Controls (SOD)',
    autonomousMode: true,
    description:
      'Enforces sequential sign-off: Receptionist verifies scanned fields, Leasing or Assistant PM approves, and Property Manager or Offsite Accounting processes the check.',
    thresholdRule:
      'No single user can both approve and issue check on invoices over $500.',
  },
  {
    id: 'GAAP-03',
    name: 'Rent & HAP Subsidy Auto-Reconciliation',
    category: 'Rent & Revenue Records',
    autonomousMode: true,
    description:
      'Tracks resident rent payments and HUD/PBCA HAP disbursements against rent roll records to maintain complete financial audit trails.',
    thresholdRule:
      'Auto-post cleared rent/HAP batches; flag variances over $25 for accounting review.',
  },
  {
    id: 'GAAP-04',
    name: 'Offsite Accounting Sync & Check Batch Prep',
    category: 'Offsite Accounting',
    autonomousMode: true,
    description:
      'Keeps on-site managers and offsite accounting synchronized in real time with full check numbers, dates, and GAAP account balances.',
    thresholdRule:
      'Real-time ledger mirror across On-Site & Offsite Accounting roles.',
  },
];

export const INITIAL_4350_TAX_SUBMISSIONS: TaxSubmission[] = [
  {
    id: 'TAX-4350-2026-01',
    property: 'Sunridge Manor',
    filingType: 'HUD 4350.3 Annual Occupancy & Tax Credit Schedule',
    taxYear: '2026',
    agencyTarget: 'HUD / IRS Form 8609 & State Tax Credit Agency',
    dueDate: '2027-01-31',
    grossRentAndSubsidy: 124800,
    allowableDeductions: 18450,
    taxableOrCreditBasis: 106350,
    status: 'READY_FOR_MANAGER_SUBMIT',
    filingRef: null,
    notes:
      'Reconciled against HAP vouchers, utility allowances, and verified household certifications.',
  },
  {
    id: 'TAX-4350-2026-02',
    property: 'Meadowbrook Commons',
    filingType: 'HUD 4350.3 / LIHTC Annual Tax & Compliance Filing',
    taxYear: '2026',
    agencyTarget: 'CHFA / IRS Compliance Reporting',
    dueDate: '2027-02-15',
    grossRentAndSubsidy: 148200,
    allowableDeductions: 21300,
    taxableOrCreditBasis: 126900,
    status: 'IN_PREPARATION',
    filingRef: null,
    notes:
      'AI agent compiling unit income certifications and operating expense schedules.',
  },
  {
    id: 'TAX-4350-2026-03',
    property: 'Highland Terrace',
    filingType: 'HUD 4350.3 Annual Tax & Subsidy Reconciliation',
    taxYear: '2026',
    agencyTarget: 'HUD / IRS Reporting Portal',
    dueDate: '2027-01-31',
    grossRentAndSubsidy: 96400,
    allowableDeductions: 12900,
    taxableOrCreditBasis: 83500,
    status: 'SUBMITTED',
    filingRef: 'HUD4350-TAX-88412',
    notes:
      'Submitted by Property Manager / Upper Management and archived in financial records.',
  },
];

export const SAMPLE_SCANNABLE_INVOICES: SampleInvoicePreset[] = [
  {
    label: 'Plumbing Repair — Mile High Plumbing ($785.00)',
    invoiceNumber: 'MHP-66210',
    vendorName: 'Mile High Plumbing & Drain',
    property: 'Sunridge Manor',
    unit: 'Unit 212',
    amount: 785.0,
    dueDate: '2026-12-08',
    gaapAccount: '5120 - Repairs & Maintenance (Plumbing)',
    notes:
      'AI OCR extracted main line repair invoice; ready for receptionist verification.',
  },
  {
    label: 'Fire & Life Safety — Rocky Mountain Fire ($1,150.00)',
    invoiceNumber: 'RMF-51904',
    vendorName: 'Rocky Mountain Fire & Safety',
    property: 'Meadowbrook Commons',
    unit: 'Building A',
    amount: 1150.0,
    dueDate: '2026-12-10',
    gaapAccount: '5340 - Life Safety & Inspections',
    notes:
      'AI OCR extracted annual fire alarm & extinguisher inspection invoice.',
  },
  {
    label: 'Office Supplies — Staples Business ($245.75)',
    invoiceNumber: 'STB-88321',
    vendorName: 'Staples Business Advantage',
    property: 'Highland Terrace',
    unit: 'Leasing Office',
    amount: 245.75,
    dueDate: '2026-12-04',
    gaapAccount: '5410 - Administrative & Office Supplies',
    notes:
      'AI OCR extracted leasing office supplies invoice for receptionist verification.',
  },
];

export function formatCurrency(val: number | string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val) || 0);
}
