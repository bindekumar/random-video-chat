export type ChatMode = "text" | "video";

export type UserPlanType = "free" | "pro" | "vip";

export interface UserSubscriptionInfo {
  isPremium: boolean;
  planType: UserPlanType;
  planName?: string;
  planExpiresAt?: string | null;
  subscriptionStatus?: "active" | "expired" | "cancelled" | "suspended";
}

export interface DashboardUser extends UserSubscriptionInfo{
  _id: string;
  username: string;
  email: string;
}

export interface DashboardApiResponse {
  success: boolean;
  message?: string;
  user: DashboardUser;
}

export interface ActiveUsersResponse {
  count: number;
}

export interface MatchFoundResponse {
  roomId: string;
  partner: {
    username: string;
  };
}
