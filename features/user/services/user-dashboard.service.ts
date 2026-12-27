import type {
  DashboardApiResponse,
} from "../types/user-dashboard.types";

class UserDashboardService {
  async getUserProfile(token: string): Promise<DashboardApiResponse> {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to fetch user profile");
    }

    return data as DashboardApiResponse;
  }

  async logout(token: string): Promise<void> {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Logout request failed");
    }
  }
}

export const userDashboardService = new UserDashboardService();
