
import type {
  AdminUsersQuery,
  AdminUsersResponse,
} from "../types/admin-users.types";

export const adminUsersService = {
  async getUsers(
    query: AdminUsersQuery
  ): Promise<AdminUsersResponse> {
    const params = new URLSearchParams({
      search: query.search,
      page: String(query.page),
      limit: String(query.limit),
    });

    const response = await fetch(
      `/api/admin/users?${params.toString()}`,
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
      throw new Error(data.message || "Failed to fetch users.");
    }

    return data as AdminUsersResponse;
  },
};
