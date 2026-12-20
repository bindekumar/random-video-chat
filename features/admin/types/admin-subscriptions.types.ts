
export type SubscriptionBillingCycle =
  | "monthly"
  | "yearly"
  | "lifetime";

export type SubscriptionStatus =
  | "active"
  | "expired"
  | "cancelled"
  | "suspended";

export type SubscriptionSource =
  | "manual"
  | "razorpay"
  | "stripe";

// Subscription Plan
export interface AdminSubscriptionPlan {
  _id: string;
  name: string;
  slug: string;
  description: string;
  billingCycle: SubscriptionBillingCycle;
  priceInPaise: number;
  durationDays: number | null;
  currency: "INR";
  features: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// Create / Update Plan
export interface AdminSubscriptionPlanInput {
  name: string;
  slug: string;
  description?: string;
  billingCycle: SubscriptionBillingCycle;
  priceInPaise: number;
  durationDays: number | null;
  features: string[];
  isActive: boolean;
  sortOrder: number;
}

// User information
export interface AdminSubscriptionUser {
  _id: string;
  username: string;
  email: string;
}

// User Subscription
export interface AdminUserSubscription {
  _id: string;
  userId: AdminSubscriptionUser | string;
  planId: AdminSubscriptionPlan | string;
  status: SubscriptionStatus;
  source: SubscriptionSource;
  startsAt: string;
  expiresAt: string | null;
  autoRenew: boolean;
  cancelledAt: string | null;
  amountPaidInPaise: number;
  currency: "INR";
  paymentReference: string | null;
  grantedBy: string | null;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

// Manual Premium Activation
export interface AdminGrantSubscriptionInput {
  userId: string;
  planId: string;
  durationDays?: number | null;
  adminNote?: string;
}

// Extend Subscription
export interface AdminExtendSubscriptionInput {
  subscriptionId: string;
  additionalDays: number;
  adminNote?: string;
}

// Update Subscription Status
export interface AdminUpdateSubscriptionStatusInput {
  subscriptionId: string;
  status: SubscriptionStatus;
  adminNote?: string;
}

// Pagination
export interface AdminSubscriptionsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// API Response
export interface AdminSubscriptionPlansResponse {
  success: boolean;
  plans: AdminSubscriptionPlan[];
}

export interface AdminUserSubscriptionsResponse {
  success: boolean;
  subscriptions: AdminUserSubscription[];
  pagination: AdminSubscriptionsPagination;
}

export interface AdminSubscriptionResponse {
  success: boolean;
  message?: string;
  subscription?: AdminUserSubscription;
}

// Dashboard Statistics
export interface AdminSubscriptionStats {
  totalPlans: number;
  activePlans: number;
  totalSubscribers: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  cancelledSubscriptions: number;
  suspendedSubscriptions: number;
  monthlyRevenueInPaise: number;
  totalRevenueInPaise: number;
}
