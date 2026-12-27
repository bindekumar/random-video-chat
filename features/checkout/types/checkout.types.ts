export type CheckoutBillingCycle =
  | "monthly"
  | "yearly"
  | "lifetime";

export interface CheckoutPlan {
  _id: string;
  name: string;
  slug: string;
  description: string;
  billingCycle: CheckoutBillingCycle;
  priceInPaise: number;
  durationDays: number | null;
  currency: "INR";
  features: string[];
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
}

export interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface CheckoutOrderResponse {
  success: boolean;
  order: RazorpayOrder;
  key: string;
}

export interface CheckoutVerificationResponse {
  success: boolean;
  message: string;
}
