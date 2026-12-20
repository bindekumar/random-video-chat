
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { isIP } from "net";

import { connectToDatabase } from "@/infrastructure/database/connection";
import GuestVisitor from "@/features/admin/models/GuestVisitor.model";
import { verifyToken } from "@/infrastructure/security/jwt";
import User from "@/features/auth/models/User.model";

export const dynamic = "force-dynamic";

interface GeoLocation {
  city: string;
  state: string;
  country: string;
}

function getClientIP(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return req.headers.get("x-real-ip") || "Unknown";
}

function isPublicIP(ip: string): boolean {
  const version = isIP(ip);

  if (!version) return false;

  if (version === 4) {
    const parts = ip.split(".").map(Number);
    const [a, b] = parts;

    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return false;
    }

    return true;
  }

  const normalized = ip.toLowerCase();

  if (
    normalized === "::1" ||
    normalized === "::" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80:")
  ) {
    return false;
  }

  return true;
}

async function getGeoLocation(ip: string): Promise<GeoLocation> {
  const unknown: GeoLocation = {
    city: "Unknown",
    state: "Unknown",
    country: "Unknown",
  };

  if (!isPublicIP(ip)) {
    return unknown;
  }

  try {
    const response = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!response.ok) {
      return unknown;
    }

    const data = await response.json();

    if (!data.success) {
      return unknown;
    }

    return {
      city: data.city || "Unknown",
      state: data.region || "Unknown",
      country: data.country || "Unknown",
    };
  } catch (error) {
    console.error("IP geolocation failed:", error);

    return unknown;
  }
}

function getDeviceInfo(userAgent: string) {
  const ua = userAgent.toLowerCase();

  let browser = "Unknown";
  let browserVersion = "Unknown";
  let os = "Unknown";

  let deviceType:
    | "desktop"
    | "mobile"
    | "tablet"
    | "unknown" = "unknown";

  if (ua.includes("edg/")) {
    browser = "Edge";
    browserVersion =
      userAgent.match(/Edg\/([\d.]+)/i)?.[1] || "Unknown";
  } else if (ua.includes("opr/")) {
    browser = "Opera";
    browserVersion =
      userAgent.match(/OPR\/([\d.]+)/i)?.[1] || "Unknown";
  } else if (ua.includes("chrome/")) {
    browser = "Chrome";
    browserVersion =
      userAgent.match(/Chrome\/([\d.]+)/i)?.[1] || "Unknown";
  } else if (ua.includes("firefox/")) {
    browser = "Firefox";
    browserVersion =
      userAgent.match(/Firefox\/([\d.]+)/i)?.[1] || "Unknown";
  } else if (ua.includes("safari/")) {
    browser = "Safari";
    browserVersion =
      userAgent.match(/Version\/([\d.]+)/i)?.[1] || "Unknown";
  }

  if (ua.includes("android")) {
    os = "Android";
  } else if (ua.includes("iphone") || ua.includes("ipad")) {
    os = "iOS";
  } else if (ua.includes("windows")) {
    os = "Windows";
  } else if (ua.includes("mac os")) {
    os = "macOS";
  } else if (ua.includes("linux")) {
    os = "Linux";
  }

  if (ua.includes("ipad") || ua.includes("tablet")) {
    deviceType = "tablet";
  } else if (
    ua.includes("mobile") ||
    ua.includes("iphone") ||
    ua.includes("android")
  ) {
    deviceType = "mobile";
  } else if (userAgent) {
    deviceType = "desktop";
  }

  return {
    browser,
    browserVersion,
    os,
    deviceType,
  };
}

export async function POST(req: NextRequest) {
  try {
    const pathname =
      req.nextUrl.searchParams.get("path") || "/";

    // Do not track admin pages or API routes.
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api")
    ) {
      return NextResponse.json({
        success: true,
        tracked: false,
      });
    }

    // Exclude authenticated users and admins.
    const token = req.cookies.get("token")?.value;

    if (token) {
      try {
        const decoded = verifyToken(token) as {
          id?: string;
        };

        if (decoded?.id) {
          await connectToDatabase();

          const user = await User.findById(decoded.id)
            .select("_id");

          if (user) {
            return NextResponse.json({
              success: true,
              tracked: false,
              reason: "Authenticated visitor",
            });
          }
        }
      } catch {
        // Invalid or expired token: continue as guest.
      }
    }

    await connectToDatabase();

    const userAgent =
      req.headers.get("user-agent") || "Unknown";

    const ipAddress = getClientIP(req);
    const deviceInfo = getDeviceInfo(userAgent);

    let visitorId =
      req.cookies.get("guest_visitor_id")?.value;

    if (
      !visitorId ||
      !/^[0-9a-f-]{36}$/i.test(visitorId)
    ) {
      visitorId = randomUUID();
    }

    // Check existing visitor.
    const existingVisitor = await GuestVisitor.findOne({
      visitorId,
    }).lean();

    let location: GeoLocation;

    // Reuse location if IP has not changed.
    if (
      existingVisitor &&
      existingVisitor.ipAddress === ipAddress &&
      existingVisitor.city !== "Unknown" &&
      existingVisitor.state !== "Unknown" &&
      existingVisitor.country !== "Unknown"
    ) {
      location = {
        city: existingVisitor.city,
        state: existingVisitor.state,
        country: existingVisitor.country,
      };
    } else {
      location = await getGeoLocation(ipAddress);
    }

    // Save visitor information.
    await GuestVisitor.findOneAndUpdate(
      { visitorId },
      {
        $set: {
          ipAddress,
          userAgent,
          ...deviceInfo,
          ...location,
          lastSeen: new Date(),
          lastPath: pathname.slice(0, 300),
        },
        $setOnInsert: {
          visitorId,
          firstVisit: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    const response = NextResponse.json({
      success: true,
      tracked: true,
      location,
    });

    response.cookies.set(
      "guest_visitor_id",
      visitorId,
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      }
    );

    return response;
  } catch (error) {
    console.error("Guest tracking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Guest tracking failed",
      },
      { status: 500 }
    );
  }
}
