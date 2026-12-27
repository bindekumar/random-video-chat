"use client";

import { ChevronDown, CircleHelp } from "lucide-react";

import type { FAQItem } from "../types/premium.types";

interface PremiumFAQProps {
  faqs: FAQItem[];
  openFaq: number | null;
  onToggle: (index: number) => void;
}

export default function PremiumFAQ({
  faqs,
  openFaq,
  onToggle,
}: PremiumFAQProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <div className="mb-10 text-center">
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
          <CircleHelp className="h-4 w-4" />
          Help Center
        </div>

        <h2 className="text-3xl font-black text-slate-900">
          Frequently Asked Questions
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          Everything you need to know about VChatz subscriptions.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openFaq === index;

          return (
            <article
              key={faq.question}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => onToggle(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-slate-50 sm:px-6"
              >
                <span className="text-sm font-bold text-slate-800">
                  {faq.question}
                </span>

                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
                  <p className="text-sm leading-7 text-slate-500">
                    {faq.answer}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
