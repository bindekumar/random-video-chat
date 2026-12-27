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
        { success: false, message: "Rejection reason cannot exceed 500 characters." },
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

    // 5. Only successful payments can be approved or rejected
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
          message: "Approval is already recorded, but subscription linking needs attention.",
        },
        { status: 409 }
      );
    }

    if (payment.approvalStatus === "rejected") {
      return NextResponse.json(
        { success: false, message: "This payment has already been rejected." },
        { status: 409 }
      );
    }

    if (payment.approvalStatus !== "pending") {
      return NextResponse.json(
        { success: false, message: "This payment is not awaiting approval." },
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
          { success: false, message: "Payment was already reviewed. Refresh and try again." },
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
        { success: false, message: "Payment was already reviewed. Refresh and try again." },
        { status: 409 }
      );
    }

    try {
      // 9. Load purchased plan
      const plan = await SubscriptionPlan.findById(claimedPayment.planId);

      if (!plan) {
        throw new Error("Purchased subscription plan was not found.");
      }

      // 10. Calculate subscription expiry
      const startsAt = new Date();

      const expiresAt =
        plan.billingCycle === "lifetime" || plan.durationDays === null
          ? null
          : new Date(
              startsAt.getTime() +
                plan.durationDays * 24 * 60 * 60 * 1000
            );

      // 11. Create subscription only after Admin approval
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
        adminNote: `Approved by admin. Payment gateway: ${claimedPayment.gateway}.`,
      });

      // 12. Link subscription with payment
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
        message: "Payment approved and subscription activated successfully.",
        approvalStatus: "approved",
        subscriptionId: subscription._id,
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

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process payment approval. Please try again.",
      },
      { status: 500 }
    );
  }
}
