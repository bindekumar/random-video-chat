
import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";
import User from "@/features/auth/models/User.model";

export async function verifyAdminRequest(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("token")?.value;

  const token = bearerToken || cookieToken;

  if (!token) {
    return {
      ok: false as const,
      status: 401,
      message: "Unauthorized",
    };
  }

  try {
    const decoded = verifyToken(token) as {
      id?: string;
      role?: string;
    };

    if (!decoded?.id) {
      return {
        ok: false as const,
        status: 401,
        message: "Invalid token",
      };
    }

    await connectToDatabase();

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return {
        ok: false as const,
        status: 401,
        message: "Admin account not found",
      };
    }

    if (user.role !== "admin") {
      return {
        ok: false as const,
        status: 403,
        message: "Admin access only",
      };
    }

    return {
      ok: true as const,
      admin: user,
    };
  } catch {
    return {
      ok: false as const,
      status: 401,
      message: "Invalid token",
    };
  }
}
