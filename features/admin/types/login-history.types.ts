
export type LoginHistoryStatus = "success" | "failed";

export type LoginHistoryRole = "user" | "admin" | "unknown";

export interface AdminLoginHistoryUser {
  _id: string;
  username: string;
  email: string;
}

export interface AdminLoginHistoryRecord {
  _id: string;
  userId: AdminLoginHistoryUser | null;
  email: string;
  role: LoginHistoryRole;
  status: LoginHistoryStatus;
  ipAddress: string;
  userAgent: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLoginHistoryFilters {
  search: string;
  status: string;
  role: string;
  from: string;
  to: string;
}

export interface AdminLoginHistoryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminLoginHistoryResponse {
  success: boolean;
  records: AdminLoginHistoryRecord[];
  pagination: AdminLoginHistoryPagination;
  message?: string;
}
