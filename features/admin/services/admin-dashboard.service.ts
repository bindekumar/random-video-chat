import { AdminStatsResponse } from "../types/admin-dashboard.types";


export class AdminDashboardServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = "AdminDashboardServiceError";
  }
}

export async function fetchAdminStats(
  token: string | null
): Promise<AdminStatsResponse> {
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch("/api/admin/stats", {
      method: "GET",
      headers,
      cache: "no-store",
    });
  } catch {
    throw new AdminDashboardServiceError(
      "Network error while fetching live stats.",
      503
    );
  }

  let data: AdminStatsResponse;

  try {
    const rawText = await response.text();
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new AdminDashboardServiceError(
      `Server returned an unexpected response (${response.status}).`,
      response.status
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new AdminDashboardServiceError(
      data.message || "Admin authentication required.",
      response.status
    );
  }

  if (!response.ok || !data.success || !data.stats) {
    throw new AdminDashboardServiceError(
      data.message || "Failed to load live statistics.",
      response.status
    );
  }

  return data;
}
