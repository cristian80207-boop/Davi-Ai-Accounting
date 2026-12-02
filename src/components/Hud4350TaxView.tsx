import { CheckCircle2, Clock } from 'lucide-react';
import { formatCurrency } from '../data/initialAccountingData';
import type { AccountingRole, TaxSubmission } from '../types/accounting';

interface Hud4350TaxViewProps {
  submissions: TaxSubmission[];
  currentRole: AccountingRole;
  onSubmit4350TaxFiling: (filingId: string) => void;
  onResetFilters: () => void;
}

export function Hud4350TaxView({
  submissions,
  currentRole,
  onSubmit4350TaxFiling,
  onResetFilters,
}: Hud4350TaxViewProps) {
  return (
    <section className="bg-white rounded-xl border border-[#E2E8F0]">
      <div className="p-6 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            HUD 4350 Tax Submission Dashboard
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Review HUD Handbook 4350.3 occupancy, rent and subsidy totals, and allowable deductions before submitting annual tax and compliance filings.
          </p>
        </div>

        <div className="text-xs text-[#475569] whitespace-nowrap">
          Active Signer:{' '}
          <span className="font-semibold text-[#0F172A]">{currentRole.roleTitle}</span>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0F172A]">
            No HUD 4350 filings match the current filter
          </p>
          <p className="text-xs text-[#64748B]">
            Reset your property or search filter to review all portfolio tax filings.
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
          {submissions.map((filing) => {
            const isSubmitted = filing.status === 'SUBMITTED';
            return (
              <article key={filing.id} className="p-6 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {filing.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Tax Year {filing.taxYear}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Due {filing.dueDate}</span>
                      <span aria-hidden="true">·</span>
                      {isSubmitted ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Submitted ({filing.filingRef})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {filing.status === 'READY_FOR_MANAGER_SUBMIT'
                              ? 'Ready for Manager Review'
                              : 'In Preparation'}
                          </span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {filing.property} — {filing.filingType}
                    </h3>
                    <p className="text-[#475569]">Target Agency: {filing.agencyTarget}</p>
                  </div>
                </div>

                {/* Hairline-divided financial summary strip (no nested card borders) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-y border-[#E2E8F0]">
                  <div>
                    <span className="text-[#64748B] block">Gross Rent &amp; Subsidy</span>
                    <span className="font-mono font-bold tabular-nums text-sm text-[#0F172A] mt-0.5 block">
                      {formatCurrency(filing.grossRentAndSubsidy)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">4350 Deductions &amp; Allowances</span>
                    <span className="font-mono font-bold tabular-nums text-sm text-[#0F172A] mt-0.5 block">
                      {formatCurrency(filing.allowableDeductions)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Reported Tax / Credit Basis</span>
                    <span className="font-mono font-bold tabular-nums text-sm text-[#047857] mt-0.5 block">
                      {formatCurrency(filing.taxableOrCreditBasis)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <p className="text-[#475569] leading-relaxed">{filing.notes}</p>

                  {!isSubmitted ? (
                    <button
                      type="button"
                      onClick={() => onSubmit4350TaxFiling(filing.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Submit HUD 4350 Filing</span>
                    </button>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-[#047857] whitespace-nowrap shrink-0">
                      Archived · {filing.filingRef}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
