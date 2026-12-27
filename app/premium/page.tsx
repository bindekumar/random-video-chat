"use client";

import { Sparkles } from "lucide-react";

import { usePremiumViewModel } from "@/features/premium/viewmodels/premium.viewmodel";

import PremiumHeader from "@/features/premium/components/PremiumHeader";
import PremiumHero from "@/features/premium/components/PremiumHero";
import PremiumBillingSelector from "@/features/premium/components/PremiumBillingSelector";
import PremiumPlansSection from "@/features/premium/components/PremiumPlansSection";
import PremiumBenefits from "@/features/premium/components/PremiumBenefits";
import PremiumFAQ from "@/features/premium/components/PremiumFAQ";
import PremiumCTA from "@/features/premium/components/PremiumCTA";
import PremiumFooter from "@/features/premium/components/PremiumFooter";

export default function PremiumPage() {
  const {
    plans,
    billingCycle,
    setBillingCycle,
    availableCycles,
    filteredPlans,
    openFaq,
    loadingPlan,
    loading,
    error,
    faqs,
    benefits,
    billingLabels,
    fetchPlans,
    handleCheckout,
    toggleFaq,
    formatPrice,
    goToDashboard,
    goBack,
    goHome,
    goToPrivacy,
    goToTerms,
    goToSupport,
  } = usePremiumViewModel();

  return (
    <main className="min-h-screen overflow-hidden bg-slate-50">
      <PremiumHeader
        onBack={goBack}
        onDashboard={goToDashboard}
      />

      <div className="relative">
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-violet-100/60 blur-3xl" />

        <div className="relative">
          <PremiumHero />

          <PremiumBillingSelector
            availableCycles={availableCycles}
            billingCycle={billingCycle}
            billingLabels={billingLabels}
            onChange={setBillingCycle}
          />

          <PremiumPlansSection
            loading={loading}
            error={error}
            plans={plans}
            filteredPlans={filteredPlans}
            loadingPlan={loadingPlan}
            billingLabels={billingLabels}
            onRetry={fetchPlans}
            onCheckout={handleCheckout}
            formatPrice={formatPrice}
          />

          <PremiumBenefits benefits={benefits} />

          <PremiumFAQ
            faqs={faqs}
            openFaq={openFaq}
            onToggle={toggleFaq}
          />

          <PremiumCTA onDashboard={goToDashboard} />
        </div>
      </div>

      <PremiumFooter
        onHome={goHome}
        onPrivacy={goToPrivacy}
        onTerms={goToTerms}
        onSupport={goToSupport}
      />
    </main>
  );
}
