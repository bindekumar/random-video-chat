
export interface AdminUser {
  _id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  lastSeen?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUsersPagination {
  page: number;
  limit: number;
  totalUsers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface AdminUsersResponse {
  success: boolean;
  message?: string;
  users: AdminUser[];
  pagination: AdminUsersPagination;
}

export interface AdminUsersQuery {
  search: string;
  page: number;
  limit: number;
}
