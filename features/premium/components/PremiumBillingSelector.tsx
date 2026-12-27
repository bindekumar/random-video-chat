"use client";

import type { BillingCycle } from "../types/premium.types";

interface PremiumBillingSelectorProps {
  availableCycles: BillingCycle[];
  billingCycle: BillingCycle;
  billingLabels: Record<BillingCycle, string>;
  onChange: (cycle: BillingCycle) => void;
}

export default function PremiumBillingSelector({
  availableCycles,
  billingCycle,
  billingLabels,
  onChange,
}: PremiumBillingSelectorProps) {
  if (availableCycles.length === 0) {
    return null;
  }

  return (
    <section className="relative z-10 mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      <div className="flex flex-col items-center gap-4">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Select Billing Period
        </p>

        <div className="flex flex-wrap justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          {availableCycles.map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => onChange(cycle)}
              aria-pressed={billingCycle === cycle}
              className={`rounded-xl px-5 py-3 text-xs font-bold transition-all sm:px-7 ${
                billingCycle === cycle
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {billingLabels[cycle]}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
