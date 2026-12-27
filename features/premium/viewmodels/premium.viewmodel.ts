"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { premiumService } from "../services/premium.service";

import type {
  BillingCycle,
  FAQItem,
  PremiumBenefit,
  SubscriptionPlan,
} from "../types/premium.types";

export const billingLabels: Record<BillingCycle, string> = {
  monthly: "Monthly",
  yearly: "Yearly",
  lifetime: "Lifetime",
};

export const premiumFaqs: FAQItem[] = [
  {
    question: "How do I purchase a subscription?",
    answer: "Choose an available plan and continue to checkout. Available payment options will be displayed during checkout.",
  },
  {
    question: "How are subscription prices calculated?",
    answer: "All prices are displayed using the currency and pricing configured by the administrator. Prices are loaded directly from the subscription plans.",
  },
  {
    question: "Where can I see my subscription details?",
    answer: "After signing in, visit your user dashboard to check your account and subscription information.",
  },
  {
    question: "Can subscription plans change?",
    answer: "Yes. Available plans, prices and included features are managed through the administrator panel.",
  },
];

export const premiumBenefits: PremiumBenefit[] = [
  {
    title: "Dynamic Plans",
    description: "Available plans are loaded directly from the subscription database.",
    icon: "globe",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Transparent Pricing",
    description: "See the configured subscription price and billing period.",
    icon: "credit-card",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Plan Features",
    description: "Review the features configured for each subscription plan.",
    icon: "shield",
    color: "bg-emerald-50 text-emerald-600",
  },
];

export function formatPremiumPrice(
  priceInPaise: number,
  currency = "INR"
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(priceInPaise / 100);
}

export function usePremiumViewModel() {
  const router = useRouter();

  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const activePlans = await premiumService.getPlans();
      setPlans(activePlans);

      setBillingCycle((currentCycle) => {
        if (
          activePlans.length > 0 &&
          !activePlans.some((plan) => plan.billingCycle === currentCycle)
        ) {
          return activePlans[0].billingCycle;
        }

        return currentCycle;
      });
    } catch (err) {
      console.error("Premium plans fetch error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading plans."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const availableCycles = useMemo(
    () => Array.from(new Set(plans.map((plan) => plan.billingCycle))),
    [plans]
  );

  const filteredPlans = useMemo(
    () => plans.filter((plan) => plan.billingCycle === billingCycle),
    [plans, billingCycle]
  );

  const handleCheckout = useCallback(
    (plan: SubscriptionPlan) => {
      setLoadingPlan(plan._id);

      const checkoutUrl =
        `/checkout?planId=${encodeURIComponent(plan._id)}` +
        `&plan=${encodeURIComponent(plan.slug)}` +
        `&billing=${encodeURIComponent(plan.billingCycle)}`;

      router.push(checkoutUrl);
    },
    [router]
  );

  const toggleFaq = useCallback((index: number) => {
    setOpenFaq((current) => current === index ? null : index);
  }, []);

  const goToDashboard = useCallback(() => router.push("/dashboard"), [router]);
  const goBack = useCallback(() => router.back(), [router]);
  const goHome = useCallback(() => router.push("/"), [router]);
  const goToPrivacy = useCallback(() => router.push("/privacy"), [router]);
  const goToTerms = useCallback(() => router.push("/terms"), [router]);
  const goToSupport = useCallback(() => router.push("/support"), [router]);

  return {
    plans,
    billingCycle,
    setBillingCycle,
    availableCycles,
    filteredPlans,
    openFaq,
    loadingPlan,
    loading,
    error,
    faqs: premiumFaqs,
    benefits: premiumBenefits,
    billingLabels,
    fetchPlans,
    handleCheckout,
    toggleFaq,
    formatPrice: formatPremiumPrice,
    goToDashboard,
    goBack,
    goHome,
    goToPrivacy,
    goToTerms,
    goToSupport,
  };
}
