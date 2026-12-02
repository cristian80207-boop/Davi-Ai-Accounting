import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { PORTFOLIO_PROPERTIES, formatCurrency } from '../data/initialAccountingData';
import type { LedgerEntry } from '../types/accounting';

interface FinancialLedgerViewProps {
  entries: LedgerEntry[];
  onAddLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'status'>) => void;
  onResetFilters: () => void;
}

type LedgerTypeFilter = 'ALL' | 'REVENUE' | 'EXPENSE' | 'TAX';

export function FinancialLedgerView({
  entries,
  onAddLedgerEntry,
  onResetFilters,
}: FinancialLedgerViewProps) {
  const [typeFilter, setTypeFilter] = useState<LedgerTypeFilter>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formState, setFormState] = useState({
    date: '2026-11-28',
    property: PORTFOLIO_PROPERTIES[0] as string,
    unit: 'Unit 102',
    resident: '',
    program: 'Section 8 PBRA',
    entryKind: 'RENT' as 'RENT' | 'EXPENSE',
    amount: 950,
    subsidyAmount: 0,
    gaapAccount: '4100 - Tenant Rental Income',
    description: '',
  });

  const visibleEntries = useMemo(() => {
    return entries.filter((e) => {
      if (typeFilter === 'REVENUE') {
        return e.tenantShare > 0 || e.subsidyShare > 0;
      }
      if (typeFilter === 'EXPENSE') {
        return e.expenseAmount > 0 || e.category === 'Check Processed';
      }
      if (typeFilter === 'TAX') {
        return e.category === '4350 Tax Submission';
      }
      return true;
    });
  }, [entries, typeFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.resident.trim() || !formState.description.trim()) return;

    const isRent = formState.entryKind === 'RENT';
    onAddLedgerEntry({
      date: formState.date,
      property: formState.property,
      unit: formState.unit.trim() || 'Property Wide',
      resident: formState.resident.trim(),
      program: formState.program,
      category: isRent ? 'Tenant Rent / HAP Entry' : 'Direct Operating Expense',
      description: formState.description.trim(),
      tenantShare: isRent ? Number(formState.amount) || 0 : 0,
      subsidyShare: isRent ? Number(formState.subsidyAmount) || 0 : 0,
      expenseAmount: !isRent ? Number(formState.amount) || 0 : 0,
      gaapAccount: formState.gaapAccount,
    });

    setFormState((prev) => ({
      ...prev,
      resident: '',
      description: '',
    }));
    setShowAddForm(false);
  };

  return (
    <section className="bg-white rounded-xl border border-[#E2E8F0]">
      <div className="p-6 border-b border-[#E2E8F0] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Rent, Subsidy &amp; Expense Financial Records
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Complete GAAP ledger tracking resident rent, HUD/PBCA subsidies, scanned vendor accruals, check disbursements, and 4350 filings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showAddForm ? 'Close Entry Form' : 'Record Rent / Expense'}</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Filter ledger by transaction type"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
        >
          {(
            [
              { id: 'ALL', label: 'All Records' },
              { id: 'REVENUE', label: 'Rent & HAP Revenue' },
              { id: 'EXPENSE', label: 'Expenses & Checks' },
              { id: 'TAX', label: '4350 Tax Filings' },
            ] as const
          ).map((item) => {
            const isSelected = typeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-6 bg-[#F8FAFC] border-b border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
        >
          <div>
            <label htmlFor="led-kind" className="block font-semibold text-[#334155] mb-1">
              Record Type
            </label>
            <select
              id="led-kind"
              value={formState.entryKind}
              onChange={(e) => {
                const kind = e.target.value as 'RENT' | 'EXPENSE';
                setFormState({
                  ...formState,
                  entryKind: kind,
                  gaapAccount:
                    kind === 'RENT'
                      ? '4100 - Tenant Rental Income'
                      : '5190 - Property Operating Expense',
                });
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            >
              <option value="RENT">Rent / HAP Subsidy</option>
              <option value="EXPENSE">Operating Expense</option>
            </select>
          </div>

          <div>
            <label htmlFor="led-prop" className="block font-semibold text-[#334155] mb-1">
              Property
            </label>
            <select
              id="led-prop"
              value={formState.property}
              onChange={(e) => setFormState({ ...formState, property: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            >
              {PORTFOLIO_PROPERTIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="led-unit" className="block font-semibold text-[#334155] mb-1">
              Unit
            </label>
            <input
              id="led-unit"
              type="text"
              value={formState.unit}
              onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="led-date" className="block font-semibold text-[#334155] mb-1">
              Posting Date
            </label>
            <input
              id="led-date"
              type="date"
              value={formState.date}
              onChange={(e) => setFormState({ ...formState, date: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="led-party" className="block font-semibold text-[#334155] mb-1">
              Resident or Payee
            </label>
            <input
              id="led-party"
              type="text"
              required
              placeholder="e.g., Jordan Alvarez"
              value={formState.resident}
              onChange={(e) => setFormState({ ...formState, resident: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
          </div>

          <div>
            <label htmlFor="led-amt" className="block font-semibold text-[#334155] mb-1">
              {formState.entryKind === 'RENT' ? 'Tenant Rent ($)' : 'Expense Amount ($)'}
            </label>
            <input
              id="led-amt"
              type="number"
              step="0.01"
              min="0"
              required
              value={formState.amount}
              onChange={(e) =>
                setFormState({ ...formState, amount: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono tabular-nums text-xs text-[#0F172A]"
            />
          </div>

          {formState.entryKind === 'RENT' && (
            <div>
              <label htmlFor="led-sub" className="block font-semibold text-[#334155] mb-1">
                HAP Subsidy Share ($)
              </label>
              <input
                id="led-sub"
                type="number"
                step="0.01"
                min="0"
                value={formState.subsidyAmount}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    subsidyAmount: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono tabular-nums text-xs text-[#0F172A]"
              />
            </div>
          )}

          <div>
            <label htmlFor="led-gaap" className="block font-semibold text-[#334155] mb-1">
              GAAP Account
            </label>
            <input
              id="led-gaap"
              type="text"
              required
              value={formState.gaapAccount}
              onChange={(e) => setFormState({ ...formState, gaapAccount: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="led-desc" className="block font-semibold text-[#334155] mb-1">
              Description
            </label>
            <input
              id="led-desc"
              type="text"
              required
              placeholder="Monthly rent receipt or expense detail"
              value={formState.description}
              onChange={(e) => setFormState({ ...formState, description: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white hover:bg-[#1E293B] cursor-pointer"
            >
              Post to GAAP Ledger
            </button>
          </div>
        </form>
      )}

      {visibleEntries.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0F172A]">
            No ledger entries match the current filter
          </p>
          <p className="text-xs text-[#64748B]">
            Clear your search or property filter to view all posted GAAP entries.
          </p>
          <button
            type="button"
            onClick={() => {
              setTypeFilter('ALL');
              onResetFilters();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] font-semibold bg-[#F8FAFC]">
                <th className="py-3 pl-6 pr-3">Entry / Date</th>
                <th className="py-3 px-3">Property &amp; Unit</th>
                <th className="py-3 px-3">GAAP Account &amp; Description</th>
                <th className="py-3 px-3 text-right">Rent / Subsidy</th>
                <th className="py-3 px-3 text-right">Expense</th>
                <th className="py-3 pl-3 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {visibleEntries.map((entry) => {
                const inflow =
                  (Number(entry.tenantShare) || 0) + (Number(entry.subsidyShare) || 0);
                return (
                  <tr key={entry.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 pl-6 pr-3 whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#0F172A] block">
                        {entry.id}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {entry.date}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-[#0F172A] block">
                        {entry.property}
                      </span>
                      <span className="text-[#64748B]">
                        {entry.unit} · {entry.resident}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-[#047857] block">
                        {entry.gaapAccount}
                      </span>
                      <span className="text-[#475569]">{entry.description}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#047857] whitespace-nowrap">
                      {inflow > 0 ? `+${formatCurrency(inflow)}` : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums text-[#0F172A] whitespace-nowrap">
                      {entry.expenseAmount > 0 ? formatCurrency(entry.expenseAmount) : '—'}
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right whitespace-nowrap">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          entry.status.startsWith('PENDING')
                            ? 'text-[#B45309]'
                            : entry.status.startsWith('PAID') || entry.status.startsWith('FILED')
                              ? 'text-[#047857]'
                              : 'text-[#334155]'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
