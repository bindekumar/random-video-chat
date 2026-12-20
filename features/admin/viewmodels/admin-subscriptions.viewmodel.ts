"use client";

import { useCallback, useEffect, useState } from "react";

import { adminSubscriptionsService } from "../services/admin-subscriptions.service";
import type {
  AdminSubscriptionPlan,
  AdminSubscriptionPlanInput,
} from "../types/admin-subscriptions.types";

export function useAdminSubscriptionsViewModel() {
  const [plans, setPlans] = useState<AdminSubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchPlans = useCallback(async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      const response =
        await adminSubscriptionsService.getSubscriptionPlans();

      setPlans(response.plans);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch subscription plans."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const handleSavePlan = async (
    input: AdminSubscriptionPlanInput,
    planId?: string
  ) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (planId) {
        await adminSubscriptionsService.updateSubscriptionPlan(
          planId,
          input
        );
        setMessage("Subscription plan updated successfully.");
      } else {
        await adminSubscriptionsService.createSubscriptionPlan(input);
        setMessage("Subscription plan created successfully.");
      }

      await fetchPlans(true);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save subscription plan."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePlan = async (
    planId: string,
    isActive: boolean
  ) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      await adminSubscriptionsService.toggleSubscriptionPlan(
        planId,
        isActive
      );

      setMessage(
        isActive
          ? "Subscription plan activated successfully."
          : "Subscription plan deactivated successfully."
      );

      await fetchPlans(true);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update subscription plan."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = () => {
    void fetchPlans(true);
  };

  return {
    plans,
    loading,
    saving,
    refreshing,
    error,
    message,
    fetchPlans,
    handleSavePlan,
    handleTogglePlan,
    handleRefresh,
  };
}