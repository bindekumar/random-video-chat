
import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

import Payment from "@/features/admin/models/Payment.model";

import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    const admin = await verifyAdminRequest(req);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "";
    const gateway = searchParams.get("gateway") || "";
    const from = searchParams.get("from") || "";
    const to = searchParams.get("to") || "";

    const filter: Record<string, unknown> = {};

    if (search) {
      const matchingUsers = await mongoose.model("User").find({
        $or: [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      }).select("_id").lean();

      filter.$or = [
        { paymentReference: { $regex: search, $options: "i" } },
        { gatewayOrderId: { $regex: search, $options: "i" } },
        { gatewayPaymentId: { $regex: search, $options: "i" } },
        {
          userId: {
            $in: matchingUsers.map((user: { _id: unknown }) => user._id),
          },
        },
      ];
    }

    if (["pending", "success", "failed", "refunded"].includes(status)) {
      filter.status = status;
    }

    if (["razorpay", "stripe", "manual"].includes(gateway)) {
      filter.gateway = gateway;
    }

    if (from || to) {
      const createdAt: Record<string, Date> = {};

      if (from) {
        const startDate = new Date(`${from}T00:00:00.000Z`);

        if (Number.isNaN(startDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid from date." },
            { status: 400 }
          );
        }

        createdAt.$gte = startDate;
      }

      if (to) {
        const endDate = new Date(`${to}T23:59:59.999Z`);

        if (Number.isNaN(endDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid to date." },
            { status: 400 }
          );
        }

        createdAt.$lte = endDate;
      }

      filter.createdAt = createdAt;
    }

    const [records, total] = await Promise.all([
      Payment.find(filter)
        .populate("userId", "username email")
        .populate("planId", "name billingCycle")
        .populate("subscriptionId", "status")
        .select("-gatewaySignature -metadata")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Payment.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin payments API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payments.",
      },
      { status: 500 }
    );
  }
}
