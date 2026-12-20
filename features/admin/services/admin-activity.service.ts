
import type {
  AdminActivityResponse,
} from "../types/admin-activity.types";

export const adminActivityService = {
  async getActivity(): Promise<AdminActivityResponse> {
    const response = await fetch("/api/admin/activity", {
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
        data.message || "Failed to fetch live activity."
      );
    }

    return data as AdminActivityResponse;
  },
};
