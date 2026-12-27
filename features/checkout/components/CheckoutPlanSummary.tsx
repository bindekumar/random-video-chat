"use client";

import {
  Check,
  Crown,
  ShieldCheck,
  Sparkles,
  CalendarDays,
} from "lucide-react";

import type { CheckoutPlan } from "../types/checkout.types";

interface CheckoutPlanSummaryProps {
  plan: CheckoutPlan;
  formatPrice: (price: number) => string;
  billingLabel: (cycle: string) => string;
}

export default function CheckoutPlanSummary({
  plan,
  formatPrice,
  billingLabel,
}: CheckoutPlanSummaryProps) {
  const price = formatPrice(plan.priceInPaise);

  const durationLabel =
    plan.billingCycle === "lifetime"
      ? "Lifetime access"
      : plan.durationDays
        ? `${plan.durationDays} days access`
        : billingLabel(plan.billingCycle);

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
      <div className="border-b border-slate-100 p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
            <Crown className="h-5 w-5 text-blue-600" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Order Summary
            </h2>
            <p className="text-xs text-slate-500">
              Review your subscription
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-violet-50 p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Selected Plan
            </span>

            <span className="text-xs font-semibold text-slate-500">
              {billingLabel(plan.billingCycle)}
            </span>
          </div>

          <h3 className="text-2xl font-extrabold text-slate-900">
            {plan.name}
          </h3>

          {plan.description && (
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {plan.description}
            </p>
          )}

          <div className="mt-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Plan Price
              </p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                {price}
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
              <CalendarDays className="h-4 w-4 text-blue-600" />
              {durationLabel}
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <h3 className="mb-4 text-sm font-bold text-slate-900">
          What's Included
        </h3>

        {plan.features.length > 0 ? (
          <ul className="space-y-3">
            {plan.features.map((feature, index) => (
              <li
                key={`${feature}-${index}`}
                className="flex items-start gap-3 text-sm text-slate-600"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                  <Check className="h-3 w-3 text-emerald-600" />
                </span>
                <span className="leading-5">{feature}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">
            Plan features will be available after activation.
          </p>
        )}

        <div className="my-6 border-t border-slate-100" />

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-semibold text-slate-700">{price}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Discount</span>
            <span className="font-semibold text-emerald-600">₹0.00</span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Total Amount
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Inclusive of applicable charges
              </p>
            </div>

            <p className="text-xl font-extrabold text-blue-700">
              {price}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-bold text-emerald-800">
              Secure & Protected
            </p>
            <p className="mt-1 text-xs leading-5 text-emerald-700">
              Your payment is securely processed through Razorpay. Your
              subscription activates after successful payment verification.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
