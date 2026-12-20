
export interface AdminGuestVisitor {
  _id: string;
  visitorId: string;
  ipAddress: string;
  userAgent: string;
  browser: string;
  browserVersion: string;
  os: string;
  deviceType: "desktop" | "mobile" | "tablet" | "unknown";
  country: string;
  state: string;
  city: string;
  firstVisit: string;
  lastSeen: string;
  lastPath: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminGuestStats {
  totalVisitors: number;
  onlineVisitors: number;
  offlineVisitors: number;
}

export interface AdminGuestPagination {
  page: number;
  limit: number;
  totalVisitors: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface AdminGuestsResponse {
  success: boolean;
  visitors: AdminGuestVisitor[];
  stats: AdminGuestStats;
  pagination: AdminGuestPagination;
  message?: string;
}
