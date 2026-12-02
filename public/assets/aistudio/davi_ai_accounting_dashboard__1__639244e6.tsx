import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Receipt,
  Landmark,
  CheckCircle2,
  Clock,
  AlertCircle,
  Filter,
  PlusCircle,
  Download,
  Building2,
  Calculator,
  ArrowUpRight,
  CreditCard,
  Wallet,
  ScanLine,
  ShieldCheck,
  Bot,
  FileCheck2,
  UserCheck,
  Users,
  Briefcase,
  Sliders,
  Sparkles,
  ArrowRight,
  CheckSquare,
  FileSpreadsheet,
  ShieldAlert
} from 'lucide-react';

// Separation of Duties Roles (On-Site + Offsite Accounting Support)
const ACCOUNTING_ROLES = [
  {
    id: 'receptionist',
    roleTitle: 'Receptionist',
    locationType: 'On-Site Front Desk',
    userName: 'Maya Lin',
    dutiesSummary:
      'Scan incoming invoices, verify AI-extracted vendor/amount/coding details, and route into approval queue.',
    canScanVerify: true,
    canApprove: false,
    canProcessCheck: false,
    canConfigureSupervisor: false
  },
  {
    id: 'leasing_apm',
    roleTitle: 'Leasing / Assistant Property Manager',
    locationType: 'On-Site Leasing & Ops',
    userName: 'Devon Brooks',
    dutiesSummary:
      'Review verified invoices, validate property/unit/lease context, and approve expenses for payment.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: false,
    canConfigureSupervisor: false
  },
  {
    id: 'property_manager',
    roleTitle: 'Property Manager / Upper Management',
    locationType: 'Property & Executive Leadership',
    userName: 'Elena Vance-Sterling',
    dutiesSummary:
      'Final oversight of rent & expense records, process checks/disbursements, and manage AI Agent Supervisor GAAP workflows.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: true,
    canConfigureSupervisor: true
  },
  {
    id: 'offsite_accounting',
    roleTitle: 'Offsite Accounting Specialist',
    locationType: 'Offsite Accounting / Shared Services',
    userName: 'Marcus Sterling (Offsite)',
    dutiesSummary:
      'Remote GAAP ledger reconciliation, subsidy/HAP & rent tracking, multi-property audit trail, and check run verification.',
    canScanVerify: true,
    canApprove: true,
    canProcessCheck: true,
    canConfigureSupervisor: true
  }
];

// Initial property-level accounting & ledger dataset for ROLLERO Assets LLC / Davidson AI
const INITIAL_LEDGER_ENTRIES = [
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
    status: 'POSTED'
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
    status: 'POSTED'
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
    status: 'POSTED'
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
    status: 'POSTED'
  }
];

// Invoices flowing through Separation of Duties:
// Stage 1: 'NEEDS_RECEPTION_VERIFY' -> Stage 2: 'NEEDS_PM_APPROVAL' -> Stage 3: 'READY_FOR_CHECK' -> Stage 4: 'CHECK_PROCESSED'
const INITIAL_INVOICES = [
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
    notes: 'Scanned emergency furnace blower motor invoice; awaiting receptionist data verification.'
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
    notes: 'Verified by receptionist; routed to Leasing / Assistant PM or PM for approval.'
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
    approvedByManager: 'Devon Brooks (Asst. Property Mgr)',
    checkNumber: null,
    notes: 'Approved by Assistant Property Manager; ready for PM / Offsite Accounting check processing.'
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
    approvedByManager: 'Elena Vance-Sterling (PM)',
    checkNumber: 'CHK-10482',
    notes: 'Check CHK-10482 issued and posted to GAAP expense ledger.'
  }
];

const INITIAL_SUPERVISOR_RULES = [
  {
    id: 'GAAP-01',
    name: 'GAAP Accrual & Expense Coding Guardrail',
    category: 'GAAP Compliance',
    autonomousMode: true,
    description:
      'Automatically maps scanned invoices to chart-of-accounts codes, enforces invoice date/period matching, and blocks duplicate invoice numbers.',
    thresholdRule: 'Zero duplicate INV# allowed; period matched to service/invoice date.'
  },
  {
    id: 'GAAP-02',
    name: 'Separation of Duties Routing Workflow',
    category: 'Internal Controls (SOD)',
    autonomousMode: true,
    description:
      'Enforces sequential sign-off: Receptionist verifies scanned fields -> Leasing/Assistant PM approves -> Property Manager / Offsite Accounting processes check.',
    thresholdRule: 'No single user can both approve and issue check on invoices > $500.'
  },
  {
    id: 'GAAP-03',
    name: 'Rent & HAP Subsidy Auto-Reconciliation',
    category: 'Rent & Revenue Records',
    autonomousMode: true,
    description:
      'Tracks resident rent payments and HUD/PBCA HAP disbursements against rent roll records to maintain complete financial audit trails.',
    thresholdRule: 'Auto-post cleared rent/HAP batches; flag variances > $25 for accounting review.'
  },
  {
    id: 'GAAP-04',
    name: 'Offsite Accounting Sync & Check Batch Prep',
    category: 'Offsite Accounting',
    autonomousMode: true,
    description:
      'Keeps on-site managers and offsite accounting synchronized in real time with full check numbers, dates, and GAAP account balances.',
    thresholdRule: 'Real-time ledger mirror across On-Site & Offsite Accounting roles.'
  }
];

