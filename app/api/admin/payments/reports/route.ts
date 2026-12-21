
import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";
import Payment from "@/features/admin/models/Payment.model";

export async function GET(req: NextRequest) {
  try {
    const admin = await verifyAdminRequest(req);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const filter: Record<string, unknown> = {};

    if (from || to) {
      const createdAt: Record<string, Date> = {};

      if (from) {
        const start = new Date(`${from}T00:00:00.000Z`);

        if (Number.isNaN(start.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid from date." },
            { status: 400 }
          );
        }

        createdAt.$gte = start;
      }

      if (to) {
        const end = new Date(`${to}T23:59:59.999Z`);

        if (Number.isNaN(end.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid to date." },
            { status: 400 }
          );
        }

        createdAt.$lte = end;
      }

      filter.createdAt = createdAt;
    }

    const [total, success, failed, pending, refunded, revenue] =
      await Promise.all([
        Payment.countDocuments(filter),
        Payment.countDocuments({ ...filter, status: "success" }),
        Payment.countDocuments({ ...filter, status: "failed" }),
        Payment.countDocuments({ ...filter, status: "pending" }),
        Payment.countDocuments({ ...filter, status: "refunded" }),

        Payment.aggregate([
          {
            $match: {
              ...filter,
              status: "success",
            },
          },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: "$amountInPaise" },
            },
          },
        ]),
      ]);

    return NextResponse.json({
      success: true,
      report: {
        total,
        success,
        failed,
        pending,
        refunded,
        totalRevenueInPaise: revenue[0]?.totalRevenue || 0,
      },
    });
  } catch (error) {
    console.error("Payment reports API error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to generate payment report." },
      { status: 500 }
    );
  }
}
