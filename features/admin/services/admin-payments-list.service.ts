
import type {
  AdminPaymentFilters,
  AdminPaymentResponse,
} from "@/features/admin/types/admin-payments.types";

interface GetPaymentsParams {
  filters: AdminPaymentFilters;
  page: number;
  limit: number;
}

interface PaymentApprovalResponse {
  success: boolean;
  message: string;
  approvalStatus?: "approved" | "rejected";
  subscriptionId?: string;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Request failed.");
  }

  return data as T;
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

    if (filters.approvalStatus) {
      params.set("approvalStatus", filters.approvalStatus);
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

    return parseResponse<AdminPaymentResponse>(response);
  },

  async approvePayment(
    paymentId: string
  ): Promise<PaymentApprovalResponse> {
    const response = await fetch(
      `/api/admin/payments/${paymentId}/approval`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "approve",
        }),
      }
    );

    return parseResponse<PaymentApprovalResponse>(response);
  },

  async rejectPayment(
    paymentId: string,
    rejectionReason: string
  ): Promise<PaymentApprovalResponse> {
    const response = await fetch(
      `/api/admin/payments/${paymentId}/approval`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "reject",
          rejectionReason,
        }),
      }
    );

    return parseResponse<PaymentApprovalResponse>(response);
  },
};
