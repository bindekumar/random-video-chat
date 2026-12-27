import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";

import User from "@/features/auth/models/User.model";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";
import Payment from "@/features/admin/models/Payment.model";

function paymentResponse(payment: {
  _id: Types.ObjectId;
  paymentReference: string | null;
  amountInPaise: number;
  currency: string;
  status: string;
  approvalStatus: string;
}) {
  return {
    id: payment._id.toString(),
    reference: payment.paymentReference,
    amountInPaise: payment.amountInPaise,
    currency: payment.currency,
    status: payment.status,
    approvalStatus: payment.approvalStatus,
  };
}

export async function POST(req: NextRequest) {
  try {
    // 1. Check server-side Demo Payment setting.
    if (process.env.DEMO_PAYMENTS_ENABLED !== "true") {
      return NextResponse.json(
        {
          success: false,
          message: "Demo payments are currently disabled.",
        },
        { status: 403 }
      );
    }

    // 2. Authenticate user.
    const cookieToken = req.cookies.get("token")?.value;
    const authHeader = req.headers.get("authorization");

    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    const token = cookieToken || bearerToken;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please login to continue." },
        { status: 401 }
      );
    }

    let decoded: { id?: string };

    try {
      decoded = verifyToken(token) as { id?: string };

      if (!decoded.id || !Types.ObjectId.isValid(decoded.id)) {
        throw new Error("Invalid token.");
      }
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid or expired login session." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(decoded.id).select("_id");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User account not found." },
        { status: 404 }
      );
    }

    // 3. Validate selected plan.
    const body = await req.json();

    const planId =
      typeof body?.planId === "string" ? body.planId.trim() : "";

    if (!Types.ObjectId.isValid(planId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid subscription plan.",
        },
        { status: 400 }
      );
    }

    const plan = await SubscriptionPlan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      return NextResponse.json(
        { success: false, message: "Selected plan is unavailable." },
        { status: 404 }
      );
    }

    if (!Number.isInteger(plan.priceInPaise) || plan.priceInPaise <= 0) {
      return NextResponse.json(
        { success: false, message: "This plan cannot be purchased." },
        { status: 400 }
      );
    }

    // 4. Check for an existing pending Demo Payment.
    const existingPayment = await Payment.findOne({
      userId: user._id,
      planId: plan._id,
      gateway: "demo",
      approvalStatus: "pending",
    }).sort({ createdAt: -1 });

    if (existingPayment) {
      return NextResponse.json(
        {
          success: true,
          duplicate: true,
          payment: paymentResponse(existingPayment),
          message:
            "A demo payment for this plan is already awaiting admin approval.",
        },
        { status: 200 }
      );
    }

    // 5. Create a new Demo Payment.
    // Demo payment is not real money and does not activate a subscription.
    const demoReference = `DEMO_${Date.now()}_${user._id
      .toString()
      .slice(-6)}`;

    try {
      const payment = await Payment.create({
        userId: user._id,
        planId: plan._id,
        subscriptionId: null,
        amountInPaise: plan.priceInPaise,
        currency: plan.currency || "INR",
        status: "success",
        approvalStatus: "pending",
        gateway: "demo",
        paymentReference: demoReference,
        gatewayOrderId: null,
        gatewayPaymentId: null,
        gatewaySignature: null,
        failureReason: "",
        refundReference: null,
        refundedAt: null,
        paidAt: new Date(),
        reviewedBy: null,
        reviewedAt: null,
        rejectionReason: "",
        metadata: {
          planName: plan.name,
          planSlug: plan.slug,
          paymentMode: "demo",
          note: "Demo payment only. Awaiting admin approval.",
        },
      });

      return NextResponse.json(
        {
          success: true,
          duplicate: false,
          payment: paymentResponse(payment),
          message:
            "Demo payment recorded successfully. Your subscription will activate only after admin approval.",
        },
        { status: 201 }
      );
    } catch (createError) {
      // Handle simultaneous requests using the database unique index.
      const mongoError = createError as {
        code?: number;
      };

      if (mongoError.code === 11000) {
        const duplicatePayment = await Payment.findOne({
          userId: user._id,
          planId: plan._id,
          gateway: "demo",
          approvalStatus: "pending",
        }).sort({ createdAt: -1 });

        if (duplicatePayment) {
          return NextResponse.json(
            {
              success: true,
              duplicate: true,
              payment: paymentResponse(duplicatePayment),
              message:
                "A demo payment for this plan is already awaiting admin approval.",
            },
            { status: 200 }
          );
        }
      }

      throw createError;
    }
  } catch (error) {
    console.error("Demo payment error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process demo payment. Please try again.",
      },
      { status: 500 }
    );
  }
}
