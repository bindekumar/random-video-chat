import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/infrastructure/database/connection";
import User from "@/features/auth/models/User.model";

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const body = await req.json();
    const username = body?.username?.trim();
    const email = body?.email?.trim().toLowerCase();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "User already exists." },
        { status: 409 }
      );
    }

    // Sirf pehla admin create hoga jab DB mein koi admin na ho;
    // uske baad jitne bhi users register honge, sabka role "user" hoga.
    const existingAdminCount = await User.countDocuments({ role: "admin" });
    const assignedRole: "admin" | "user" =
      existingAdminCount === 0 ? "admin" : "user";

    const user = await User.create({
      username,
      email,
      password,
      role: assignedRole,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          assignedRole === "admin"
            ? "First account registered as admin."
            : "Registration successful.",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);

    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}