
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

import Payment from "@/features/admin/models/Payment.model";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";
import UserSubscription from "@/features/admin/models/UserSubscription.model";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    // 1. Verify Admin
    const auth = await verifyAdminRequest(req);

    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectToDatabase();

    // 2. Validate payment ID
    const { id } = await context.params;

    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid payment ID." },
        { status: 400 }
      );
    }

    // 3. Validate requested action
    const body = await req.json();

    const action =
      typeof body?.action === "string" ? body.action.trim() : "";

    const rejectionReason =
      typeof body?.rejectionReason === "string"
        ? body.rejectionReason.trim()
        : "";

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { success: false, message: "Invalid approval action." },
        { status: 400 }
      );
    }

    if (action === "reject" && !rejectionReason) {
      return NextResponse.json(
        { success: false, message: "Please provide a rejection reason." },
        { status: 400 }
      );
    }

    if (rejectionReason.length > 500) {
      return NextResponse.json(
        {
          success: false,
          message: "Rejection reason cannot exceed 500 characters.",
        },
        { status: 400 }
      );
    }

    // 4. Find payment
    const payment = await Payment.findById(id);

    if (!payment) {
      return NextResponse.json(
        { success: false, message: "Payment record not found." },
        { status: 404 }
      );
    }

    // 5. Only successful payments can be reviewed
    if (payment.status !== "success") {
      return NextResponse.json(
        {
          success: false,
          message: "Only successfully verified payments can be reviewed.",
        },
        { status: 409 }
      );
    }

    // 6. Handle already reviewed payments
    if (payment.approvalStatus === "approved") {
      if (payment.subscriptionId) {
        return NextResponse.json({
          success: true,
          message: "Payment is already approved.",
          approvalStatus: "approved",
          subscriptionId: payment.subscriptionId,
        });
      }

      return NextResponse.json(
        {
          success: false,
          message:
            "Approval is already recorded, but subscription linking needs attention.",
        },
        { status: 409 }
      );
    }

    if (payment.approvalStatus === "rejected") {
      return NextResponse.json(
        {
          success: false,
          message: "This payment has already been rejected.",
        },
        { status: 409 }
      );
    }

    if (payment.approvalStatus !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: "This payment is not awaiting approval.",
        },
        { status: 409 }
      );
    }

    // 7. Reject payment
    if (action === "reject") {
      const rejectedPayment = await Payment.findOneAndUpdate(
        {
          _id: payment._id,
          status: "success",
          approvalStatus: "pending",
          subscriptionId: null,
        },
        {
          $set: {
            approvalStatus: "rejected",
            reviewedBy: auth.admin._id,
            reviewedAt: new Date(),
            rejectionReason,
          },
        },
        { new: true }
      );

      if (!rejectedPayment) {
        return NextResponse.json(
          {
            success: false,
            message: "Payment was already reviewed. Refresh and try again.",
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Payment rejected successfully.",
        approvalStatus: "rejected",
      });
    }

    // 8. Claim approval atomically to prevent duplicate subscriptions
    const claimedPayment = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        status: "success",
        approvalStatus: "pending",
        subscriptionId: null,
      },
      {
        $set: {
          approvalStatus: "approved",
          reviewedBy: auth.admin._id,
          reviewedAt: new Date(),
          rejectionReason: "",
        },
      },
      { new: true }
    );

    if (!claimedPayment) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment was already reviewed. Refresh and try again.",
        },
        { status: 409 }
      );
    }

    try {
      // 9. Load purchased plan
      const plan = await SubscriptionPlan.findById(claimedPayment.planId);

      if (!plan) {
        throw new Error("Purchased subscription plan was not found.");
      }

      const now = new Date();

      // 10. Find existing active and upcoming subscriptions.
      // Future subscriptions are included so multiple purchases are queued
      // one after another instead of overlapping.
      const existingSubscriptions = await UserSubscription.find({
        userId: claimedPayment.userId,
        status: "active",
        $or: [
          { expiresAt: null },
          { expiresAt: { $gt: now } },
        ],
      }).select("startsAt expiresAt");

      // 11. A lifetime subscription has no expiry date.
      // It must be manually ended before another plan can be scheduled.
      const hasLifetimeSubscription = existingSubscriptions.some(
        (item) => item.expiresAt === null
      );

      if (hasLifetimeSubscription) {
        throw new Error(
          "This user has a lifetime subscription. End that subscription manually before approving another plan."
        );
      }

      // 12. Start after the latest existing subscription expiry.
      // If there is no current subscription, start immediately.
      let startsAt = now;

      for (const existing of existingSubscriptions) {
        const existingExpiry = existing.expiresAt;

        if (
          existingExpiry &&
          existingExpiry.getTime() > startsAt.getTime()
        ) {
          startsAt = new Date(existingExpiry);
        }
      }

      // 13. Calculate expiry from the actual start date.
      const expiresAt =
        plan.billingCycle === "lifetime" || plan.durationDays === null
          ? null
          : new Date(
              startsAt.getTime() + plan.durationDays * DAY_IN_MS
            );

      const isScheduled = startsAt.getTime() > now.getTime();

      // 14. Create subscription only after Admin approval.
      // A future startsAt means the subscription is approved but upcoming.
      const subscription = await UserSubscription.create({
        userId: claimedPayment.userId,
        planId: claimedPayment.planId,
        status: "active",
        source: claimedPayment.gateway,
        startsAt,
        expiresAt,
        autoRenew: false,
        cancelledAt: null,
        amountPaidInPaise: claimedPayment.amountInPaise,
        currency: claimedPayment.currency,
        paymentReference:
          claimedPayment.paymentReference ||
          claimedPayment.gatewayPaymentId ||
          claimedPayment.gatewayOrderId,
        grantedBy: auth.admin._id,
        adminNote: isScheduled
          ? `Approved by admin. Scheduled to start after the existing subscription. Payment gateway: ${claimedPayment.gateway}.`
          : `Approved by admin. Subscription activated immediately. Payment gateway: ${claimedPayment.gateway}.`,
      });

      // 15. Link subscription with payment
      const linkedPayment = await Payment.updateOne(
        {
          _id: claimedPayment._id,
          status: "success",
          approvalStatus: "approved",
          subscriptionId: null,
        },
        {
          $set: {
            subscriptionId: subscription._id,
          },
        }
      );

      if (linkedPayment.modifiedCount !== 1) {
        await UserSubscription.deleteOne({ _id: subscription._id });
        throw new Error("Unable to link subscription with payment.");
      }

      return NextResponse.json({
        success: true,
        message: isScheduled
          ? "Payment approved. New subscription is scheduled to start after the current plan expires."
          : "Payment approved and subscription activated successfully.",
        approvalStatus: "approved",
        subscriptionId: subscription._id,
        subscriptionStatus: isScheduled ? "upcoming" : "active",
        startsAt,
        expiresAt,
      });
    } catch (activationError) {
      console.error("Admin subscription approval error:", activationError);

      // Restore pending approval if activation failed.
      await Payment.updateOne(
        {
          _id: claimedPayment._id,
          status: "success",
          approvalStatus: "approved",
          subscriptionId: null,
        },
        {
          $set: {
            approvalStatus: "pending",
            reviewedBy: null,
            reviewedAt: null,
            rejectionReason: "",
          },
        }
      );

      throw activationError;
    }
  } catch (error) {
    console.error("Admin payment approval API error:", error);

    const message =
      error instanceof Error ? error.message : "";

    if (message.includes("lifetime subscription")) {
      return NextResponse.json(
        { success: false, message },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process payment approval. Please try again.",
      },
      { status: 500 }
    );
  }
}
