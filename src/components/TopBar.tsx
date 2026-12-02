import { Download } from 'lucide-react';
import type { DashboardTab } from '../types/accounting';

interface TopBarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  onExportCsv: () => void;
}

const NAV_ITEMS: { id: DashboardTab; label: string }[] = [
  { id: 'invoices_sod', label: 'Invoices & SOD' },
  { id: 'ledger_rent', label: 'Financial Ledger' },
  { id: 'hud4350_tax', label: 'HUD 4350 Tax' },
  { id: 'supervisor_gaap', label: 'GAAP Supervisor' },
];

export function TopBar({ activeTab, onSelectTab, onExportCsv }: TopBarProps) {
  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('invoices_sod');
          }}
          className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 font-display"
        >
          DAVI Accounting
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
                  isActive
                    ? 'border-[#059669] text-[#0F172A] font-semibold'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0F172A] text-white hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
