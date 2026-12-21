
import LoginHistory, {
  LoginHistoryRole,
  LoginHistoryStatus,
} from "@/features/admin/models/LoginHistory.model";

interface CreateLoginHistoryInput {
  userId?: string | null;
  email: string;
  role?: LoginHistoryRole;
  status: LoginHistoryStatus;
  ipAddress?: string;
  userAgent?: string;
  failureReason?: string;
}

export async function createLoginHistory(
  data: CreateLoginHistoryInput
) {
  try {
    await LoginHistory.create({
      userId: data.userId || null,
      email: data.email.trim().toLowerCase(),
      role: data.role || "unknown",
      status: data.status,
      ipAddress: data.ipAddress || "Unknown",
      userAgent: data.userAgent || "Unknown",
      failureReason: data.failureReason,
    });

    return true;
  } catch (error) {
    // Login should not fail because history logging failed.
    console.error("Login history save error:", error);
    return false;
  }
}
