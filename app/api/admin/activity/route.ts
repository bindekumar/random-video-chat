
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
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

  try {
    const baseUrl =
      process.env.SOCKET_SERVER_URL || "http://localhost:5000";

    const headers: Record<string, string> = {};

    if (process.env.INTERNAL_STATS_SECRET) {
      headers["x-internal-secret"] =
        process.env.INTERNAL_STATS_SECRET;
    }

    const response = await fetch(
      `${baseUrl}/internal/activity`,
      {
        method: "GET",
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Failed to fetch live activity.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Admin Live Activity API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Socket server unreachable.",
      },
      { status: 502 }
    );
  }
}
