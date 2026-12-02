import { useMemo, useRef, useState } from 'react';
import {
  ACCOUNTING_ROLES,
  INITIAL_4350_TAX_SUBMISSIONS,
  INITIAL_INVOICES,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_SUPERVISOR_RULES,
  formatCurrency,
} from './data/initialAccountingData';
import type {
  AccountingMode,
  AccountingRole,
  DashboardTab,
  InvoiceItem,
  InvoiceStage,
  LedgerEntry,
  SupervisorRule,
  TaxSubmission,
  ToastNotice,
} from './types/accounting';
import { TopBar } from './components/TopBar';
import { RoleContextBar } from './components/RoleContextBar';
import { KpiStrip } from './components/KpiStrip';
import { InvoicesSodView, type ScanInvoicePayload } from './components/InvoicesSodView';
import { FinancialLedgerView } from './components/FinancialLedgerView';
import { Hud4350TaxView } from './components/Hud4350TaxView';
import { SupervisorGaapView } from './components/SupervisorGaapView';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function App() {
  const [currentRole, setCurrentRole] = useState<AccountingRole>(ACCOUNTING_ROLES[0]);
  const [accountingMode, setAccountingMode] = useState<AccountingMode>('HYBRID_ONSITE_OFFSITE');
  const [activeTab, setActiveTab] = useState<DashboardTab>('invoices_sod');

  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>(INITIAL_LEDGER_ENTRIES);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [taxSubmissions, setTaxSubmissions] = useState<TaxSubmission[]>(
    INITIAL_4350_TAX_SUBMISSIONS
  );
  const [supervisorRules, setSupervisorRules] = useState<SupervisorRule[]>(
    INITIAL_SUPERVISOR_RULES
  );

  const [propertyFilter, setPropertyFilter] = useState<string>('ALL');
  const [stageFilter, setStageFilter] = useState<'ALL' | InvoiceStage>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = (message: string, tone: 'success' | 'warning' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  };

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

    const openInvoices = invoices.filter((inv) => inv.stage !== 'CHECK_PROCESSED');
    const openInvoicesTotal = openInvoices.reduce(
      (sum, inv) => sum + (Number(inv.amount) || 0),
      0
    );

    return {
      rentCollected,
      tenantRentOnly,
      subsidyOnly,
      recordedExpenses,
      openInvoicesTotal,
      inFlightCount: openInvoices.length,
      netOperatingRecord: rentCollected - recordedExpenses,
    };
  }, [ledgerEntries, invoices]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (propertyFilter !== 'ALL' && inv.property !== propertyFilter) return false;
      if (stageFilter !== 'ALL' && inv.stage !== stageFilter) return false;
      if (normalizedQuery) {
        const haystack = [
          inv.id,
          inv.invoiceNumber,
          inv.vendorName,
          inv.property,
          inv.unit,
          inv.gaapAccount,
          inv.checkNumber ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [invoices, propertyFilter, stageFilter, normalizedQuery]);

  const filteredLedger = useMemo(() => {
    return ledgerEntries.filter((entry) => {
      if (propertyFilter !== 'ALL' && entry.property !== propertyFilter) return false;
      if (normalizedQuery) {
        const haystack = [
          entry.id,
          entry.property,
          entry.unit,
          entry.resident,
          entry.gaapAccount,
          entry.description,
          entry.status,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [ledgerEntries, propertyFilter, normalizedQuery]);

  const filteredTaxSubmissions = useMemo(() => {
    return taxSubmissions.filter((item) => {
      if (propertyFilter !== 'ALL' && item.property !== propertyFilter) return false;
      if (normalizedQuery) {
        const haystack = [
          item.id,
          item.property,
          item.filingType,
          item.agencyTarget,
          item.filingRef ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [taxSubmissions, propertyFilter, normalizedQuery]);

  const handleResetFilters = () => {
    setPropertyFilter('ALL');
    setStageFilter('ALL');
    setSearchQuery('');
  };

  const handleSelectRole = (role: AccountingRole) => {
    setCurrentRole(role);
    notify(`Active role set to ${role.roleTitle} (${role.userName}).`, 'success');
  };

  const handleChangeAccountingMode = (mode: AccountingMode) => {
    setAccountingMode(mode);
    if (mode === 'OFFSITE_ACCOUNTING') {
      const offsiteRole = ACCOUNTING_ROLES.find((r) => r.id === 'offsite_accounting');
      if (offsiteRole) setCurrentRole(offsiteRole);
    }
    notify('Updated accounting operations mode.', 'success');
  };

  const handleScanAndAutoUpdate = (payload: ScanInvoicePayload) => {
    if (!payload.vendorName.trim() || Number(payload.amount) <= 0) {
      notify('Enter a valid vendor name and positive invoice amount.', 'warning');
      return;
    }

    const trimmedInvoiceNum = payload.invoiceNumber.trim();
    const dupGuardrailActive =
      supervisorRules.find((r) => r.id === 'GAAP-01')?.autonomousMode ?? true;

    if (
      dupGuardrailActive &&
      trimmedInvoiceNum &&
      invoices.some(
        (inv) => inv.invoiceNumber.toLowerCase() === trimmedInvoiceNum.toLowerCase()
      )
    ) {
      notify(
        `GAAP-01 blocked duplicate invoice number ${trimmedInvoiceNum}. Update the invoice number before scanning.`,
        'warning'
      );
      return;
    }

    setIsScanning(true);
    window.setTimeout(() => {
      const numericAmount = Number(payload.amount);
      const newInvId = `INV-${Math.floor(505 + Math.random() * 490)}`;
      const finalInvNumber =
        trimmedInvoiceNum || `SCAN-${Date.now().toString().slice(-5)}`;

      const newInv: InvoiceItem = {
        id: newInvId,
        invoiceNumber: finalInvNumber,
        vendorName: payload.vendorName.trim(),
        property: payload.property,
        unit: payload.unit.trim() || 'Property Wide',
        amount: numericAmount,
        dueDate: payload.dueDate || '2026-12-10',
        gaapAccount: payload.gaapAccount.trim(),
        stage: 'NEEDS_RECEPTION_VERIFY',
        scannedByAgent: true,
        aiConfidence: '99.1%',
        verifiedByReceptionist: null,
        approvedByManager: null,
        checkNumber: null,
        notes:
          payload.notes.trim() ||
          'Scanned invoice, extracted amount and GAAP code, and queued for Receptionist verification.',
      };

      const pendingLedgerEntry: LedgerEntry = {
        id: `LED-${Math.floor(8050 + Math.random() * 900)}`,
        date: '2026-11-28',
        property: newInv.property,
        unit: newInv.unit,
        resident: newInv.vendorName,
        program: 'GAAP AP Accrual',
        category: 'Scanned Vendor Invoice',
        description: `Scanned ${newInv.invoiceNumber} (${formatCurrency(numericAmount)}) — pending SOD sign-off`,
        tenantShare: 0,
        subsidyShare: 0,
        expenseAmount: numericAmount,
        gaapAccount: newInv.gaapAccount,
        status: 'PENDING_SOD',
      };

      setInvoices((prev) => [newInv, ...prev]);
      setLedgerEntries((prev) => [pendingLedgerEntry, ...prev]);
      setIsScanning(false);
      notify(
        `Scanned ${newInv.invoiceNumber} (${formatCurrency(numericAmount)}), posted accrual to ledger, and routed to Receptionist.`,
        'success'
      );
    }, 350);
  };

  const handleReceptionistVerify = (invId: string) => {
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
              verifiedByReceptionist: `${currentRole.userName} (${currentRole.shortLabel})`,
              notes:
                'Verified by Receptionist; routed to Leasing / Assistant Property Manager for approval.',
            }
          : inv
      )
    );
    notify(
      `Verified ${invId} and routed to Leasing / Assistant PM for approval.`,
      'success'
    );
  };

  const handleManagerApprove = (invId: string) => {
    if (!currentRole.canApprove) {
      notify(
        'Switch to Leasing / Asst. PM, Property Manager, or Offsite Accounting to approve invoices.',
        'warning'
      );
      return;
    }

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              stage: 'READY_FOR_CHECK',
              verifiedByReceptionist:
                inv.verifiedByReceptionist || 'Receptionist Verified (Fast-Track)',
              approvedByManager: `${currentRole.userName} (${currentRole.shortLabel})`,
              notes: 'Approved for payment; queued for check processing.',
            }
          : inv
      )
    );
    notify(`Approved ${invId} and queued for check processing.`, 'success');
  };

  const handleProcessCheck = (invId: string) => {
    if (!currentRole.canProcessCheck) {
      notify(
        'Only Property Manager / Upper Management or Offsite Accounting can process checks.',
        'warning'
      );
      return;
    }

    const targetInv = invoices.find((inv) => inv.id === invId);
    if (!targetInv) return;

    const sodRuleActive =
      supervisorRules.find((r) => r.id === 'GAAP-02')?.autonomousMode ?? true;
    if (
      sodRuleActive &&
      targetInv.amount > 500 &&
      targetInv.approvedByManager?.startsWith(currentRole.userName)
    ) {
      const alternateRole =
        currentRole.id === 'property_manager'
          ? 'Offsite Accounting'
          : 'Property Manager';
      notify(
        `GAAP-02 Separation of Duties: Invoices over $500 cannot be approved and paid by the same signer. Switch to ${alternateRole} to process the check.`,
        'warning'
      );
      return;
    }

    const generatedCheck = `CHK-${Math.floor(10490 + Math.random() * 900)}`;

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              stage: 'CHECK_PROCESSED',
              approvedByManager:
                inv.approvedByManager ||
                `${currentRole.userName} (${currentRole.shortLabel})`,
              checkNumber: generatedCheck,
              notes: `Check ${generatedCheck} processed by ${currentRole.roleTitle} and posted to financial records.`,
            }
          : inv
      )
    );

    setLedgerEntries((prev) => [
      {
        id: `LED-${Math.floor(8100 + Math.random() * 899)}`,
        date: '2026-11-28',
        property: targetInv.property,
        unit: targetInv.unit,
        resident: targetInv.vendorName,
        program: 'GAAP Check Disbursement',
        category: 'Check Processed',
        description: `Check ${generatedCheck} issued for ${targetInv.invoiceNumber} (${targetInv.gaapAccount})`,
        tenantShare: 0,
        subsidyShare: 0,
        expenseAmount: 0,
        gaapAccount: targetInv.gaapAccount,
        status: `PAID (${generatedCheck})`,
      },
      ...prev,
    ]);

    notify(
      `Processed check ${generatedCheck} for ${invId} and updated financial records.`,
      'success'
    );
  };

  const handleAddLedgerEntry = (newEntryData: Omit<LedgerEntry, 'id' | 'status'>) => {
    const newEntry: LedgerEntry = {
      ...newEntryData,
      id: `LED-${Math.floor(8200 + Math.random() * 799)}`,
      status: 'POSTED',
    };
    setLedgerEntries((prev) => [newEntry, ...prev]);
    notify(`Posted ${newEntry.id} to GAAP ledger.`, 'success');
  };

  const handleSubmit4350TaxFiling = (filingId: string) => {
    if (!currentRole.canSubmitTax) {
      notify(
        'Switch to Property Manager / Upper Management or Offsite Accounting to submit HUD 4350 tax filings.',
        'warning'
      );
      return;
    }

    const filing = taxSubmissions.find((t) => t.id === filingId);
    if (!filing) return;

    const generatedRef = `HUD4350-TAX-${Math.floor(10000 + Math.random() * 89999)}`;

    setTaxSubmissions((prev) =>
      prev.map((item) =>
        item.id === filingId
          ? {
              ...item,
              status: 'SUBMITTED',
              filingRef: generatedRef,
              notes: `Submitted by ${currentRole.userName} (${currentRole.roleTitle}) · Reference ${generatedRef}.`,
            }
          : item
      )
    );

    setLedgerEntries((prev) => [
      {
        id: `LED-${Math.floor(8200 + Math.random() * 799)}`,
        date: '2026-11-28',
        property: filing.property,
        unit: 'Property Tax / 4350',
        resident: filing.agencyTarget,
        program: 'HUD 4350.3 Tax Filing',
        category: '4350 Tax Submission',
        description: `${filing.filingType} submitted (${generatedRef})`,
        tenantShare: 0,
        subsidyShare: 0,
        expenseAmount: 0,
        gaapAccount: '2150 - Tax & Regulatory Filing Record',
        status: `FILED (${generatedRef})`,
      },
      ...prev,
    ]);

    notify(
      `Submitted HUD 4350 tax filing ${filingId} (${generatedRef}) and logged in ledger.`,
      'success'
    );
  };

  const handleToggleSupervisorRule = (ruleId: string) => {
    if (!currentRole.canConfigureSupervisor) {
      notify(
        'Only Property Manager / Upper Management or Offsite Accounting can modify GAAP Supervisor rules.',
        'warning'
      );
      return;
    }
    setSupervisorRules((prev) =>
      prev.map((r) =>
        r.id === ruleId ? { ...r, autonomousMode: !r.autonomousMode } : r
      )
    );
  };

  const handleCreateSupervisorRule = (
    ruleData: Omit<SupervisorRule, 'id' | 'autonomousMode'>
  ) => {
    if (!currentRole.canConfigureSupervisor) {
      notify(
        'Switch to Property Manager / Upper Management or Offsite Accounting to create GAAP Supervisor workflows.',
        'warning'
      );
      return;
    }

    const created: SupervisorRule = {
      ...ruleData,
      id: `GAAP-${Math.floor(10 + Math.random() * 89)}`,
      autonomousMode: true,
    };

    setSupervisorRules((prev) => [created, ...prev]);
    notify(`Created autonomous GAAP workflow "${created.name}".`, 'success');
  };

  const handleExportCsv = () => {
    const header = [
      'Entry ID',
      'Date',
      'Property',
      'Unit',
      'Party',
      'GAAP Account',
      'Description',
      'Tenant Rent',
      'HAP Subsidy',
      'Expense',
      'Status',
    ];
    const rows = filteredLedger.map((e) =>
      [
        e.id,
        e.date,
        e.property,
        e.unit,
        e.resident,
        e.gaapAccount,
        e.description,
        e.tenantShare.toFixed(2),
        e.subsidyShare.toFixed(2),
        e.expenseAmount.toFixed(2),
        e.status,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csvContent = [header.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `davi-gaap-ledger-${propertyFilter.toLowerCase().replace(/\s+/g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify(`Exported ${filteredLedger.length} ledger records to CSV.`, 'success');
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pb-16">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportCsv={handleExportCsv}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4"
        >
          <div
            className={`rounded-lg border px-4 py-3 text-xs font-medium flex items-center justify-between gap-4 ${
              toast.tone === 'success'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <RoleContextBar
          currentRole={currentRole}
          onSelectRole={handleSelectRole}
          accountingMode={accountingMode}
          onChangeAccountingMode={handleChangeAccountingMode}
          propertyFilter={propertyFilter}
          onChangePropertyFilter={setPropertyFilter}
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        <KpiStrip metrics={metrics} />

        {activeTab === 'invoices_sod' && (
          <InvoicesSodView
            invoices={filteredInvoices}
            stageFilter={stageFilter}
            onChangeStageFilter={setStageFilter}
            onScanAndAutoUpdate={handleScanAndAutoUpdate}
            isScanning={isScanning}
            onReceptionistVerify={handleReceptionistVerify}
            onManagerApprove={handleManagerApprove}
            onProcessCheck={handleProcessCheck}
            onResetFilters={handleResetFilters}
          />
        )}

        {activeTab === 'ledger_rent' && (
          <FinancialLedgerView
            entries={filteredLedger}
            onAddLedgerEntry={handleAddLedgerEntry}
            onResetFilters={handleResetFilters}
          />
        )}

        {activeTab === 'hud4350_tax' && (
          <Hud4350TaxView
            submissions={filteredTaxSubmissions}
            currentRole={currentRole}
            onSubmit4350TaxFiling={handleSubmit4350TaxFiling}
            onResetFilters={handleResetFilters}
          />
        )}

        {activeTab === 'supervisor_gaap' && (
          <SupervisorGaapView
            rules={supervisorRules}
            onToggleRule={handleToggleSupervisorRule}
            onCreateRule={handleCreateSupervisorRule}
          />
        )}
      </main>
    </div>
  );
}