const INITIAL_4350_TAX_SUBMISSIONS = [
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
    notes: 'Reconciled against HAP vouchers, utility allowances, and verified household certifications.'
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
    notes: 'AI agent compiling unit income certifications and operating expense schedules.'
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
    notes: 'Submitted by Property Manager / Upper Management and archived in financial records.'
  }
];

const SAMPLE_SCANNABLE_INVOICES = [
  {
    label: 'Plumbing Repair Invoice — Mile High Plumbing ($785.00)',
    invoiceNumber: 'MHP-66210',
    vendorName: 'Mile High Plumbing & Drain',
    property: 'Sunridge Manor',
    unit: 'Unit 212',
    amount: 785.0,
    dueDate: '2026-12-08',
    gaapAccount: '5120 - Repairs & Maintenance (Plumbing)',
    notes: 'AI OCR extracted main line repair invoice; ready for receptionist verification.'
  },
  {
    label: 'Fire & Life Safety Inspection — Rocky Mountain Fire ($1,150.00)',
    invoiceNumber: 'RMF-51904',
    vendorName: 'Rocky Mountain Fire & Safety',
    property: 'Meadowbrook Commons',
    unit: 'Building A',
    amount: 1150.0,
    dueDate: '2026-12-10',
    gaapAccount: '5340 - Life Safety & Inspections',
    notes: 'AI OCR extracted annual fire alarm & extinguisher inspection invoice.'
  },
  {
    label: 'Office & Leasing Supplies — Staples Business ($245.75)',
    invoiceNumber: 'STB-88321',
    vendorName: 'Staples Business Advantage',
    property: 'Highland Terrace',
    unit: 'Leasing Office',
    amount: 245.75,
    dueDate: '2026-12-04',
    gaapAccount: '5410 - Administrative & Office Supplies',
    notes: 'AI OCR extracted leasing office supplies invoice for receptionist verification.'
  }
];

function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(val) || 0);
}

