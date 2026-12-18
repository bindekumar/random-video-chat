import { verifyAdminRequest } from "@/lib/admin/adminAuth";
import { NextRequest, NextResponse } from "next/server";


export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);

  if (!auth.ok) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  try {
    const baseUrl = process.env.SOCKET_SERVER_URL || "http://localhost:5000";
    const headers: Record<string, string> = {};

    if (process.env.INTERNAL_STATS_SECRET) {
      headers["x-internal-secret"] = process.env.INTERNAL_STATS_SECRET;
    }

    const res = await fetch(`${baseUrl}/internal/stats`, {
      headers,
      cache: "no-store",
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      return NextResponse.json(
        { success: false, message: "Failed to fetch live stats" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      stats: data.stats,
      admin: {
        username: auth.admin.username,
        role: auth.admin.role,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { success: false, message: "Socket server unreachable" },
      { status: 502 }
    );
  }
}