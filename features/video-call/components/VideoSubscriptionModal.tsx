
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Crown,
  Loader2,
  X,
  CreditCard,
  ShieldCheck,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  ArrowLeft,
} from "lucide-react";

import type {
  CheckoutBillingCycle,
  CheckoutPlan,
  RazorpayPaymentResponse,
} from "@/features/checkout/types/checkout.types";

import { checkoutService } from "@/features/checkout/services/checkout.service";

interface Props {
  onClose: () => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme: {
    color: string;
  };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: {
    ondismiss: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: string,
    callback: (response: {
      error?: {
        description?: string;
        reason?: string;
      };
    }) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (
      options: RazorpayOptions
    ) => RazorpayInstance;
  }
}

const billingLabels: Record<CheckoutBillingCycle, string> = {
  monthly: "Monthly",
  yearly: "Yearly",
  lifetime: "Lifetime",
};

function formatPrice(price: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price / 100);
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    ) as HTMLScriptElement | null;

    if (existingScript) {
      existingScript.addEventListener(
        "load",
        () => resolve(true),
        { once: true }
      );

      existingScript.addEventListener(
        "error",
        () => resolve(false),
        { once: true }
      );

      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function VideoSubscriptionModal({
  onClose,
}: Props) {
  const [plans, setPlans] = useState<CheckoutPlan[]>([]);
  const [cycle, setCycle] =
    useState<CheckoutBillingCycle>("monthly");

  const [selectedPlan, setSelectedPlan] =
    useState<CheckoutPlan | null>(null);

  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // LOAD PLANS
  useEffect(() => {
    let active = true;

    async function loadPlans() {
      try {
        setLoading(true);
        setError("");

        const result = await checkoutService.getPlans();

        if (active) {
          setPlans(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load subscription plans."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPlans();

    return () => {
      active = false;
    };
  }, []);

  const availableCycles = useMemo(
    () =>
      Array.from(
        new Set(plans.map((plan) => plan.billingCycle))
      ),
    [plans]
  );

  useEffect(() => {
    if (
      availableCycles.length > 0 &&
      !availableCycles.includes(cycle)
    ) {
      setCycle(availableCycles[0]);
    }
  }, [availableCycles, cycle]);

  const filteredPlans = plans.filter(
    (plan) => plan.billingCycle === cycle
  );

  // SELECT PLAN
  function handleSelectPlan(plan: CheckoutPlan) {
    setSelectedPlan(plan);
    setError("");
    setSuccessMessage("");
  }

  // DEMO PAYMENT
  async function handleDemoPayment() {
    if (!selectedPlan || paymentLoading || paymentCompleted) {
      return;
    }

    setError("");
    setSuccessMessage("");
    setPaymentLoading(true);

    try {
      const result = await checkoutService.createDemoPayment(
        selectedPlan._id
      );

      if (!result.success || !result.payment?.id) {
        throw new Error(
          result.message || "Unable to complete demo payment."
        );
      }

      setPaymentCompleted(true);

      setSuccessMessage(
        result.message ||
          "Demo payment recorded successfully. Your subscription is pending admin approval."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Demo payment failed. Please try again."
      );
    } finally {
      setPaymentLoading(false);
    }
  }

  // RAZORPAY PAYMENT
  async function handleRazorpayPayment() {
    if (!selectedPlan || paymentLoading || paymentCompleted) {
      return;
    }

    setError("");
    setSuccessMessage("");
    setPaymentLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Unable to load Razorpay. Please check your internet connection."
        );
      }

      const orderResponse =
        await checkoutService.createOrder(selectedPlan._id);

      if (
        !orderResponse.success ||
        !orderResponse.order?.id ||
        !orderResponse.key
      ) {
        throw new Error("Unable to create payment order.");
      }

      const razorpay = new window.Razorpay({
        key: orderResponse.key,
        amount: orderResponse.order.amount,
        currency: orderResponse.order.currency,
        name: "VChatz",
        description: `${selectedPlan.name} Subscription`,
        order_id: orderResponse.order.id,

        theme: {
          color: "#2563eb",
        },

        handler: async (response) => {
          try {
            setError("");
            setSuccessMessage("Verifying your payment...");

            const verification =
              await checkoutService.verifyPayment(response);

            if (!verification.success) {
              throw new Error(
                verification.message ||
                  "Payment verification failed."
              );
            }

            setPaymentCompleted(true);

            setSuccessMessage(
              verification.message ||
                "Payment verified successfully. Your subscription is pending admin approval."
            );
          } catch (verificationError) {
            setSuccessMessage("");

            setError(
              verificationError instanceof Error
                ? verificationError.message
                : "Payment verification failed. Please contact support."
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setError(
              "Payment was cancelled. You can try again."
            );
          },
        },
      });

      razorpay.on("payment.failed", (response) => {
        setPaymentLoading(false);

        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      razorpay.open();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );

      setPaymentLoading(false);
    }
  }

  function handleBackToPlans() {
    if (paymentLoading || paymentCompleted) {
      return;
    }

    setSelectedPlan(null);
    setError("");
    setSuccessMessage("");
  }

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscription-title"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close subscription popup"
          disabled={paymentLoading}
          className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
        >
          <X className="h-5 w-5" />
        </button>

        {/* HEADER */}
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
            <Crown className="h-6 w-6" />
          </div>

          <h2
            id="subscription-title"
            className="text-2xl font-extrabold text-slate-900"
          >
            {paymentCompleted
              ? "Payment Submitted"
              : selectedPlan
                ? "Complete Your Payment"
                : "Choose Your Subscription"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {paymentCompleted
              ? "Your payment is waiting for administrator approval."
              : selectedPlan
                ? "Choose your preferred payment method."
                : "Unlock more ways to connect on VChatz."}
          </p>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading subscription plans...
          </div>
        ) : error && plans.length === 0 ? (
          <div className="py-10 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
            <p className="mt-3 text-sm text-red-600">{error}</p>
          </div>
        ) : paymentCompleted ? (
          /* PAYMENT SUCCESS / PENDING APPROVAL */
          <div className="mt-7">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />

              <h3 className="mt-3 text-lg font-extrabold text-emerald-900">
                Payment Successful
              </h3>

              <p className="mt-2 text-sm leading-6 text-emerald-800">
                {successMessage}
              </p>

              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
                <p className="text-sm font-bold text-amber-900">
                  <ShieldCheck className="mr-1 inline h-4 w-4" />
                  Admin Approval Required
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Your subscription will activate only after the
                  administrator approves your payment. Until then,
                  your current plan remains unchanged.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full rounded-xl bg-[#1455e8] py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Back to Video Calling
              </button>
            </div>
          </div>
        ) : selectedPlan ? (
          /* PAYMENT OPTIONS */
          <div className="mt-7">
            <button
              type="button"
              onClick={handleBackToPlans}
              className="mb-5 flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Plans
            </button>

            {/* SELECTED PLAN */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-blue-600">
                    Selected Plan
                  </p>

                  <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                    {selectedPlan.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {billingLabels[selectedPlan.billingCycle]}
                  </p>
                </div>

                <p className="text-xl font-extrabold text-slate-900">
                  {formatPrice(
                    selectedPlan.priceInPaise,
                    selectedPlan.currency
                  )}
                </p>
              </div>
            </div>

            {/* PAYMENT ERROR */}
            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4"
              >
                <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
                <p className="text-sm leading-6 text-red-700">
                  {error}
                </p>
              </div>
            )}

            {/* PAYMENT SUCCESS MESSAGE */}
            {successMessage && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-600" />
                <p className="text-sm leading-6 text-blue-700">
                  {successMessage}
                </p>
              </div>
            )}

            {/* PAYMENT METHODS */}
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleRazorpayPayment}
                disabled={paymentLoading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-4 text-sm font-bold text-white shadow-lg transition hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentLoading ? (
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
                onClick={handleDemoPayment}
                disabled={paymentLoading}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentLoading ? (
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
                Demo payment does not collect real money. It creates
                a test payment record that requires admin approval.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Subscription activation requires admin approval.
            </div>
          </div>
        ) : (
          /* PLAN SELECTION */
          <>
            {error && (
              <p className="mt-5 text-center text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {availableCycles.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCycle(item)}
                  className={`rounded-full border px-5 py-2 text-sm font-bold transition ${
                    cycle === item
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {billingLabels[item]}
                </button>
              ))}
            </div>

            {filteredPlans.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">
                No active plans are available for this billing period.
              </p>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {filteredPlans.map((plan) => (
                  <div
                    key={plan._id}
                    className="flex flex-col rounded-2xl border border-slate-200 p-5"
                  >
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {plan.name}
                      </h3>

                      <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">
                        {plan.description}
                      </p>

                      <p className="mt-4 text-3xl font-extrabold text-slate-900">
                        {formatPrice(
                          plan.priceInPaise,
                          plan.currency
                        )}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {billingLabels[plan.billingCycle]}
                      </p>
                    </div>

                    <div className="my-5 flex-1 space-y-3 border-t border-slate-100 pt-4">
                      {plan.features.map((feature, index) => (
                        <div
                          key={`${plan._id}-${index}`}
                          className="flex gap-2 text-sm text-slate-600"
                        >
                          <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className="mt-4 w-full rounded-xl bg-[#1455e8] py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      Subscribe
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
