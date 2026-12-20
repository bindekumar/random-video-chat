export interface LiveStats {
  activeMembers: number;
  inQueue: number;
  totalMembers: number;
  updatedAt: string;
}

export interface AdminDashboardUser {
  username?: string;
  role?: string;
}

export interface AdminStatsResponse {
  success?: boolean;
  message?: string;
  stats?: LiveStats;
  admin?: AdminDashboardUser;
}

export interface AdminDashboardState {
  stats: LiveStats;
  adminName: string;
  loading: boolean;
  refreshing: boolean;
  autoRefresh: boolean;
  error: string | null;
}