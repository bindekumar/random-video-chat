"use client";

import {
  CheckCircle2,
  Crown,
  Loader2,
  ArrowRight,
  Clock3,
} from "lucide-react";

import type {
  BillingCycle,
  SubscriptionPlan,
} from "../types/premium.types";

interface PremiumPlanCardProps {
  plan: SubscriptionPlan;
  index: number;
  loadingPlan: string | null;
  billingLabels: Record<BillingCycle, string>;
  onCheckout: (plan: SubscriptionPlan) => void;
  formatPrice: (priceInPaise: number, currency?: string) => string;
}

export default function PremiumPlanCard({
  plan,
  index,
  loadingPlan,
  billingLabels,
  onCheckout,
  formatPrice,
}: PremiumPlanCardProps) {
  const isLoading = loadingPlan === plan._id;

  const billingDescription =
    plan.billingCycle === "lifetime"
      ? "One-time payment"
      : plan.durationDays
        ? `${plan.durationDays} days access`
        : `${billingLabels[plan.billingCycle]} subscription`;

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8 ${
        index === 1
          ? "border-blue-300 shadow-blue-100"
          : "border-slate-200"
      }`}
    >
      {index === 1 && (
        <div className="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white">
          <span className="inline-flex items-center gap-1">
            <Crown className="h-3.5 w-3.5" />
            Popular
          </span>
        </div>
      )}

      <div className="mb-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Crown className="h-6 w-6" />
        </div>

        <h3 className="text-xl font-black text-slate-900">
          {plan.name}
        </h3>

        <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">
          {plan.description || "Explore the benefits of this subscription plan."}
        </p>
      </div>

      <div className="mb-6 rounded-2xl bg-slate-50 p-5">
        <div className="flex flex-wrap items-baseline gap-1">
          <span className="text-3xl font-black tracking-tight text-slate-900">
            {formatPrice(plan.priceInPaise, plan.currency)}
          </span>
        </div>

        <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Clock3 className="h-4 w-4" />
          {billingDescription}
        </p>

        <p className="mt-1 text-xs font-bold text-blue-600">
          {billingLabels[plan.billingCycle]} Plan
        </p>
      </div>

      <div className="flex-1">
        <p className="mb-4 text-xs font-black uppercase tracking-widest text-slate-400">
          Plan Features
        </p>

        {plan.features.length > 0 ? (
          <ul className="space-y-3">
            {plan.features.map((feature, featureIndex) => (
              <li
                key={`${plan._id}-${featureIndex}`}
                className="flex items-start gap-3 text-sm text-slate-600"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">
            No features have been listed for this plan.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onCheckout(plan)}
        disabled={loadingPlan !== null}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Redirecting...
          </>
        ) : (
          <>
            Continue to Checkout
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </article>
  );
}
