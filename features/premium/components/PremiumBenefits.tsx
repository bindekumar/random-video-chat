import {
  Globe2,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import type { PremiumBenefit } from "../types/premium.types";

interface PremiumBenefitsProps {
  benefits: PremiumBenefit[];
}

const benefitIcons = {
  globe: Globe2,
  "credit-card": CreditCard,
  shield: ShieldCheck,
};

export default function PremiumBenefits({
  benefits,
}: PremiumBenefitsProps) {
  return (
    <section className="border-y border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Why Choose VChatz
          </p>

          <h2 className="mt-3 text-3xl font-black text-slate-900">
            A Better Subscription Experience
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Clear pricing, flexible options and transparent plan features.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefitIcons[benefit.icon];

            return (
              <article
                key={benefit.title}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-7 transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-lg"
              >
                <div
                  className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${benefit.color}`}
                >
                  <Icon className="h-7 w-7" />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
