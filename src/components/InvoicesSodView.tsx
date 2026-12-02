import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  ScanLine,
  Upload,
} from 'lucide-react';
import {
  PORTFOLIO_PROPERTIES,
  SAMPLE_SCANNABLE_INVOICES,
  formatCurrency,
} from '../data/initialAccountingData';
import type { InvoiceItem, InvoiceStage } from '../types/accounting';

export interface ScanInvoicePayload {
  invoiceNumber: string;
  vendorName: string;
  property: string;
  unit: string;
  amount: number;
  dueDate: string;
  gaapAccount: string;
  notes: string;
}

interface InvoicesSodViewProps {
  invoices: InvoiceItem[];
  stageFilter: 'ALL' | InvoiceStage;
  onChangeStageFilter: (stage: 'ALL' | InvoiceStage) => void;
  onScanAndAutoUpdate: (payload: ScanInvoicePayload) => void;
  isScanning: boolean;
  onReceptionistVerify: (invId: string) => void;
  onManagerApprove: (invId: string) => void;
  onProcessCheck: (invId: string) => void;
  onResetFilters: () => void;
}

const STAGE_FILTERS: { id: 'ALL' | InvoiceStage; label: string }[] = [
  { id: 'ALL', label: 'All Stages' },
  { id: 'NEEDS_RECEPTION_VERIFY', label: '1. Verify' },
  { id: 'NEEDS_PM_APPROVAL', label: '2. Approve' },
  { id: 'READY_FOR_CHECK', label: '3. Check Ready' },
  { id: 'CHECK_PROCESSED', label: '4. Paid' },
];

function StageLabel({ stage }: { stage: InvoiceStage }) {
  switch (stage) {
    case 'NEEDS_RECEPTION_VERIFY':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
          <ScanLine className="w-3.5 h-3.5" aria-hidden="true" />
          <span>1. Receptionist Verify</span>
        </span>
      );
    case 'NEEDS_PM_APPROVAL':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1]">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>2. Leasing / Asst. PM Approval</span>
        </span>
      );
    case 'READY_FOR_CHECK':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4338CA]">
          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>3. Ready to Process Check</span>
        </span>
      );
    case 'CHECK_PROCESSED':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>4. Check Processed</span>
        </span>
      );
  }
}

