
import type {
  AdminLoginHistoryFilters,
  AdminLoginHistoryResponse,
} from "../types/login-history.types";

interface GetLoginHistoryParams {
  filters: AdminLoginHistoryFilters;
  page: number;
  limit: number;
}

export const adminLoginHistoryService = {
  async getLoginHistory({
    filters,
    page,
    limit,
  }: GetLoginHistoryParams): Promise<AdminLoginHistoryResponse> {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", String(limit));

    if (filters.search.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.role) {
      params.set("role", filters.role);
    }

    if (filters.from) {
      params.set("from", filters.from);
    }

    if (filters.to) {
      params.set("to", filters.to);
    }

    const response = await fetch(
      `/api/admin/login-history?${params.toString()}`,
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
        data.message || "Failed to fetch login history."
      );
    }

    return data as AdminLoginHistoryResponse;
  },
};
