
import mongoose, { Document, Model, Schema } from "mongoose";

export type SubscriptionBillingCycle =
  | "monthly"
  | "yearly"
  | "lifetime";

export interface ISubscriptionPlan extends Document {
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
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      maxlength: 300,
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly", "lifetime"],
      required: true,
    },

    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Price must be an integer in paise.",
      },
    },

    durationDays: {
      type: Number,
      default: null,
      min: 1,
    },

    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
    },

    features: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionPlanSchema.index({ isActive: 1, sortOrder: 1 });

const SubscriptionPlan: Model<ISubscriptionPlan> =
  mongoose.models.SubscriptionPlan ||
  mongoose.model<ISubscriptionPlan>(
    "SubscriptionPlan",
    subscriptionPlanSchema,
    "vchatz_subscription_plans"
  );

export default SubscriptionPlan;
