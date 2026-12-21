
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import LoginHistory from "@/features/admin/models/LoginHistory.model";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

export async function GET(req: NextRequest) {
  try {
    // Admin authentication
    const auth = await verifyAdminRequest(req);

    if (!auth.ok) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        { status: auth.status }
      );
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);

    // Pagination
    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") || "10", 10) || 10
      )
    );

    // Filters
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "";
    const role = searchParams.get("role") || "";
    const from = searchParams.get("from") || "";
    const to = searchParams.get("to") || "";

    const filter: Record<string, unknown> = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.email = {
        $regex: safeSearch,
        $options: "i",
      };
    }

    if (status) {
      if (!["success", "failed"].includes(status)) {
        return NextResponse.json(
          { success: false, message: "Invalid status filter." },
          { status: 400 }
        );
      }

      filter.status = status;
    }

    if (role) {
      if (!["user", "admin", "unknown"].includes(role)) {
        return NextResponse.json(
          { success: false, message: "Invalid role filter." },
          { status: 400 }
        );
      }

      filter.role = role;
    }

    // Date range filter
    if (from || to) {
      const createdAt: { $gte?: Date; $lte?: Date } = {};

      if (from) {
        const fromDate = new Date(from);

        if (Number.isNaN(fromDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid from date." },
            { status: 400 }
          );
        }

        createdAt.$gte = fromDate;
      }

      if (to) {
        const toDate = new Date(to);

        if (Number.isNaN(toDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid to date." },
            { status: 400 }
          );
        }

        toDate.setHours(23, 59, 59, 999);
        createdAt.$lte = toDate;
      }

      if (
        createdAt.$gte &&
        createdAt.$lte &&
        createdAt.$gte > createdAt.$lte
      ) {
        return NextResponse.json(
          { success: false, message: "From date cannot be after to date." },
          { status: 400 }
        );
      }

      filter.createdAt = createdAt;
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      LoginHistory.find(filter)
        .populate("userId", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      LoginHistory.countDocuments(filter),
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
    console.error("Admin login history API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch login history.",
      },
      { status: 500 }
    );
  }
}
