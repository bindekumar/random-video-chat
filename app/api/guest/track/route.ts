
import { NextRequest, NextResponse } from "next/server";

import GuestVisitor from "@/features/admin/models/GuestVisitor.model";
import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

export const dynamic = "force-dynamic";

// Date input is interpreted in India Standard Time (UTC +05:30).
function getDateBoundary(date: string, endOfDay = false): Date {
  const nextDate = new Date(`${date}T00:00:00+05:30`);

  if (endOfDay) {
    nextDate.setDate(nextDate.getDate() + 1);
  }

  return nextDate;
}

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
    const fromDate = searchParams.get("fromDate") || "";
    const toDate = searchParams.get("toDate") || "";

    const visitorType = searchParams.get("visitorType") || "all";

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

    if (!["all", "new", "active"].includes(visitorType)) {
      return NextResponse.json(
        { success: false, message: "Invalid visitor type." },
        { status: 400 }
      );
    }

    const isValidDate = (value: string) => {
      if (!value) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    if (!isValidDate(fromDate) || !isValidDate(toDate)) {
      return NextResponse.json(
        { success: false, message: "Invalid date format." },
        { status: 400 }
      );
    }

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        {
          success: false,
          message: "From date cannot be after To date.",
        },
        { status: 400 }
      );
    }

    const conditions: Record<string, unknown>[] = [];

    // Search filter
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      conditions.push({
        $or: [
          { visitorId: { $regex: safeSearch, $options: "i" } },
          { ipAddress: { $regex: safeSearch, $options: "i" } },
          { browser: { $regex: safeSearch, $options: "i" } },
          { os: { $regex: safeSearch, $options: "i" } },
          { country: { $regex: safeSearch, $options: "i" } },
          { city: { $regex: safeSearch, $options: "i" } },
        ],
      });
    }

    // Date filter
    if (fromDate || toDate) {
      const dateRange: Record<string, Date> = {};

      if (fromDate) {
        dateRange.$gte = getDateBoundary(fromDate);
      }

      if (toDate) {
        dateRange.$lt = getDateBoundary(toDate, true);
      }

      if (visitorType === "new") {
        conditions.push({ firstVisit: dateRange });
      } else if (visitorType === "active") {
        conditions.push({ lastSeen: dateRange });
      } else {
        conditions.push({
          $or: [
            { firstVisit: dateRange },
            { lastSeen: dateRange },
          ],
        });
      }
    }

    const filter =
      conditions.length > 0
        ? { $and: conditions }
        : {};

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
        $and: [
          filter,
          { lastSeen: { $gte: onlineSince } },
        ],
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