export default function App() {
  // Active Role & Offsite/On-Site Context
  const [currentRole, setCurrentRole] = useState(ACCOUNTING_ROLES[0]); // Start with Receptionist or easily switch to Leasing/APM, PM, or Offsite Accounting
  const [accountingMode, setAccountingMode] = useState('HYBRID_ONSITE_OFFSITE'); // 'ONSITE' | 'OFFSITE_ACCOUNTING' | 'HYBRID_ONSITE_OFFSITE'
  // Main Navigation Tabs: 'invoices_sod' | 'ledger_rent' | 'hud4350_tax' | 'supervisor_gaap'
  const [activeTab, setActiveTab] = useState('invoices_sod');

  // Ledger, Invoice, HUD 4350 Tax & Supervisor State
  const [ledgerEntries, setLedgerEntries] = useState(INITIAL_LEDGER_ENTRIES);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [taxSubmissions, setTaxSubmissions] = useState(INITIAL_4350_TAX_SUBMISSIONS);
  const [supervisorRules, setSupervisorRules] = useState(INITIAL_SUPERVISOR_RULES);

  // Filters & Scanner State
  const [propertyFilter, setPropertyFilter] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [scanForm, setScanForm] = useState({
    invoiceNumber: SAMPLE_SCANNABLE_INVOICES[0].invoiceNumber,
    vendorName: SAMPLE_SCANNABLE_INVOICES[0].vendorName,
    property: SAMPLE_SCANNABLE_INVOICES[0].property,
    unit: SAMPLE_SCANNABLE_INVOICES[0].unit,
    amount: SAMPLE_SCANNABLE_INVOICES[0].amount,
    dueDate: SAMPLE_SCANNABLE_INVOICES[0].dueDate,
    gaapAccount: SAMPLE_SCANNABLE_INVOICES[0].gaapAccount,
    notes: SAMPLE_SCANNABLE_INVOICES[0].notes
  });
  const [isScanning, setIsScanning] = useState(false);

  // New Supervisor Workflow Builder State
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState('GAAP Compliance');
  const [newRuleThreshold, setNewRuleThreshold] = useState('');
  const [newRuleDescription, setNewRuleDescription] = useState('');

  const [toast, setToast] = useState(null);

  const notify = (message, tone = 'success') => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3800);
  };

  // Financial Metrics (Rent, Subsidies, Expenses, Open AP)
  const metrics = useMemo(() => {
    const rentCollected = ledgerEntries.reduce(
      (sum, e) => sum + (Number(e.tenantShare) || 0) + (Number(e.subsidyShare) || 0),
      0
    );
    const tenantRentOnly = ledgerEntries.reduce(
      (sum, e) => sum + (Number(e.tenantShare) || 0),
      0
    );
    const subsidyOnly = ledgerEntries.reduce(
      (sum, e) => sum + (Number(e.subsidyShare) || 0),
      0
    );
    const recordedExpenses =
      ledgerEntries.reduce((sum, e) => sum + (Number(e.expenseAmount) || 0), 0) +
      invoices
        .filter((inv) => inv.stage === 'CHECK_PROCESSED')
        .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

    const openInvoicesTotal = invoices
      .filter((inv) => inv.stage !== 'CHECK_PROCESSED')
      .reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);

    const netOperatingRecord = rentCollected - recordedExpenses;

    return {
      rentCollected,
      tenantRentOnly,
      subsidyOnly,
      recordedExpenses,
      openInvoicesTotal,
      netOperatingRecord
    };
  }, [ledgerEntries, invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (propertyFilter !== 'ALL' && inv.property !== propertyFilter) return false;
      if (stageFilter !== 'ALL' && inv.stage !== stageFilter) return false;
      return true;
    });
  }, [invoices, propertyFilter, stageFilter]);

  const filteredLedger = useMemo(() => {
    if (propertyFilter === 'ALL') return ledgerEntries;
    return ledgerEntries.filter((e) => e.property === propertyFilter);
  }, [ledgerEntries, propertyFilter]);

  const filteredTaxSubmissions = useMemo(() => {
    if (propertyFilter === 'ALL') return taxSubmissions;
    return taxSubmissions.filter((t) => t.property === propertyFilter);
  }, [taxSubmissions, propertyFilter]);

  // Manager / Upper Management HUD 4350 Tax Submission handler
  const handleSubmit4350TaxFiling = (filingId) => {
    if (!currentRole.canProcessCheck && !currentRole.canConfigureSupervisor) {
      notify(
        'Switch to Property Manager / Upper Management or Offsite Accounting to submit HUD 4350 tax filings.',
        'warning'
      );
      return;
    }

    const generatedRef = `HUD4350-TAX-${Math.floor(10000 + Math.random() * 89999)}`;
    let submittedRecord = null;

    setTaxSubmissions((prev) =>
      prev.map((item) => {
        if (item.id !== filingId) return item;
        const updated = {
          ...item,
          status: 'SUBMITTED',
          filingRef: generatedRef,
          notes: `Submitted by ${currentRole.userName} (${currentRole.roleTitle}) on 2026-11-27 • Ref ${generatedRef}.`
        };
        submittedRecord = updated;
        return updated;
      })
    );

    if (submittedRecord) {
      setLedgerEntries((prev) => [
        {
          id: `LED-${Math.floor(8200 + Math.random() * 799)}`,
          date: '2026-11-27',
          property: submittedRecord.property,
          unit: 'Property Tax / 4350',
          resident: submittedRecord.agencyTarget,
          program: 'HUD 4350.3 Tax Filing',
          category: '4350 Tax Submission',
          description: `${submittedRecord.filingType} submitted (${generatedRef})`,
          tenantShare: 0,
          subsidyShare: 0,
          expenseAmount: 0,
          gaapAccount: '2150 - Tax & Regulatory Filing Record',
          status: `FILED (${generatedRef})`
        },
        ...prev
      ]);
    }

    notify(`Submitted HUD 4350 tax filing ${filingId} (${generatedRef}) and logged in financial records.`, 'success');
  };

  const handleLoadSampleInvoice = (idx) => {
    setSelectedSampleIdx(idx);
    const sample = SAMPLE_SCANNABLE_INVOICES[idx];
    setScanForm({
      invoiceNumber: sample.invoiceNumber,
      vendorName: sample.vendorName,
      property: sample.property,
      unit: sample.unit,
      amount: sample.amount,
      dueDate: sample.dueDate,
      gaapAccount: sample.gaapAccount,
      notes: sample.notes
    });
  };

  // AI Agent scans invoice, extracts amount/vendor/coding, updates accounting records, and puts in Receptionist verification queue
  const handleScanAndAutoUpdate = (e) => {
    e.preventDefault();
    if (!scanForm.vendorName.trim() || Number(scanForm.amount) <= 0) {
      notify('Enter a valid vendor and invoice amount to scan.', 'warning');
      return;
    }

    setIsScanning(true);
    setTimeout(() => {
      const numericAmount = Number(scanForm.amount);
      const newInvId = `INV-${Math.floor(505 + Math.random() * 490)}`;
      const newInv = {
        id: newInvId,
        invoiceNumber: scanForm.invoiceNumber.trim() || `SCAN-${Date.now().toString().slice(-5)}`,
        vendorName: scanForm.vendorName.trim(),
        property: scanForm.property,
        unit: scanForm.unit.trim() || 'Property Wide',
        amount: numericAmount,
        dueDate: scanForm.dueDate || '2026-12-10',
        gaapAccount: scanForm.gaapAccount,
        stage: 'NEEDS_RECEPTION_VERIFY',
        scannedByAgent: true,
        aiConfidence: '99.1%',
        verifiedByReceptionist: null,
        approvedByManager: null,
        checkNumber: null,
        notes:
          scanForm.notes.trim() ||
          'AI Agent scanned invoice, populated amount & GAAP code, and queued for Receptionist verification.'
      };

      const pendingLedgerEntry = {
        id: `LED-${Math.floor(8050 + Math.random() * 900)}`,
        date: '2026-11-27',
        property: newInv.property,
        unit: newInv.unit,
        resident: newInv.vendorName,
        program: 'GAAP AP Accrual',
        category: 'Scanned Vendor Invoice',
        description: `AI scanned ${newInv.invoiceNumber} (${formatCurrency(numericAmount)}) — pending SOD sign-off`,
        tenantShare: 0,
        subsidyShare: 0,
        expenseAmount: numericAmount,
        gaapAccount: newInv.gaapAccount,
        status: 'PENDING_SOD'
      };

      setInvoices((prev) => [newInv, ...prev]);
      setLedgerEntries((prev) => [pendingLedgerEntry, ...prev]);
      setIsScanning(false);
      notify(
        `AI Agent scanned ${newInv.invoiceNumber} (${formatCurrency(numericAmount)}), updated accounting records, and routed to Receptionist for verification.`,
        'success'
      );
    }, 450);
  };

  // Step 1 SOD: Receptionist verifies scanned details and routes to Leasing / Assistant PM
  const handleReceptionistVerify = (invId) => {
    if (!currentRole.canScanVerify) {
      notify('Current role cannot verify scanned invoices.', 'warning');
      return;
    }
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              stage: 'NEEDS_PM_APPROVAL',
              verifiedByReceptionist: `${currentRole.userName} (${currentRole.roleTitle})`,
              notes:
                'Verified by Receptionist; routed to Leasing / Assistant Property Manager for approval.'
            }
          : inv
      )
    );
    notify(`Verified invoice ${invId} and chased/routed to Leasing / Assistant PM for approval.`, 'success');
  };

  // Step 2 SOD: Leasing / Assistant Property Manager (or PM / Offsite Accounting) approves invoice for check processing
  const handleManagerApprove = (invId) => {
    if (!currentRole.canApprove) {
      notify('Switch to Leasing / Assistant PM, Property Manager, or Offsite Accounting to approve.', 'warning');
      return;
    }
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              stage: 'READY_FOR_CHECK',
              verifiedByReceptionist:
                inv.verifiedByReceptionist || 'Receptionist Verified (AI Fast-Track)',
              approvedByManager: `${currentRole.userName} (${currentRole.roleTitle})`,
              notes: 'Approved for payment; queued to process check.'
            }
          : inv
      )
    );
    notify(`Approved invoice ${invId} and routed to check processing.`, 'success');
  };

  // Step 3 SOD: Property Manager / Upper Management / Offsite Accounting processes check
  const handleProcessCheck = (invId) => {
    if (!currentRole.canProcessCheck) {
      notify(
        'Only Property Manager / Upper Management or Offsite Accounting can process checks.',
        'warning'
      );
      return;
    }
    const generatedCheck = `CHK-${Math.floor(10490 + Math.random() * 900)}`;
    let processedInv = null;

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invId) return inv;
        const updated = {
          ...inv,
          stage: 'CHECK_PROCESSED',
          approvedByManager: inv.approvedByManager || `${currentRole.userName} (${currentRole.roleTitle})`,
          checkNumber: generatedCheck,
          notes: `Check ${generatedCheck} processed by ${currentRole.roleTitle} and posted to financial records.`
        };
        processedInv = updated;
        return updated;
      })
    );

    if (processedInv) {
      setLedgerEntries((prev) => [
        {
          id: `LED-${Math.floor(8100 + Math.random() * 899)}`,
          date: '2026-11-27',
          property: processedInv.property,
          unit: processedInv.unit,
          resident: processedInv.vendorName,
          program: 'GAAP Check Disbursement',
          category: 'Check Processed',
          description: `Check ${generatedCheck} issued for ${processedInv.invoiceNumber} (${processedInv.gaapAccount})`,
          tenantShare: 0,
          subsidyShare: 0,
          expenseAmount: 0,
          gaapAccount: processedInv.gaapAccount,
          status: `PAID (${generatedCheck})`
        },
        ...prev
      ]);
    }

    notify(`Processed check ${generatedCheck} for invoice ${invId} and updated financial records.`, 'success');
  };

  const toggleSupervisorRule = (ruleId) => {
    if (!currentRole.canConfigureSupervisor) {
      notify(
        'Only Property Manager / Upper Management or Offsite Accounting can modify AI Agent Supervisor rules.',
        'warning'
      );
      return;
    }
    setSupervisorRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, autonomousMode: !r.autonomousMode } : r))
    );
  };

  const handleCreateSupervisorRule = (e) => {
    e.preventDefault();
    if (!currentRole.canConfigureSupervisor) {
      notify(
        'Switch to Property Manager / Upper Management or Offsite Accounting to create AI Agent Supervisor workflows.',
        'warning'
      );
      return;
    }
    if (!newRuleName.trim()) return;

    const created = {
      id: `GAAP-${Math.floor(10 + Math.random() * 89)}`,
      name: newRuleName.trim(),
      category: newRuleCategory,
      autonomousMode: true,
      description:
        newRuleDescription.trim() ||
        'Autonomous AI accounting workflow enforcing GAAP records, rent/expense tracking, and separation of duties.',
      thresholdRule:
        newRuleThreshold.trim() || 'Enforced automatically by DAVI AI Accounting Supervisor.'
    };

    setSupervisorRules((prev) => [created, ...prev]);
    setNewRuleName('');
    setNewRuleThreshold('');
    setNewRuleDescription('');
    notify(`Created autonomous GAAP workflow "${created.name}".`, 'success');
  };

  const getStagePill = (stage) => {
    switch (stage) {
      case 'NEEDS_RECEPTION_VERIFY':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <ScanLine className="w-3.5 h-3.5" />
            1. Receptionist Verify
          </span>
        );
      case 'NEEDS_PM_APPROVAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200">
            <Clock className="w-3.5 h-3.5" />
            2. Leasing / Asst. PM Approval
          </span>
        );
      case 'READY_FOR_CHECK':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
            <CheckSquare className="w-3.5 h-3.5" />
            3. Ready to Process Check
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            4. Check Processed
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans pb-14">
      {/* Top Bar */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] truncate">
                  DAVI AI Portfolio Manager — Accounting Dashboard
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-[#E2E8F0]">
                  ROLLERO Assets LLC / Davidson AI
                </span>
              </div>
              <p className="text-xs text-[#475569] truncate">
                Separation of Duties • AI Invoice Scanning • Rent & Expense Records • GAAP AI Supervisor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={accountingMode}
              onChange={(e) => {
                setAccountingMode(e.target.value);
                if (e.target.value === 'OFFSITE_ACCOUNTING') {
                  setCurrentRole(ACCOUNTING_ROLES[3]);
                }
                notify('Updated accounting operations mode.', 'success');
              }}
              className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#0F172A]"
            >
              <option value="HYBRID_ONSITE_OFFSITE">On-Site + Offsite Accounting</option>
              <option value="ONSITE">On-Site Property Accounting</option>
              <option value="OFFSITE_ACCOUNTING">Offsite Accounting Team</option>
            </select>
          </div>
        </div>

        {/* Separation of Duties Role Switcher */}
        <div className="bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 font-bold text-[#475569] mr-1">
                <Users className="w-3.5 h-3.5 text-emerald-700" />
                Active Accounting Role:
              </span>
              {ACCOUNTING_ROLES.map((r) => {
                const active = currentRole.id === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setCurrentRole(r);
                      notify(`Switched to ${r.roleTitle} (${r.locationType}).`, 'success');
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold border transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    {r.roleTitle}
                  </button>
                );
              })}
            </div>

            <div className="text-[#475569]">
              <strong className="text-[#0F172A]">{currentRole.userName}</strong> •{' '}
              <span>{currentRole.locationType}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            className={`rounded-lg border px-4 py-3 text-sm font-medium flex items-center justify-between ${
              toast.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-xs underline ml-3">
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Active Role Separation of Duties Banner */}
        <section className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                <UserCheck className="w-3.5 h-3.5" />
                {currentRole.roleTitle}
              </span>
              <span className="font-semibold text-[#475569]">{currentRole.locationType}</span>
            </div>
            <p className="text-[#475569]">{currentRole.dutiesSummary}</p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <span
              className={`px-2.5 py-1 rounded font-semibold border ${
                currentRole.canScanVerify
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              Scan & Verify
            </span>
            <span
              className={`px-2.5 py-1 rounded font-semibold border ${
                currentRole.canApprove
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              Approve Invoice
            </span>
            <span
              className={`px-2.5 py-1 rounded font-semibold border ${
                currentRole.canProcessCheck
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            >
              Process Check
            </span>
          </div>
        </section>

        {/* Financial KPI Cards (Rent, Subsidies, Expenses, Open AP) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Rent & Subsidy Recorded
              </span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mt-2">
              {formatCurrency(metrics.rentCollected)}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Rent: {formatCurrency(metrics.tenantRentOnly)} • HAP: {formatCurrency(metrics.subsidyOnly)}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Recorded Expenses
              </span>
              <Receipt className="w-4 h-4 text-slate-700" />
            </div>
            <p className="text-2xl font-bold text-[#0F172A] mt-2">
              {formatCurrency(metrics.recordedExpenses)}
            </p>
            <p className="text-xs text-[#64748B] mt-1">GAAP ledger & issued checks</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                In-Flight SOD Invoices
              </span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-700 mt-2">
              {formatCurrency(metrics.openInvoicesTotal)}
            </p>
            <p className="text-xs text-[#64748B] mt-1">Verify → Approve → Process Check</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Net Financial Record Balance
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-700 mt-2">
              {formatCurrency(metrics.netOperatingRecord)}
            </p>
            <p className="text-xs text-[#64748B] mt-1">Rent & subsidy less recorded expenses</p>
          </div>
        </section>

        {/* Tabs & Property Filter */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] px-4 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap gap-2 sm:gap-6">
            <button
              onClick={() => setActiveTab('invoices_sod')}
              className={`py-2.5 px-1 border-b-2 text-sm font-semibold transition-colors ${
                activeTab === 'invoices_sod'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              AI Invoice Scan & Separation of Duties
            </button>

            <button
              onClick={() => setActiveTab('ledger_rent')}
              className={`py-2.5 px-1 border-b-2 text-sm font-semibold transition-colors ${
                activeTab === 'ledger_rent'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Rent & Expense Financial Records ({filteredLedger.length})
            </button>

            <button
              onClick={() => setActiveTab('hud4350_tax')}
              className={`py-2.5 px-1 border-b-2 text-sm font-semibold transition-colors ${
                activeTab === 'hud4350_tax'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              HUD 4350 Tax Submission ({filteredTaxSubmissions.length})
            </button>

            <button
              onClick={() => setActiveTab('supervisor_gaap')}
              className={`py-2.5 px-1 border-b-2 text-sm font-semibold transition-colors ${
                activeTab === 'supervisor_gaap'
                  ? 'border-emerald-600 text-emerald-700'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              AI Agent Supervisor & GAAP Workflows
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#64748B]" />
            <select
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-semibold text-[#0F172A]"
            >
              <option value="ALL">All Properties</option>
              <option value="Sunridge Manor">Sunridge Manor</option>
              <option value="Meadowbrook Commons">Meadowbrook Commons</option>
              <option value="Highland Terrace">Highland Terrace</option>
            </select>
          </div>
        </div>

        {/* TAB 1: AI INVOICE SCANNER & SEPARATION OF DUTIES QUEUE */}
        {activeTab === 'invoices_sod' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 5 Cols: Scan Invoice & AI Auto-Update Accounting */}
            <form
              onSubmit={handleScanAndAutoUpdate}
              className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3.5 text-xs"
            >
              <div className="pb-3 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <ScanLine className="w-4 h-4 text-emerald-700" />
                  <h2 className="text-base font-bold text-[#0F172A]">
                    AI Invoice Scanner & Auto-Update
                  </h2>
                </div>
                <p className="text-[#64748B] mt-1">
                  Scan an invoice and the AI agent automatically extracts the invoice and amount, updates accounting records, and routes it to the Receptionist to verify.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Quick Load Sample Scanned Invoice
                </label>
                <select
                  value={selectedSampleIdx}
                  onChange={(e) => handleLoadSampleInvoice(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#0F172A]"
                >
                  {SAMPLE_SCANNABLE_INVOICES.map((s, i) => (
                    <option key={s.invoiceNumber} value={i}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">
                    AI Extracted Invoice #
                  </label>
                  <input
                    type="text"
                    value={scanForm.invoiceNumber}
                    onChange={(e) => setScanForm({ ...scanForm, invoiceNumber: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">
                    AI Extracted Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={scanForm.amount}
                    onChange={(e) => setScanForm({ ...scanForm, amount: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">Vendor Name</label>
                <input
                  type="text"
                  value={scanForm.vendorName}
                  onChange={(e) => setScanForm({ ...scanForm, vendorName: e.target.value })}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">Property</label>
                  <select
                    value={scanForm.property}
                    onChange={(e) => setScanForm({ ...scanForm, property: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
                  >
                    <option value="Sunridge Manor">Sunridge Manor</option>
                    <option value="Meadowbrook Commons">Meadowbrook Commons</option>
                    <option value="Highland Terrace">Highland Terrace</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">GAAP Account</label>
                  <input
                    type="text"
                    value={scanForm.gaapAccount}
                    onChange={(e) => setScanForm({ ...scanForm, gaapAccount: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isScanning}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isScanning
                    ? 'AI Agent Scanning & Updating Accounting...'
                    : 'Scan Invoice & Auto-Update Accounting'}
                </span>
              </button>
            </form>

            {/* Right 7 Cols: Separation of Duties Queue (Receptionist -> Leasing/Asst PM -> PM/Offsite Check) */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Separation of Duties Invoice & Check Queue
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Receptionist verifies -&gt; Leasing / Assistant PM approves -&gt; Property Manager or Offsite Accounting processes check.
                  </p>
                </div>
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                >
                  <option value="ALL">All SOD Stages</option>
                  <option value="NEEDS_RECEPTION_VERIFY">1. Receptionist Verify</option>
                  <option value="NEEDS_PM_APPROVAL">2. Leasing / Asst. PM Approval</option>
                  <option value="READY_FOR_CHECK">3. Ready to Process Check</option>
                  <option value="CHECK_PROCESSED">4. Check Processed</option>
                </select>
              </div>

              <div className="space-y-3">
                {filteredInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#0F172A]">
                          {inv.id} • {inv.invoiceNumber}
                        </span>
                        {getStagePill(inv.stage)}
                        {inv.checkNumber && (
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                            {inv.checkNumber}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-bold text-[#0F172A]">
                        {formatCurrency(inv.amount)}
                      </span>
                    </div>

                    <p className="font-bold text-sm text-[#0F172A]">
                      {inv.vendorName} — {inv.property} ({inv.unit})
                    </p>
                    <p className="text-[#475569]">
                      GAAP Code: <strong className="text-[#0F172A]">{inv.gaapAccount}</strong> • Due:{' '}
                      <strong>{inv.dueDate}</strong> • AI OCR Confidence:{' '}
                      <strong className="text-emerald-700">{inv.aiConfidence}</strong>
                    </p>
                    <p className="text-[#475569] bg-white border border-[#E2E8F0] rounded-lg p-2.5">
                      {inv.notes}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="text-[11px] text-[#64748B]">
                        {inv.verifiedByReceptionist && (
                          <span className="mr-3">Verified: {inv.verifiedByReceptionist}</span>
                        )}
                        {inv.approvedByManager && (
                          <span>Approved: {inv.approvedByManager}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {inv.stage === 'NEEDS_RECEPTION_VERIFY' && (
                          <button
                            onClick={() => handleReceptionistVerify(inv.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold bg-amber-600 text-white hover:bg-amber-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Receptionist: Verify & Route</span>
                          </button>
                        )}

                        {inv.stage === 'NEEDS_PM_APPROVAL' && (
                          <button
                            onClick={() => handleManagerApprove(inv.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold bg-sky-700 text-white hover:bg-sky-800"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>Leasing / Asst. PM: Approve</span>
                          </button>
                        )}

                        {inv.stage === 'READY_FOR_CHECK' && (
                          <button
                            onClick={() => handleProcessCheck(inv.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Process Check</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RENT & EXPENSE FINANCIAL RECORDS LEDGER */}
        {activeTab === 'ledger_rent' && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Rent, Subsidy & Expense Financial Records
              </h2>
              <p className="text-xs text-[#64748B]">
                Complete GAAP financial record tracking resident rent, HUD/PBCA subsidies, scanned invoices, and check disbursements across on-site and offsite accounting teams.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Entry / Date</th>
                    <th className="py-2.5 px-3">Property & Unit</th>
                    <th className="py-2.5 px-3">GAAP Account & Description</th>
                    <th className="py-2.5 px-3 text-right">Rent / Subsidy</th>
                    <th className="py-2.5 px-3 text-right">Expense</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredLedger.map((entry) => {
                    const inflow = (Number(entry.tenantShare) || 0) + (Number(entry.subsidyShare) || 0);
                    return (
                      <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          {entry.id}
                          <span className="block text-[11px] font-normal text-[#64748B]">
                            {entry.date}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-[#0F172A] block">{entry.property}</span>
                          <span className="text-[#64748B]">{entry.unit}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-emerald-800 block">
                            {entry.gaapAccount}
                          </span>
                          <span className="text-[#475569]">{entry.description}</span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                          {inflow > 0 ? `+${formatCurrency(inflow)}` : '—'}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[#0F172A] whitespace-nowrap">
                          {entry.expenseAmount > 0 ? formatCurrency(entry.expenseAmount) : '—'}
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-800 border border-[#CBD5E1]">
                            {entry.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: HUD 4350 TAX SUBMISSION FOR MANAGERS & UPPER MANAGEMENT */}
        {activeTab === 'hud4350_tax' && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
                  <h2 className="text-base font-bold text-[#0F172A]">
                    HUD 4350 Tax Submission Dashboard — Managers & Upper Management
                  </h2>
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  Review HUD Handbook 4350.3 occupancy, rent/subsidy, and deduction summaries and submit tax & compliance filings with a full audit record.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-[#CBD5E1] self-start">
                Role: {currentRole.roleTitle}
              </span>
            </div>

            <div className="space-y-4">
              {filteredTaxSubmissions.map((filing) => {
                const isSubmitted = filing.status === 'SUBMITTED';
                return (
                  <div
                    key={filing.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0F172A]">
                          {filing.id} • {filing.property}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            isSubmitted
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {isSubmitted ? `Submitted (${filing.filingRef})` : 'Ready for Manager Review'}
                        </span>
                      </div>
                      <span className="text-[#475569] font-semibold">
                        Tax Year: <strong>{filing.taxYear}</strong> • Due: <strong>{filing.dueDate}</strong>
                      </span>
                    </div>

                    <p className="font-bold text-[#0F172A]">
                      {filing.filingType} — <span className="text-[#475569] font-medium">{filing.agencyTarget}</span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white rounded-lg border border-[#E2E8F0] p-3">
                      <div>
                        <span className="text-[#64748B] block">Gross Rent & Subsidy</span>
                        <span className="font-bold text-sm text-[#0F172A]">
                          {formatCurrency(filing.grossRentAndSubsidy)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] block">4350 Deductions & Allowances</span>
                        <span className="font-bold text-sm text-[#0F172A]">
                          {formatCurrency(filing.allowableDeductions)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B] block">Reported Tax / Credit Basis</span>
                        <span className="font-bold text-sm text-emerald-700">
                          {formatCurrency(filing.taxableOrCreditBasis)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                      <p className="text-[#475569]">{filing.notes}</p>

                      {!isSubmitted ? (
                        <button
                          onClick={() => handleSubmit4350TaxFiling(filing.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Submit HUD 4350 Tax Filing</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-900 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Filed: {filing.filingRef}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: AI AGENT SUPERVISOR & GAAP WORKFLOWS */}
        {activeTab === 'supervisor_gaap' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
                <Bot className="w-5 h-5 text-emerald-700" />
                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    AI Agent Supervisor — GAAP & Separation-of-Duties Workflows
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Autonomous AI workflows built on Generally Accepted Accounting Principles (GAAP) to track rent, expenses, approvals, and check processing.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {supervisorRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#0F172A]">{rule.name}</span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {rule.category}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleSupervisorRule(rule.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                          rule.autonomousMode
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-[#64748B] border-[#CBD5E1]'
                        }`}
                      >
                        {rule.autonomousMode ? 'Autonomous Active' : 'Paused'}
                      </button>
                    </div>
                    <p className="text-[#475569] leading-relaxed">{rule.description}</p>
                    <p className="text-[11px] font-semibold text-[#0F172A]">
                      Guardrail: {rule.thresholdRule}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleCreateSupervisorRule}
              className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-3.5 text-xs"
            >
              <div className="pb-3 border-b border-[#E2E8F0]">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Create Autonomous GAAP Workflow
                </h3>
                <p className="text-[#64748B] mt-0.5">
                  Configure AI Agent Supervisor instructions for rent & expense records, approval routing, or offsite accounting controls.
                </p>
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">Workflow Name</label>
                <input
                  type="text"
                  required
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  placeholder="e.g., Dual Sign-Off for Checks Over $2,500"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">GAAP / Control Category</label>
                <select
                  value={newRuleCategory}
                  onChange={(e) => setNewRuleCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-2 text-xs font-semibold text-[#0F172A]"
                >
                  <option value="GAAP Compliance">GAAP Compliance</option>
                  <option value="Internal Controls (SOD)">Internal Controls (SOD)</option>
                  <option value="Rent & Revenue Records">Rent & Revenue Records</option>
                  <option value="Offsite Accounting">Offsite Accounting</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Rule / Threshold Parameter
                </label>
                <input
                  type="text"
                  value={newRuleThreshold}
                  onChange={(e) => setNewRuleThreshold(e.target.value)}
                  placeholder="e.g., Require PM + Offsite Controller sign-off > $2,500"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  AI Agent Supervisor Instructions
                </label>
                <textarea
                  rows={3}
                  value={newRuleDescription}
                  onChange={(e) => setNewRuleDescription(e.target.value)}
                  placeholder="Describe how the AI agent should handle rent/expense records and separation of duties..."
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Autonomous GAAP Workflow</span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}