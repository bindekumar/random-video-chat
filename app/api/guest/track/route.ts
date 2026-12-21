
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

import GuestVisitor from "@/features/admin/models/GuestVisitor.model";
import { connectToDatabase } from "@/infrastructure/database/connection";

export const dynamic = "force-dynamic";

function getDeviceType(userAgent: string) {
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/mobile|android|iphone/i.test(userAgent)) return "mobile";
  if (/windows|macintosh|linux/i.test(userAgent)) return "desktop";
  return "unknown";
}

function getBrowser(userAgent: string) {
  if (/edg\//i.test(userAgent)) return "Edge";
  if (/opr\//i.test(userAgent)) return "Opera";
  if (/chrome\//i.test(userAgent)) return "Chrome";
  if (/firefox\//i.test(userAgent)) return "Firefox";
  if (/safari\//i.test(userAgent)) return "Safari";
  return "Unknown";
}

function getOS(userAgent: string) {
  if (/windows/i.test(userAgent)) return "Windows";
  if (/android/i.test(userAgent)) return "Android";
  if (/iphone|ipad|ios/i.test(userAgent)) return "iOS";
  if (/macintosh|mac os/i.test(userAgent)) return "MacOS";
  if (/linux/i.test(userAgent)) return "Linux";
  return "Unknown";
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const userAgent = req.headers.get("user-agent") || "Unknown";
    const visitorId =
      req.cookies.get("guestVisitorId")?.value || randomUUID();

    const path = req.nextUrl.searchParams.get("path") || "/";
    const safePath = path.startsWith("/") ? path.slice(0, 500) : "/";

    const forwardedFor = req.headers.get("x-forwarded-for");
    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "Unknown";

    await GuestVisitor.updateOne(
      { visitorId },
      {
        $set: {
          lastSeen: new Date(),
          lastPath: safePath,
          userAgent,
          browser: getBrowser(userAgent),
          os: getOS(userAgent),
          deviceType: getDeviceType(userAgent),
          ipAddress,
        },
        $setOnInsert: {
          visitorId,
          firstVisit: new Date(),
          country: "Unknown",
          state: "Unknown",
          city: "Unknown",
          browserVersion: "Unknown",
        },
      },
      { upsert: true }
    );

    const response = NextResponse.json({
      success: true,
      message: "Visitor tracked successfully.",
    });

    response.cookies.set("guestVisitorId", visitorId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (error) {
    console.error("Guest tracking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to track visitor.",
      },
      { status: 500 }
    );
  }
}
