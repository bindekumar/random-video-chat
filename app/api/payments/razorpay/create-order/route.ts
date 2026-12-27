import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";

import User from "@/features/auth/models/User.model";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";
import Payment from "@/features/admin/models/Payment.model";

import {
  createRazorpayOrder,
  getRazorpayKeyId,
} from "@/features/checkout/services/razorpay.service";

export async function POST(req: NextRequest) {
  try {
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
        throw new Error("Invalid token payload.");
      }
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid or expired login session." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(decoded.id).select("_id username email");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User account not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const planId =
      typeof body?.planId === "string" ? body.planId.trim() : "";

    if (!Types.ObjectId.isValid(planId)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid subscription plan." },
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
        { success: false, message: "This plan cannot be purchased online." },
        { status: 400 }
      );
    }

    const receipt = `rcpt_${Date.now()}`;

    const order = await createRazorpayOrder(
      plan.priceInPaise,
      receipt,
      {
        userId: user._id.toString(),
        planId: plan._id.toString(),
        planSlug: plan.slug,
      }
    );

    await Payment.create({
      userId: user._id,
      planId: plan._id,
      subscriptionId: null,
      amountInPaise: plan.priceInPaise,
      currency: "INR",
      status: "pending",
      gateway: "razorpay",
      paymentReference: null,
      gatewayOrderId: order.id,
      gatewayPaymentId: null,
      gatewaySignature: null,
      failureReason: "",
      refundReference: null,
      refundedAt: null,
      paidAt: null,
      metadata: {
        planName: plan.name,
        planSlug: plan.slug,
        receipt,
      },
    });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
      key: getRazorpayKeyId(),
    });
  } catch (error) {
    console.error("Razorpay create order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create payment order. Please try again.",
      },
      { status: 500 }
    );
  }
}
