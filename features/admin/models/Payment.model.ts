import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type PaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "refunded";

export type PaymentGateway =
  | "razorpay"
  | "stripe"
  | "manual"
  | "demo";

export type PaymentApprovalStatus =
  | "not_required"
  | "pending"
  | "approved"
  | "rejected";

export interface IPayment extends Document {
  userId: Types.ObjectId;
  planId: Types.ObjectId;
  subscriptionId: Types.ObjectId | null;

  amountInPaise: number;
  currency: "INR";

  status: PaymentStatus;
  gateway: PaymentGateway;

  approvalStatus: PaymentApprovalStatus;
  reviewedBy: Types.ObjectId | null;
  reviewedAt: Date | null;
  rejectionReason: string;

  paymentReference: string | null;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  gatewaySignature: string | null;

  failureReason: string;
  refundReference: string | null;
  refundedAt: Date | null;
  paidAt: Date | null;

  metadata: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    planId: {
      type: Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      required: true,
    },

    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "UserSubscription",
      default: null,
      index: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Amount must be an integer in paise.",
      },
    },

    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed", "refunded"],
      default: "pending",
      required: true,
      index: true,
    },

    gateway: {
      type: String,
      enum: ["razorpay", "stripe", "manual", "demo"],
      required: true,
    },

    approvalStatus: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected"],
      default: "not_required",
      required: true,
      index: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    paymentReference: {
      type: String,
      default: null,
      trim: true,
    },

    gatewayOrderId: {
      type: String,
      default: null,
      trim: true,
    },

    gatewayPaymentId: {
      type: String,
      default: null,
      trim: true,
    },

    gatewaySignature: {
      type: String,
      default: null,
      select: false,
    },

    failureReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    refundReference: {
      type: String,
      default: null,
      trim: true,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    collection: "vchatz_payments",
  }
);

// General indexes
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ gateway: 1, createdAt: -1 });
paymentSchema.index({ approvalStatus: 1, createdAt: -1 });

// Prevent duplicate pending Demo Payments for the same user and plan.
paymentSchema.index(
  { userId: 1, planId: 1 },
  {
    unique: true,
    name: "unique_pending_demo_payment_per_user_plan",
    partialFilterExpression: {
      gateway: "demo",
      approvalStatus: "pending",
    },
  }
);

// Prevent duplicate Razorpay gateway payment IDs.
paymentSchema.index(
  { gatewayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      gatewayPaymentId: { $type: "string" },
    },
  }
);

const Payment: Model<IPayment> =
  mongoose.models.Payment ||
  mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
