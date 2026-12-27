
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { checkoutService } from "../services/checkout.service";

import type {
  CheckoutPlan,
  RazorpayPaymentResponse,
} from "../types/checkout.types";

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
      existingScript.addEventListener("load", () => resolve(true), {
        once: true,
      });

      existingScript.addEventListener("error", () => resolve(false), {
        once: true,
      });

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

export function useCheckoutViewModel() {
  const router = useRouter();

  const [plan, setPlan] = useState<CheckoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadCheckoutPlan = useCallback(async () => {
    setLoading(true);
    setError("");
    setPlan(null);

    try {
      const params = new URLSearchParams(window.location.search);

      const planId = params.get("planId");
      const planSlug = params.get("plan");

      if (!planId && !planSlug) {
        throw new Error("Please select a subscription plan first.");
      }

      const plans = await checkoutService.getPlans();

      const selectedPlan = plans.find((item) => {
        return (
          (planId && item._id === planId) ||
          (planSlug && item.slug === planSlug)
        );
      });

      if (!selectedPlan) {
        throw new Error("Selected subscription plan is not available.");
      }

      setPlan(selectedPlan);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load checkout details."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCheckoutPlan();
  }, [loadCheckoutPlan]);

  const formatPrice = useCallback((priceInPaise: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(priceInPaise / 100);
  }, []);

  const billingLabel = useCallback((billingCycle: string) => {
    switch (billingCycle) {
      case "monthly":
        return "Monthly";
      case "yearly":
        return "Yearly";
      case "lifetime":
        return "Lifetime";
      default:
        return billingCycle;
    }
  }, []);

  // Demo payment: no real money is collected.
  const handleDemoPayment = useCallback(async () => {
    if (!plan || paymentLoading) {
      return;
    }

    setError("");
    setSuccessMessage("");
    setPaymentLoading(true);

    try {
      const result = await checkoutService.createDemoPayment(plan._id);

      if (!result.success || !result.payment?.id) {
        throw new Error(
          result.message || "Unable to complete demo payment."
        );
      }

      setSuccessMessage(
        "Demo payment recorded successfully. Your subscription is pending admin approval."
      );

      setTimeout(() => {
        router.push("/dashboard");
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Demo payment failed. Please try again."
      );

      setPaymentLoading(false);
    }
  }, [plan, paymentLoading, router]);

  // Real Razorpay payment.
  const handlePayment = useCallback(async () => {
    if (!plan || paymentLoading) {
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

      const orderResponse = await checkoutService.createOrder(plan._id);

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
        description: `${plan.name} Subscription`,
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
                verification.message || "Payment verification failed."
              );
            }

            setSuccessMessage(
              "Payment verified successfully. Your subscription is pending admin approval."
            );

            setTimeout(() => {
              router.push("/dashboard");
            }, 1800);
          } catch (verificationError) {
            setSuccessMessage("");
            setError(
              verificationError instanceof Error
                ? verificationError.message
                : "Payment verification failed. Please contact support."
            );

            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setError("Payment was cancelled. You can try again.");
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
  }, [plan, paymentLoading, router]);

  return {
    plan,
    loading,
    paymentLoading,
    error,
    successMessage,
    setPaymentLoading,
    setSuccessMessage,
    formatPrice,
    billingLabel,
    loadCheckoutPlan,
    handlePayment,
    handleDemoPayment,
  };
}
