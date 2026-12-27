
export type AdminPaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "refunded";

export type AdminPaymentGateway =
  | "razorpay"
  | "stripe"
  | "manual"
  | "demo";

export type AdminPaymentApprovalStatus =
  | "not_required"
  | "pending"
  | "approved"
  | "rejected";

export interface AdminPaymentUser {
  _id: string;
  username: string;
  email: string;
}

export interface AdminPaymentPlan {
  _id: string;
  name: string;
  billingCycle: "monthly" | "yearly" | "lifetime";
}

export interface AdminPaymentSubscription {
  _id: string;
  status: "active" | "expired" | "cancelled" | "suspended";
}

export interface AdminPaymentReviewer {
  _id: string;
  username?: string;
  email?: string;
}

export interface AdminPaymentRecord {
  _id: string;
  userId: AdminPaymentUser | null;
  planId: AdminPaymentPlan | null;
  subscriptionId: AdminPaymentSubscription | null;

  amountInPaise: number;
  currency: "INR";

  status: AdminPaymentStatus;
  gateway: AdminPaymentGateway;
  approvalStatus: AdminPaymentApprovalStatus;

  reviewedBy: AdminPaymentReviewer | null;
  reviewedAt: string | null;
  rejectionReason: string | null;

  paymentReference: string | null;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;

  failureReason: string;
  refundReference: string | null;
  refundedAt: string | null;
  paidAt: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentFilters {
  search: string;
  status: string;
  gateway: string;
  approvalStatus: string;
  from: string;
  to: string;
}

export interface AdminPaymentPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminPaymentResponse {
  success: boolean;
  records: AdminPaymentRecord[];
  pagination: AdminPaymentPagination;
  message?: string;
}
