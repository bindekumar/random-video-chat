
import type {
  AdminPaymentFilters,
  AdminPaymentResponse,
} from "@/features/admin/types/admin-payments.types";

interface GetPaymentsParams {
  filters: AdminPaymentFilters;
  page: number;
  limit: number;
}

export const adminPaymentsListService = {
  async getPayments({
    filters,
    page,
    limit,
  }: GetPaymentsParams): Promise<AdminPaymentResponse> {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", String(limit));

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.gateway) {
      params.set("gateway", filters.gateway);
    }

    if (filters.from) {
      params.set("from", filters.from);
    }

    if (filters.to) {
      params.set("to", filters.to);
    }

    const response = await fetch(
      `/api/admin/payments?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to fetch payments."
      );
    }

    return data as AdminPaymentResponse;
  },
};
