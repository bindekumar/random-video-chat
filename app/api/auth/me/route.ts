import { NextRequest, NextResponse } from "next/server";
import User from "@/features/auth/models/User.model";
import UserSubscription from "@/features/admin/models/UserSubscription.model";
import "@/features/admin/models/SubscriptionPlan.model";
import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const authHeader = req.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];

    let decoded: { id: string };

    try {
      decoded = verifyToken(token) as { id: string };
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const now = new Date();

    // Find valid subscriptions whose plans are also active.
    const subscriptions = await UserSubscription.find({
      userId: user._id,
      status: "active",
      startsAt: { $lte: now },
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "planId",
        select: "name slug billingCycle isActive",
      });

    const subscription = subscriptions.find((item) => {
      const itemPlan = item.planId as unknown as
        | { isActive?: boolean }
        | null;

      return Boolean(itemPlan?.isActive);
    });

    const plan = subscription?.planId as unknown as
      | {
          name: string;
          slug: string;
          billingCycle: string;
          isActive: boolean;
        }
      | null
      | undefined;

    const isPremium = Boolean(subscription && plan?.isActive);

    let planType: "free" | "pro" | "vip" = "free";

    if (isPremium && plan?.slug) {
      planType = plan.slug.toLowerCase().includes("vip")
        ? "vip"
        : "pro";
    }

    return NextResponse.json({
      success: true,
      user: {
        ...user.toObject(),
        isPremium,
        planType,
        planExpiresAt: subscription?.expiresAt ?? null,
        subscription: subscription
          ? {
              status: subscription.status,
              source: subscription.source,
              startsAt: subscription.startsAt,
              expiresAt: subscription.expiresAt,
              autoRenew: subscription.autoRenew,
              plan,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}