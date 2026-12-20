
import { NextRequest, NextResponse } from "next/server";

import GuestVisitor from "@/features/admin/models/GuestVisitor.model";
import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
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

    const search = searchParams.get("search")?.trim() || "";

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

    const filter: Record<string, unknown> = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { visitorId: { $regex: safeSearch, $options: "i" } },
        { ipAddress: { $regex: safeSearch, $options: "i" } },
        { browser: { $regex: safeSearch, $options: "i" } },
        { os: { $regex: safeSearch, $options: "i" } },
        { country: { $regex: safeSearch, $options: "i" } },
        { city: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const onlineSince = new Date(Date.now() - 90_000);

    const [visitors, totalVisitors, onlineVisitors] = await Promise.all([
      GuestVisitor.find(filter)
        .select("-__v")
        .sort({ lastSeen: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      GuestVisitor.countDocuments(filter),

      GuestVisitor.countDocuments({
        ...filter,
        lastSeen: { $gte: onlineSince },
      }),
    ]);

    return NextResponse.json({
      success: true,
      visitors,
      stats: {
        totalVisitors,
        onlineVisitors,
        offlineVisitors: Math.max(0, totalVisitors - onlineVisitors),
      },
      pagination: {
        page,
        limit,
        totalVisitors,
        totalPages: Math.ceil(totalVisitors / limit),
        hasNextPage: page * limit < totalVisitors,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Admin guest visitors API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch guest visitors.",
      },
      { status: 500 }
    );
  }
}
