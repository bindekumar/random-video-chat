export type BillingCycle = "monthly" | "yearly" | "lifetime";

export interface SubscriptionPlan {
  _id: string;
  name: string;
  slug: string;
  description: string;
  billingCycle: BillingCycle;
  priceInPaise: number;
  durationDays: number | null;
  currency: string;
  features: string[];
}

export interface PlansApiResponse {
  success: boolean;
  message?: string;
  plans: SubscriptionPlan[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface PremiumBenefit {
  title: string;
  description: string;
  icon: "globe" | "credit-card" | "shield";
  color: string;
}
