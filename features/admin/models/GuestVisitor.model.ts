
import mongoose, { Document, Model, Schema } from "mongoose";

export interface IGuestVisitor extends Document {
  visitorId: string;
  ipAddress: string;
  userAgent: string;
  browser: string;
  browserVersion: string;
  os: string;
  deviceType: "desktop" | "mobile" | "tablet" | "unknown";
  country: string;
  state: string;
  city: string;
  firstVisit: Date;
  lastSeen: Date;
  lastPath: string;
  createdAt: Date;
  updatedAt: Date;
}

const guestVisitorSchema = new Schema<IGuestVisitor>(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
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
    browser: {
      type: String,
      default: "Unknown",
    },
    browserVersion: {
      type: String,
      default: "Unknown",
    },
    os: {
      type: String,
      default: "Unknown",
    },
    deviceType: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "unknown"],
      default: "unknown",
    },
    country: {
      type: String,
      default: "Unknown",
    },
    state: {
      type: String,
      default: "Unknown",
    },
    city: {
      type: String,
      default: "Unknown",
    },
    firstVisit: {
      type: Date,
      default: Date.now,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastPath: {
      type: String,
      default: "/",
    },
  },
  {
    timestamps: true,
  }
);

guestVisitorSchema.index({ lastSeen: -1 });

const GuestVisitor: Model<IGuestVisitor> =
  mongoose.models.GuestVisitor ||
  mongoose.model<IGuestVisitor>(
    "GuestVisitor",
    guestVisitorSchema,
    "vchatz_guest_visitors"
  );

export default GuestVisitor;
