
import type {
  AdminPaymentReportFilters,
  AdminPaymentReportResponse,
} from "@/features/admin/types/admin-payment-reports.types";

export const adminPaymentReportsService = {
  async getReport(
    filters: AdminPaymentReportFilters
  ): Promise<AdminPaymentReportResponse> {
    const params = new URLSearchParams();

    if (filters.from) {
      params.set("from", filters.from);
    }

    if (filters.to) {
      params.set("to", filters.to);
    }

    const response = await fetch(
      `/api/admin/payments/reports?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      }
    );

    const data: AdminPaymentReportResponse =
      await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to fetch payment report."
      );
    }

    return data;
  },
};
