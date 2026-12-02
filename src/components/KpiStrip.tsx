import { formatCurrency } from '../data/initialAccountingData';

interface PortfolioMetrics {
  rentCollected: number;
  tenantRentOnly: number;
  subsidyOnly: number;
  recordedExpenses: number;
  openInvoicesTotal: number;
  inFlightCount: number;
  netOperatingRecord: number;
}

interface KpiStripProps {
  metrics: PortfolioMetrics;
}

export function KpiStrip({ metrics }: KpiStripProps) {
  return (
    <section
      aria-label="Portfolio financial summary"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <p className="text-xs font-medium text-[#64748B]">Rent &amp; Subsidy Recorded</p>
        <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2 tracking-tight">
          {formatCurrency(metrics.rentCollected)}
        </p>
        <p className="text-xs text-[#64748B] mt-1.5 tabular-nums">
          Tenant: {formatCurrency(metrics.tenantRentOnly)} · HAP: {formatCurrency(metrics.subsidyOnly)}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <p className="text-xs font-medium text-[#64748B]">Recorded Expenses</p>
        <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] mt-2 tracking-tight">
          {formatCurrency(metrics.recordedExpenses)}
        </p>
        <p className="text-xs text-[#64748B] mt-1.5">
          GAAP ledger postings &amp; issued checks
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <p className="text-xs font-medium text-[#64748B]">In-Flight SOD Invoices</p>
        <p className="text-2xl font-bold font-mono tabular-nums text-[#B45309] mt-2 tracking-tight">
          {formatCurrency(metrics.openInvoicesTotal)}
        </p>
        <p className="text-xs text-[#64748B] mt-1.5 tabular-nums">
          {metrics.inFlightCount} active in Verify / Approve / Check queue
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
        <p className="text-xs font-medium text-[#64748B]">Net Financial Balance</p>
        <p
          className={`text-2xl font-bold font-mono tabular-nums mt-2 tracking-tight ${
            metrics.netOperatingRecord >= 0 ? 'text-[#047857]' : 'text-[#DC2626]'
          }`}
        >
          {formatCurrency(metrics.netOperatingRecord)}
        </p>
        <p className="text-xs text-[#64748B] mt-1.5">
          Rent &amp; subsidy less recorded expenses
        </p>
      </div>
    </section>
  );
}
