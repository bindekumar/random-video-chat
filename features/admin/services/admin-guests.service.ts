
import type {
  AdminGuestsResponse,
} from "../types/admin-guests.types";

export interface AdminGuestsQuery {
  search: string;
  page: number;
  limit: number;
  fromDate?: string;
  toDate?: string;
  visitorType?: "all" | "new" | "active";
}

export const adminGuestsService = {
  async getGuests(
    query: AdminGuestsQuery
  ): Promise<AdminGuestsResponse> {
    const params = new URLSearchParams({
      search: query.search,
      page: String(query.page),
      limit: String(query.limit),
    });

    if (query.fromDate) {
      params.set("fromDate", query.fromDate);
    }

    if (query.toDate) {
      params.set("toDate", query.toDate);
    }

    if (query.visitorType) {
      params.set("visitorType", query.visitorType);
    }

    const response = await fetch(
      `/api/admin/guests?${params.toString()}`,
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
        data.message || "Failed to fetch guest visitors."
      );
    }

    return data as AdminGuestsResponse;
  },
};
