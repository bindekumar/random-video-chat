"use client";

import { AlertCircle, Loader2, RefreshCw, Sparkles } from "lucide-react";

import PremiumPlanCard from "./PremiumPlanCard";

import type {
  BillingCycle,
  SubscriptionPlan,
} from "../types/premium.types";

interface PremiumPlansSectionProps {
  loading: boolean;
  error: string;
  plans: SubscriptionPlan[];
  filteredPlans: SubscriptionPlan[];
  loadingPlan: string | null;
  billingLabels: Record<BillingCycle, string>;
  onRetry: () => void;
  onCheckout: (plan: SubscriptionPlan) => void;
  formatPrice: (priceInPaise: number, currency?: string) => string;
}

export default function PremiumPlansSection({
  loading,
  error,
  plans,
  filteredPlans,
  loadingPlan,
  billingLabels,
  onRetry,
  onCheckout,
  formatPrice,
}: PremiumPlansSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
          <Sparkles className="h-4 w-4" />
          Subscription Plans
        </div>

        <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          Find the Right Plan for You
        </h2>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          Compare available plans, explore their features and choose
          the subscription that works best for you.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-3xl border border-slate-200 bg-white">
          <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          <p className="text-sm font-semibold text-slate-500">
            Loading subscription plans...
          </p>
        </div>
      ) : error ? (
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-red-100 bg-red-50 px-6 py-12 text-center">
          <AlertCircle className="mb-4 h-10 w-10 text-red-500" />

          <h3 className="text-lg font-bold text-slate-900">
            Unable to Load Plans
          </h3>

          <p className="mt-2 text-sm text-slate-600">
            {error}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Sparkles className="mx-auto mb-4 h-10 w-10 text-slate-300" />

          <h3 className="text-lg font-bold text-slate-900">
            No Subscription Plans Available
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Please check again later. New plans may be added soon.
          </p>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="text-sm font-semibold text-slate-500">
            No plans are available for this billing period.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan, index) => (
            <PremiumPlanCard
              key={plan._id}
              plan={plan}
              index={index}
              loadingPlan={loadingPlan}
              billingLabels={billingLabels}
              onCheckout={onCheckout}
              formatPrice={formatPrice}
            />
          ))}
        </div>
      )}

      {!loading && !error && plans.length > 0 && (
        <p className="mt-8 text-center text-xs text-slate-400">
          Showing {filteredPlans.length} of {plans.length} available plans.
        </p>
      )}
    </section>
  );
}
