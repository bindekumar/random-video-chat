
import type {
  AdminSubscriptionPlan,
  AdminSubscriptionPlanInput,
  AdminSubscriptionPlansResponse,
} from "../types/admin-subscriptions.types";

interface AdminSubscriptionPlanMutationResponse {
  success: boolean;
  message?: string;
  plan: AdminSubscriptionPlan;
}

export const adminSubscriptionsService = {
  // Get all subscription plans
  async getSubscriptionPlans(): Promise<AdminSubscriptionPlansResponse> {
    const response = await fetch("/api/admin/subscriptions", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to fetch subscription plans."
      );
    }

    return data as AdminSubscriptionPlansResponse;
  },

  // Create subscription plan
  async createSubscriptionPlan(
    input: AdminSubscriptionPlanInput
  ): Promise<AdminSubscriptionPlanMutationResponse> {
    const response = await fetch("/api/admin/subscriptions", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to create subscription plan."
      );
    }

    return data as AdminSubscriptionPlanMutationResponse;
  },

  // Update subscription plan
  async updateSubscriptionPlan(
    id: string,
    input: Partial<AdminSubscriptionPlanInput>
  ): Promise<AdminSubscriptionPlanMutationResponse> {
    const response = await fetch(
      `/api/admin/subscriptions/${id}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to update subscription plan."
      );
    }

    return data as AdminSubscriptionPlanMutationResponse;
  },

  // Activate / Deactivate subscription plan
  async toggleSubscriptionPlan(
    id: string,
    isActive: boolean
  ): Promise<AdminSubscriptionPlanMutationResponse> {
    return this.updateSubscriptionPlan(id, { isActive });
  },
};
