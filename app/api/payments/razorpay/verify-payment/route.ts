import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import Razorpay from "razorpay";
import { Types } from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";

import User from "@/features/auth/models/User.model";
import Payment from "@/features/admin/models/Payment.model";

function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw new Error("Razorpay secret is not configured.");
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expected = Buffer.from(expectedSignature, "hex");
  const received = Buffer.from(signature, "hex");

  if (expected.length !== received.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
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

    // 2. Validate Razorpay callback data
    const body = await req.json();

    const orderId =
      typeof body?.razorpay_order_id === "string"
        ? body.razorpay_order_id.trim()
        : "";

    const paymentId =
      typeof body?.razorpay_payment_id === "string"
        ? body.razorpay_payment_id.trim()
        : "";

    const signature =
      typeof body?.razorpay_signature === "string"
        ? body.razorpay_signature.trim()
        : "";

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { success: false, message: "Payment verification details are missing." },
        { status: 400 }
      );
    }

    // 3. Verify HMAC signature
    const signatureValid = verifyRazorpaySignature(
      orderId,
      paymentId,
      signature
    );

    if (!signatureValid) {
      return NextResponse.json(
        { success: false, message: "Invalid payment signature." },
        { status: 400 }
      );
    }

    // 4. Find payment belonging to this user
    const paymentRecord = await Payment.findOne({
      userId: user._id,
      gateway: "razorpay",
      gatewayOrderId: orderId,
    });

    if (!paymentRecord) {
      return NextResponse.json(
        { success: false, message: "Payment order not found." },
        { status: 404 }
      );
    }

    // 5. Handle already verified payment
    if (paymentRecord.status === "success") {
      if (paymentRecord.gatewayPaymentId !== paymentId) {
        return NextResponse.json(
          { success: false, message: "Payment order was already used." },
          { status: 409 }
        );
      }

      if (paymentRecord.approvalStatus === "approved") {
        return NextResponse.json({
          success: true,
          approvalStatus: "approved",
          message: "Payment verified and subscription approved.",
        });
      }

      if (paymentRecord.approvalStatus === "rejected") {
        return NextResponse.json({
          success: true,
          approvalStatus: "rejected",
          message: "Payment was verified but subscription approval was rejected.",
        });
      }

      return NextResponse.json({
        success: true,
        approvalStatus: "pending",
        message: "Payment verified successfully. Waiting for admin approval.",
      });
    }

    if (paymentRecord.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "This payment cannot be verified." },
        { status: 409 }
      );
    }

    // 6. Verify payment directly with Razorpay
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error("Razorpay API keys are not configured.");
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const gatewayPayment = await razorpay.payments.fetch(paymentId);

    if (
      gatewayPayment.order_id !== orderId ||
      gatewayPayment.amount !== paymentRecord.amountInPaise ||
      gatewayPayment.currency !== paymentRecord.currency ||
      gatewayPayment.status !== "captured"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment details do not match or payment is not captured.",
        },
        { status: 400 }
      );
    }

    // 7. Mark payment successful, but do not activate subscription.
    const claimedPayment = await Payment.findOneAndUpdate(
      {
        _id: paymentRecord._id,
        status: "pending",
        gatewayPaymentId: null,
      },
      {
        $set: {
          status: "success",
          approvalStatus: "pending",
          subscriptionId: null,
          reviewedBy: null,
          reviewedAt: null,
          rejectionReason: "",
          gatewayPaymentId: paymentId,
          gatewaySignature: signature,
          paymentReference: paymentId,
          paidAt: new Date(),
        },
      },
      { new: true }
    );

    if (!claimedPayment) {
      const latestPayment = await Payment.findById(paymentRecord._id);

      if (
        latestPayment?.status === "success" &&
        latestPayment.gatewayPaymentId === paymentId
      ) {
        return NextResponse.json({
          success: true,
          approvalStatus: latestPayment.approvalStatus,
          message: "Payment verified. Subscription approval status is unchanged.",
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Payment is already being processed. Please retry shortly.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      approvalStatus: "pending",
      message: "Payment verified successfully. Your subscription is waiting for admin approval.",
    });
  } catch (error) {
    console.error("Razorpay payment verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment. Please contact support if money was deducted.",
      },
      { status: 500 }
    );
  }
}
