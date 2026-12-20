import { AdminLoginCredentials, AdminLoginResponse } from "../types/admin.types";

export class AdminServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = "AdminServiceError";
  }
}

export async function loginAdmin(
  credentials: AdminLoginCredentials
): Promise<AdminLoginResponse> {
  let response: Response;

  try {
    response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      }),
    });
  } catch {
    throw new AdminServiceError(
      "Unable to reach the server. Please check your connection.",
      503
    );
  }

  const rawText = await response.text();

  let data: AdminLoginResponse;

  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new AdminServiceError(
      `Server returned an unexpected response (${response.status}).`,
      response.status
    );
  }

  if (!response.ok || !data.success) {
    throw new AdminServiceError(
      data.message || "Invalid email or password.",
      response.status
    );
  }

  if (data.user?.role !== "admin") {
    throw new AdminServiceError(
      "Access denied: Admin role is required for this panel.",
      403
    );
  }

  if (!data.token) {
    throw new AdminServiceError(
      "Authentication token was not received.",
      500
    );
  }

  localStorage.setItem("token", data.token);

  return data;
}
