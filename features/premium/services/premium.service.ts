import type {
  PlansApiResponse,
  SubscriptionPlan,
} from "../types/premium.types";

const PLANS_API_URL = "/api/subscriptions/plans";

export const premiumService = {
  async getPlans(): Promise<SubscriptionPlan[]> {
    const response = await fetch(PLANS_API_URL, {
      method: "GET",
      cache: "no-store",
    });

    const data: PlansApiResponse = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to load subscription plans."
      );
    }

    return Array.isArray(data.plans) ? data.plans : [];
  },
};