export function InvoicesSodView({
  invoices,
  stageFilter,
  onChangeStageFilter,
  onScanAndAutoUpdate,
  isScanning,
  onReceptionistVerify,
  onManagerApprove,
  onProcessCheck,
  onResetFilters,
}: InvoicesSodViewProps) {
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [scanForm, setScanForm] = useState<ScanInvoicePayload>({
    invoiceNumber: SAMPLE_SCANNABLE_INVOICES[0].invoiceNumber,
    vendorName: SAMPLE_SCANNABLE_INVOICES[0].vendorName,
    property: SAMPLE_SCANNABLE_INVOICES[0].property,
    unit: SAMPLE_SCANNABLE_INVOICES[0].unit,
    amount: SAMPLE_SCANNABLE_INVOICES[0].amount,
    dueDate: SAMPLE_SCANNABLE_INVOICES[0].dueDate,
    gaapAccount: SAMPLE_SCANNABLE_INVOICES[0].gaapAccount,
    notes: SAMPLE_SCANNABLE_INVOICES[0].notes,
  });

  const handleLoadSample = (idx: number) => {
    setSelectedSampleIdx(idx);
    setAttachedFileName(null);
    const sample = SAMPLE_SCANNABLE_INVOICES[idx];
    setScanForm({
      invoiceNumber: sample.invoiceNumber,
      vendorName: sample.vendorName,
      property: sample.property,
      unit: sample.unit,
      amount: sample.amount,
      dueDate: sample.dueDate,
      gaapAccount: sample.gaapAccount,
      notes: sample.notes,
    });
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const derivedRef = `INV-${file.size.toString().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
    setScanForm((prev) => ({
      ...prev,
      invoiceNumber: derivedRef,
      vendorName: baseName ? `${baseName}` : prev.vendorName,
      notes: `Uploaded source document "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB) for AI OCR coding and receptionist verification.`,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onScanAndAutoUpdate(scanForm);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 5 Cols: AI Invoice Scanner & Auto-Update */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4 text-xs"
      >
        <div className="pb-3.5 border-b border-[#E2E8F0]">
          <h2 className="text-base font-bold text-[#0F172A]">
            Invoice Scanner &amp; Ledger Auto-Update
          </h2>
          <p className="text-[#64748B] mt-1 leading-relaxed">
            Extract invoice number, vendor, amount, and GAAP code, post an accrual entry, and route to the Receptionist queue.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sample-invoice-select"
            className="block font-semibold text-[#334155]"
          >
            Load Sample Invoice
          </label>
          <select
            id="sample-invoice-select"
            value={selectedSampleIdx}
            onChange={(e) => handleLoadSample(Number(e.target.value))}
            className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {SAMPLE_SCANNABLE_INVOICES.map((s, idx) => (
              <option key={s.invoiceNumber} value={idx}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.txt,.csv"
            onChange={handleFileAttach}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#059669] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <span className="truncate font-medium">
              {attachedFileName
                ? `Attached: ${attachedFileName}`
                : 'Attach invoice PDF or image (optional)'}
            </span>
            <Upload className="w-3.5 h-3.5 shrink-0 ml-2" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="scan-inv-num" className="block font-semibold text-[#334155] mb-1">
              Invoice Number
            </label>
            <input
              id="scan-inv-num"
              type="text"
              required
              value={scanForm.invoiceNumber}
              onChange={(e) => setScanForm({ ...scanForm, invoiceNumber: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="scan-amount" className="block font-semibold text-[#334155] mb-1">
              Amount (USD)
            </label>
            <input
              id="scan-amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={scanForm.amount}
              onChange={(e) =>
                setScanForm({ ...scanForm, amount: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono tabular-nums text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="scan-vendor" className="block font-semibold text-[#334155] mb-1">
            Vendor Name
          </label>
          <input
            id="scan-vendor"
            type="text"
            required
            value={scanForm.vendorName}
            onChange={(e) => setScanForm({ ...scanForm, vendorName: e.target.value })}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="scan-property" className="block font-semibold text-[#334155] mb-1">
              Property
            </label>
            <select
              id="scan-property"
              value={scanForm.property}
              onChange={(e) => setScanForm({ ...scanForm, property: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {PORTFOLIO_PROPERTIES.map((prop) => (
                <option key={prop} value={prop}>
                  {prop}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="scan-unit" className="block font-semibold text-[#334155] mb-1">
              Unit / Scope
            </label>
            <input
              id="scan-unit"
              type="text"
              value={scanForm.unit}
              onChange={(e) => setScanForm({ ...scanForm, unit: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="scan-gaap" className="block font-semibold text-[#334155] mb-1">
              GAAP Account
            </label>
            <input
              id="scan-gaap"
              type="text"
              required
              value={scanForm.gaapAccount}
              onChange={(e) => setScanForm({ ...scanForm, gaapAccount: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="scan-due" className="block font-semibold text-[#334155] mb-1">
              Due Date
            </label>
            <input
              id="scan-due"
              type="date"
              value={scanForm.dueDate}
              onChange={(e) => setScanForm({ ...scanForm, dueDate: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isScanning}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <ScanLine className="w-4 h-4" aria-hidden="true" />
          <span>
            {isScanning
              ? 'Scanning Invoice & Posting Accrual...'
              : 'Scan Invoice & Update Accounting'}
          </span>
        </button>
      </form>

      {/* Right 7 Cols: Separation of Duties Queue */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0]">
        <div className="p-6 border-b border-[#E2E8F0] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Separation of Duties Invoice &amp; Check Queue
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Receptionist verifies, Leasing or Assistant PM approves, and Property Manager or Offsite Accounting issues the check.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#64748B] whitespace-nowrap">
              {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter invoices by workflow stage"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
          >
            {STAGE_FILTERS.map((sf) => {
              const isSelected = stageFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => onChangeStageFilter(sf.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#0F172A]">
              No invoices match the current filter
            </p>
            <p className="text-xs text-[#64748B]">
              Adjust your search query, property filter, or workflow stage to view queued invoices.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {invoices.map((inv) => (
              <article key={inv.id} className="p-5 space-y-2.5 text-xs hover:bg-[#F8FAFC]/60 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {inv.id} · {inv.invoiceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <StageLabel stage={inv.stage} />
                      {inv.checkNumber && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-[#047857]">
                            {inv.checkNumber}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {inv.vendorName} — {inv.property} ({inv.unit})
                    </h3>
                  </div>

                  <span className="text-base font-bold font-mono tabular-nums text-[#0F172A] whitespace-nowrap shrink-0">
                    {formatCurrency(inv.amount)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#475569]">
                  <span>
                    GAAP: <strong className="text-[#0F172A] font-medium">{inv.gaapAccount}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Due {inv.dueDate}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#047857] font-medium">
                    OCR Confidence {inv.aiConfidence}
                  </span>
                </div>

                <p className="text-[#475569] leading-relaxed">{inv.notes}</p>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <div className="text-[11px] text-[#64748B] flex flex-wrap items-center gap-x-3 gap-y-1">
                    {inv.verifiedByReceptionist && (
                      <span>Verified: {inv.verifiedByReceptionist}</span>
                    )}
                    {inv.approvedByManager && (
                      <span>Approved: {inv.approvedByManager}</span>
                    )}
                    {!inv.verifiedByReceptionist && !inv.approvedByManager && (
                      <span>Awaiting initial receptionist verification</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {inv.stage === 'NEEDS_RECEPTION_VERIFY' && (
                      <button
                        type="button"
                        onClick={() => onReceptionistVerify(inv.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#D97706] text-white hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Verify &amp; Route</span>
                      </button>
                    )}

                    {inv.stage === 'NEEDS_PM_APPROVAL' && (
                      <button
                        type="button"
                        onClick={() => onManagerApprove(inv.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Approve Invoice</span>
                      </button>
                    )}

                    {inv.stage === 'READY_FOR_CHECK' && (
                      <button
                        type="button"
                        onClick={() => onProcessCheck(inv.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Process Check</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
