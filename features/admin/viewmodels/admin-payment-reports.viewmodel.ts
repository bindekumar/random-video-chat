
"use client";

import { useCallback, useState } from "react";

import { adminPaymentReportsService } from "@/features/admin/services/admin-payment-reports.service";

import type {
  AdminPaymentReport,
  AdminPaymentReportFilters,
} from "@/features/admin/types/admin-payment-reports.types";

export function useAdminPaymentReportsViewModel() {
  const [report, setReport] = useState<AdminPaymentReport>({
    total: 0,
    success: 0,
    failed: 0,
    pending: 0,
    refunded: 0,
    totalRevenueInPaise: 0,
  });

  const [filters, setFilters] =
    useState<AdminPaymentReportFilters>({
      from: "",
      to: "",
    });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchReport = useCallback(
    async (currentFilters = filters) => {
      try {
        setLoading(true);
        setError("");

        const response =
          await adminPaymentReportsService.getReport(
            currentFilters
          );

        setReport(response.report);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to generate report."
        );
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  const updateFilter = (
    name: keyof AdminPaymentReportFilters,
    value: string
  ) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetFilters = () => {
    const defaultFilters = {
      from: "",
      to: "",
    };

    setFilters(defaultFilters);
    fetchReport(defaultFilters);
  };

  return {
    report,
    filters,
    loading,
    error,
    fetchReport,
    updateFilter,
    resetFilters,
  };
}
