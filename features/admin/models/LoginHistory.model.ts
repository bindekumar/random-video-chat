
import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type LoginHistoryStatus = "success" | "failed";

export type LoginHistoryRole = "user" | "admin" | "unknown";

export interface ILoginHistory extends Document {
  userId: Types.ObjectId | null;
  email: string;
  role: LoginHistoryRole;
  status: LoginHistoryStatus;
  ipAddress: string;
  userAgent: string;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LoginHistorySchema = new Schema<ILoginHistory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["user", "admin", "unknown"],
      default: "unknown",
      required: true,
    },

    status: {
      type: String,
      enum: ["success", "failed"],
      required: true,
      index: true,
    },

    ipAddress: {
      type: String,
      default: "Unknown",
    },

    userAgent: {
      type: String,
      default: "Unknown",
    },

    failureReason: {
      type: String,
      default: undefined,
    },
  },
  {
    timestamps: true,
    collection: "vchatz_login_history",
  }
);

LoginHistorySchema.index({ createdAt: -1 });
LoginHistorySchema.index({ userId: 1, createdAt: -1 });
LoginHistorySchema.index({ status: 1, createdAt: -1 });

const LoginHistory: Model<ILoginHistory> =
  mongoose.models.LoginHistory ||
  mongoose.model<ILoginHistory>("LoginHistory", LoginHistorySchema);

export default LoginHistory;
