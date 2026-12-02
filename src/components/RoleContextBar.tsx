import { Check, Minus, Search } from 'lucide-react';
import { ACCOUNTING_ROLES, PORTFOLIO_PROPERTIES } from '../data/initialAccountingData';
import type { AccountingMode, AccountingRole, DashboardTab } from '../types/accounting';

interface RoleContextBarProps {
  currentRole: AccountingRole;
  onSelectRole: (role: AccountingRole) => void;
  accountingMode: AccountingMode;
  onChangeAccountingMode: (mode: AccountingMode) => void;
  propertyFilter: string;
  onChangePropertyFilter: (property: string) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
}

const MOBILE_NAV_ITEMS: { id: DashboardTab; label: string }[] = [
  { id: 'invoices_sod', label: 'Invoices & SOD' },
  { id: 'ledger_rent', label: 'Financial Ledger' },
  { id: 'hud4350_tax', label: 'HUD 4350 Tax' },
  { id: 'supervisor_gaap', label: 'GAAP Supervisor' },
];

export function RoleContextBar({
  currentRole,
  onSelectRole,
  accountingMode,
  onChangeAccountingMode,
  propertyFilter,
  onChangePropertyFilter,
  searchQuery,
  onChangeSearchQuery,
  activeTab,
  onSelectTab,
}: RoleContextBarProps) {
  const capabilities = [
    { label: 'Scan & Verify', enabled: currentRole.canScanVerify },
    { label: 'Approve Invoice', enabled: currentRole.canApprove },
    { label: 'Process Check', enabled: currentRole.canProcessCheck },
    { label: 'HUD 4350 Filing', enabled: currentRole.canSubmitTax },
    { label: 'GAAP Rules', enabled: currentRole.canConfigureSupervisor },
  ];

  return (
    <section
      aria-label="Workspace controls and active role"
      className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4"
    >
      {/* Mobile Section Navigation */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#E2E8F0]">
        {MOBILE_NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#059669] text-white'
                  : 'bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Top Row: Portfolio Title & Operations Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span className="font-medium text-[#0F172A]">ROLLERO Assets LLC</span>
            <span aria-hidden="true">·</span>
            <span>Davidson AI Portfolio</span>
            <span aria-hidden="true">·</span>
            <span>GAAP Internal Controls</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] text-balance">
            Portfolio Accounting &amp; Separation of Duties
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Search
              className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="Search vendor, invoice, unit..."
              aria-label="Search accounting records"
              className="w-full sm:w-56 pl-8 pr-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <select
            value={propertyFilter}
            onChange={(e) => onChangePropertyFilter(e.target.value)}
            aria-label="Filter by property"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="ALL">All Properties</option>
            {PORTFOLIO_PROPERTIES.map((prop) => (
              <option key={prop} value={prop}>
                {prop}
              </option>
            ))}
          </select>

          <select
            value={accountingMode}
            onChange={(e) => onChangeAccountingMode(e.target.value as AccountingMode)}
            aria-label="Accounting operations mode"
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="HYBRID_ONSITE_OFFSITE">On-Site + Offsite Accounting</option>
            <option value="ONSITE">On-Site Property Accounting</option>
            <option value="OFFSITE_ACCOUNTING">Offsite Accounting Team</option>
          </select>
        </div>
      </div>

      {/* Hairline Divider */}
      <div className="border-t border-[#E2E8F0] pt-4 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        {/* Segmented Role Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <span className="text-xs font-semibold text-[#475569] whitespace-nowrap shrink-0">
            Active Role:
          </span>
          <div
            role="group"
            aria-label="Separation of duties role switcher"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
          >
            {ACCOUNTING_ROLES.map((role) => {
              const isSelected = currentRole.id === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onSelectRole(role)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    isSelected
                      ? 'bg-[#059669] text-white'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
                  }`}
                >
                  {role.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unboxed Active Signer Metadata + Permission Readout */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
          <div className="text-[#475569] whitespace-nowrap">
            <span className="font-semibold text-[#0F172A]">{currentRole.userName}</span>
            <span className="mx-1.5 text-[#CBD5E1]" aria-hidden="true">
              /
            </span>
            <span>{currentRole.locationType}</span>
          </div>

          <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">
            |
          </span>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {capabilities.map((cap) => (
              <span
                key={cap.label}
                className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                  cap.enabled ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                }`}
              >
                {cap.enabled ? (
                  <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                ) : (
                  <Minus className="w-3.5 h-3.5 text-[#CBD5E1]" aria-hidden="true" />
                )}
                <span>{cap.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-[#64748B] leading-relaxed">{currentRole.dutiesSummary}</p>
    </section>
  );
}
