
import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { connectToDatabase } from "@/infrastructure/database/connection";
import User from "@/features/auth/models/User.model";
import { createLoginHistory } from "@/features/admin/services/login-history.service";

function getClientIp(req: NextRequest): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");

  return (
    forwardedFor?.split(",")[0]?.trim() ||
    realIp ||
    "Unknown"
  );
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();

    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body?.password === "string"
        ? body.password
        : "";

    const ipAddress = getClientIp(req);
    const userAgent = req.headers.get("user-agent") || "Unknown";

    if (!email || !password) {
      if (email) {
        await createLoginHistory({
          email,
          status: "failed",
          failureReason: "Email or password missing",
          ipAddress,
          userAgent,
        });
      }

      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      await createLoginHistory({
        email,
        role: user?.role === "admin" ? "admin" : user ? "user" : "unknown",
        userId: user?._id.toString() || null,
        status: "failed",
        failureReason: "Invalid email or password",
        ipAddress,
        userAgent,
      });

      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    user.lastSeen = new Date();
    await user.save();

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role,
      },
      jwtSecret,
      { expiresIn: "7d" }
    );

    await createLoginHistory({
      userId: user._id.toString(),
      email: user.email,
      role: user.role === "admin" ? "admin" : "user",
      status: "success",
      ipAddress,
      userAgent,
    });

    const res = NextResponse.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

    res.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    // Important: return the response
    return res;
  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      { status: 500 }
    );
  }
}
