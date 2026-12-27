
import type {
  CheckoutPlan,
  CheckoutOrderResponse,
  CheckoutVerificationResponse,
  RazorpayPaymentResponse,
} from "../types/checkout.types";

export interface DemoPaymentResponse {
  success: boolean;
  payment: {
    id: string;
    reference: string;
    amountInPaise: number;
    currency: string;
    status: string;
    approvalStatus: string;
  };
  message: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong.");
  }

  return data as T;
}

export const checkoutService = {
  async getPlans(): Promise<CheckoutPlan[]> {
    const response = await fetch("/api/subscriptions/plans", {
      method: "GET",
      cache: "no-store",
    });

    const data = await handleResponse<{
      plans: CheckoutPlan[];
    }>(response);

    return data.plans;
  },

  async createOrder(
    planId: string
  ): Promise<CheckoutOrderResponse> {
    const response = await fetch("/api/payments/razorpay/create-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ planId }),
    });

    return handleResponse<CheckoutOrderResponse>(response);
  },

  async verifyPayment(
    payment: RazorpayPaymentResponse
  ): Promise<CheckoutVerificationResponse> {
    const response = await fetch("/api/payments/razorpay/verify-payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payment),
    });

    return handleResponse<CheckoutVerificationResponse>(response);
  },

  async createDemoPayment(
    planId: string
  ): Promise<DemoPaymentResponse> {
    const response = await fetch("/api/payments/demo", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ planId }),
    });

    return handleResponse<DemoPaymentResponse>(response);
  },
};
