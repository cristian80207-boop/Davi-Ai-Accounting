import React, { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import type { SupervisorRule } from '../types/accounting';

interface SupervisorGaapViewProps {
  rules: SupervisorRule[];
  onToggleRule: (ruleId: string) => void;
  onCreateRule: (rule: Omit<SupervisorRule, 'id' | 'autonomousMode'>) => void;
}

export function SupervisorGaapView({
  rules,
  onToggleRule,
  onCreateRule,
}: SupervisorGaapViewProps) {
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState('GAAP Compliance');
  const [newRuleThreshold, setNewRuleThreshold] = useState('');
  const [newRuleDescription, setNewRuleDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    onCreateRule({
      name: newRuleName.trim(),
      category: newRuleCategory,
      thresholdRule:
        newRuleThreshold.trim() ||
        'Enforced automatically by DAVI AI Accounting Supervisor.',
      description:
        newRuleDescription.trim() ||
        'Autonomous AI accounting workflow enforcing GAAP records, rent/expense tracking, and separation of duties.',
    });

    setNewRuleName('');
    setNewRuleThreshold('');
    setNewRuleDescription('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0]">
        <div className="p-6 border-b border-[#E2E8F0]">
          <h2 className="text-base font-bold text-[#0F172A]">
            AI Agent Supervisor — GAAP &amp; Separation-of-Duties Workflows
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Active controls automatically enforce duplicate invoice checks, dual sign-off thresholds, rent/HAP reconciliation, and offsite ledger sync.
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {rules.map((rule) => (
            <article key={rule.id} className="p-5 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#64748B]">
                    <span className="font-mono font-semibold text-[#0F172A]">{rule.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rule.category}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0F172A]">{rule.name}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleRule(rule.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rule.autonomousMode
                      ? 'bg-[#059669] text-white border-[#059669] hover:bg-[#047857]'
                      : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {rule.autonomousMode ? 'Autonomous Active' : 'Paused'}
                </button>
              </div>

              <p className="text-[#475569] leading-relaxed">{rule.description}</p>
              <p className="text-[11px] font-medium text-[#0F172A]">
                Guardrail: {rule.thresholdRule}
              </p>
            </article>
          ))}
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4 text-xs"
      >
        <div className="pb-3.5 border-b border-[#E2E8F0]">
          <h3 className="text-base font-bold text-[#0F172A]">
            Create Autonomous GAAP Workflow
          </h3>
          <p className="text-[#64748B] mt-0.5">
            Define supervisor rules for rent and expense records, approval routing, or offsite accounting controls.
          </p>
        </div>

        <div>
          <label htmlFor="rule-name" className="block font-semibold text-[#334155] mb-1">
            Workflow Name
          </label>
          <input
            id="rule-name"
            type="text"
            required
            value={newRuleName}
            onChange={(e) => setNewRuleName(e.target.value)}
            placeholder="e.g., Dual Sign-Off for Checks Over $2,500"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label htmlFor="rule-cat" className="block font-semibold text-[#334155] mb-1">
            GAAP / Control Category
          </label>
          <select
            id="rule-cat"
            value={newRuleCategory}
            onChange={(e) => setNewRuleCategory(e.target.value)}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="GAAP Compliance">GAAP Compliance</option>
            <option value="Internal Controls (SOD)">Internal Controls (SOD)</option>
            <option value="Rent & Revenue Records">Rent &amp; Revenue Records</option>
            <option value="Offsite Accounting">Offsite Accounting</option>
          </select>
        </div>

        <div>
          <label htmlFor="rule-thresh" className="block font-semibold text-[#334155] mb-1">
            Rule / Threshold Parameter
          </label>
          <input
            id="rule-thresh"
            type="text"
            value={newRuleThreshold}
            onChange={(e) => setNewRuleThreshold(e.target.value)}
            placeholder="e.g., Require PM + Offsite Controller sign-off over $2,500"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <div>
          <label htmlFor="rule-desc" className="block font-semibold text-[#334155] mb-1">
            Supervisor Instructions
          </label>
          <textarea
            id="rule-desc"
            rows={3}
            value={newRuleDescription}
            onChange={(e) => setNewRuleDescription(e.target.value)}
            placeholder="Describe how the supervisor enforces rent/expense records and separation of duties..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#059669] text-white hover:bg-[#047857] transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Add Autonomous GAAP Workflow</span>
        </button>
      </form>
    </div>
  );
}
