
"use client";

import Link from "next/link";
import {
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import CheckoutHeader from "@/features/checkout/components/CheckoutHeader";
import CheckoutPlanSummary from "@/features/checkout/components/CheckoutPlanSummary";
import CheckoutPayment from "@/features/checkout/components/CheckoutPayment";
import CheckoutFooter from "@/features/checkout/components/CheckoutFooter";

import { useCheckoutViewModel } from "@/features/checkout/viewmodels/checkout.viewmodel";

export default function CheckoutPage() {
  const {
    plan,
    loading,
    paymentLoading,
    error,
    successMessage,
    formatPrice,
    billingLabel,
    handlePayment,
    handleDemoPayment,
  } = useCheckoutViewModel();

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 font-sans text-slate-900">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-100/60 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-violet-100/60 blur-[140px]" />

      <CheckoutHeader />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Secure Payment
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Complete Your Order
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Review your selected subscription and choose Razorpay or Demo
            Payment. Subscription activation requires admin approval.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            Loading your selected plan...
          </div>
        ) : !plan ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-slate-200/50">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Checkout Unavailable
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {error || "Unable to load your selected subscription plan."}
            </p>

            <Link
              href="/premium"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              Choose a Plan
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-7 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <CheckoutPayment
                loading={paymentLoading}
                error={error}
                successMessage={successMessage}
                onPayment={handlePayment}
                onDemoPayment={handleDemoPayment}
              />

              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Admin Approval Required
                    </h3>

                    <p className="mt-1 text-xs leading-6 text-slate-500">
                      After successful payment verification, your payment
                      will be submitted for admin review. Your subscription
                      activates only when an administrator approves it.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-5">
              <CheckoutPlanSummary
                plan={plan}
                formatPrice={formatPrice}
                billingLabel={billingLabel}
              />
            </aside>
          </div>
        )}
      </main>

      <div className="relative z-10">
        <CheckoutFooter />
      </div>
    </div>
  );
}
