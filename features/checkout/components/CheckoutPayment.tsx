"use client";

import { useEffect, useRef } from "react";

import {
  CreditCard,
  ShieldCheck,
  LockKeyhole,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
} from "lucide-react";

interface CheckoutPaymentProps {
  loading: boolean;
  error: string;
  successMessage: string;
  onPayment: () => void;
  onDemoPayment: () => void;
}

export default function CheckoutPayment({
  loading,
  error,
  successMessage,
  onPayment,
  onDemoPayment,
}: CheckoutPaymentProps) {
  const clickLock = useRef(false);

  useEffect(() => {
    if (!loading) {
      clickLock.current = false;
    }
  }, [loading]);

  const handlePaymentClick = () => {
    if (loading || clickLock.current) return;

    clickLock.current = true;
    onPayment();
  };

  const handleDemoPaymentClick = () => {
    if (loading || clickLock.current) return;

    clickLock.current = true;
    onDemoPayment();
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-7">
      <div className="mb-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
          <CreditCard className="h-6 w-6 text-blue-600" />
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Complete Your Payment
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Choose Razorpay for a real payment or Demo Payment for testing.
          Your subscription activates only after admin approval.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <ShieldCheck className="mb-2 h-5 w-5 text-emerald-600" />
          <p className="text-sm font-semibold text-slate-900">
            Secure Payment
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Protected checkout
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <LockKeyhole className="mb-2 h-5 w-5 text-blue-600" />
          <p className="text-sm font-semibold text-slate-900">
            Admin Approval
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Required for activation
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p className="text-sm leading-6 text-red-700">{error}</p>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-sm leading-6 text-emerald-700">
            {successMessage}
          </p>
        </div>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={handlePaymentClick}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-blue-200 transition hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <LockKeyhole className="h-5 w-5" />
              Pay Securely with Razorpay
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDemoPaymentClick}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-6 py-4 text-base font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <FlaskConical className="h-5 w-5" />
              Try Demo Payment
            </>
          )}
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
        <p className="text-xs leading-5 text-amber-800">
          Demo payment does not collect real money. It creates a test
          payment record that requires admin approval.
        </p>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        <span>Subscription activation requires admin approval.</span>
      </div>
    </section>
  );
}
