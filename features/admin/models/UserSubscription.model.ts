import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type SubscriptionStatus =
  | "active"
  | "expired"
  | "cancelled"
  | "suspended";

export type SubscriptionSource =
  | "manual"
  | "razorpay"
  | "stripe"
  | "demo";

export interface IUserSubscription extends Document {
  userId: Types.ObjectId;
  planId: Types.ObjectId;

  status: SubscriptionStatus;
  source: SubscriptionSource;

  startsAt: Date;
  expiresAt: Date | null;

  autoRenew: boolean;
  cancelledAt: Date | null;

  amountPaidInPaise: number;
  currency: "INR";

  paymentReference: string | null;

  grantedBy: Types.ObjectId | null;
  adminNote: string;

  createdAt: Date;
  updatedAt: Date;
}

const userSubscriptionSchema = new Schema<IUserSubscription>(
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

    status: {
      type: String,
      enum: ["active", "expired", "cancelled", "suspended"],
      default: "active",
      index: true,
    },

    source: {
      type: String,
      enum: ["manual", "razorpay", "stripe", "demo"],
      required: true,
    },

    startsAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },

    autoRenew: {
      type: Boolean,
      default: false,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    amountPaidInPaise: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
    },

    paymentReference: {
      type: String,
      default: null,
      trim: true,
    },

    grantedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    adminNote: {
      type: String,
      default: "",
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

userSubscriptionSchema.index({
  userId: 1,
  status: 1,
  expiresAt: 1,
});

const UserSubscription: Model<IUserSubscription> =
  mongoose.models.UserSubscription ||
  mongoose.model<IUserSubscription>(
    "UserSubscription",
    userSubscriptionSchema,
    "vchatz_user_subscriptions"
  );

export default UserSubscription;
