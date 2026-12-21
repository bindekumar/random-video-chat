
import mongoose from "mongoose";

import Payment from "@/features/admin/models/Payment.model";

import type {
  PaymentGateway,
  PaymentStatus,
} from "@/features/admin/models/Payment.model";

interface CreatePaymentInput {
  userId: string;
  planId: string;
  subscriptionId?: string | null;
  amountInPaise: number;
  gateway: PaymentGateway;
  paymentReference?: string | null;
  gatewayOrderId?: string | null;
  metadata?: Record<string, unknown>;
}

interface UpdatePaymentStatusInput {
  paymentId: string;
  status: PaymentStatus;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
  failureReason?: string;
  refundReference?: string;
}

export const adminPaymentsService = {
  async createPayment(data: CreatePaymentInput) {
    if (
      !mongoose.isValidObjectId(data.userId) ||
      !mongoose.isValidObjectId(data.planId)
    ) {
      throw new Error("Invalid user or plan ID.");
    }

    if (
      data.subscriptionId &&
      !mongoose.isValidObjectId(data.subscriptionId)
    ) {
      throw new Error("Invalid subscription ID.");
    }

    if (
      !Number.isInteger(data.amountInPaise) ||
      data.amountInPaise < 0
    ) {
      throw new Error("Invalid payment amount.");
    }

    return Payment.create({
      userId: data.userId,
      planId: data.planId,
      subscriptionId: data.subscriptionId || null,
      amountInPaise: data.amountInPaise,
      currency: "INR",
      gateway: data.gateway,
      paymentReference: data.paymentReference || null,
      gatewayOrderId: data.gatewayOrderId || null,
      metadata: data.metadata || {},
      status: "pending",
    });
  },

  async updatePaymentStatus(data: UpdatePaymentStatusInput) {
    if (!mongoose.isValidObjectId(data.paymentId)) {
      throw new Error("Invalid payment ID.");
    }

    const payment = await Payment.findById(data.paymentId);

    if (!payment) {
      throw new Error("Payment not found.");
    }

    const previousStatus = payment.status;

    if (
      previousStatus === "refunded" ||
      previousStatus === "failed" ||
      (previousStatus === "success" && data.status !== "refunded")
    ) {
      throw new Error("Payment status cannot be changed.");
    }

    if (
      data.status === "refunded" &&
      previousStatus !== "success"
    ) {
      throw new Error("Only successful payments can be refunded.");
    }

    payment.status = data.status;

    if (data.gatewayPaymentId) {
      payment.gatewayPaymentId = data.gatewayPaymentId;
    }

    if (data.gatewaySignature) {
      payment.gatewaySignature = data.gatewaySignature;
    }

    if (data.failureReason) {
      payment.failureReason = data.failureReason;
    }

    if (data.status === "success") {
      payment.paidAt = new Date();
      payment.failureReason = "";
    }

    if (data.status === "refunded") {
      payment.refundReference = data.refundReference || null;
      payment.refundedAt = new Date();
    }

    await payment.save();

    return payment;
  },
};
