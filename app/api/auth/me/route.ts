
import { NextRequest, NextResponse } from "next/server";

import User from "@/features/auth/models/User.model";
import UserSubscription from "@/features/admin/models/UserSubscription.model";
import "@/features/admin/models/SubscriptionPlan.model";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyToken } from "@/infrastructure/security/jwt";

type SubscriptionPlanData = {
  name: string;
  slug: string;
  billingCycle: string;
  isActive: boolean;
};

function getPlanType(
  slug?: string
): "free" | "pro" | "vip" {
  if (!slug) {
    return "free";
  }

  return slug.toLowerCase().includes("vip") ? "vip" : "pro";
}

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

    // 1. Find subscriptions that are active right now.
    const currentSubscriptions = await UserSubscription.find({
      userId: user._id,
      status: "active",
      startsAt: { $lte: now },
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    })
      .sort({ startsAt: -1, createdAt: -1 })
      .populate({
        path: "planId",
        select: "name slug billingCycle isActive",
      });

    const currentSubscription = currentSubscriptions.find((item) => {
      const itemPlan = item.planId as unknown as
        | SubscriptionPlanData
        | null;

      return Boolean(itemPlan?.isActive);
    });

    // 2. Find the next approved subscription that has not started yet.
    const upcomingSubscriptions = await UserSubscription.find({
      userId: user._id,
      status: "active",
      startsAt: { $gt: now },
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    })
      .sort({ startsAt: 1, createdAt: 1 })
      .populate({
        path: "planId",
        select: "name slug billingCycle isActive",
      });

    const upcomingSubscription = upcomingSubscriptions.find((item) => {
      const itemPlan = item.planId as unknown as
        | SubscriptionPlanData
        | null;

      return Boolean(itemPlan?.isActive);
    });

    const currentPlan = currentSubscription?.planId as unknown as
      | SubscriptionPlanData
      | null
      | undefined;

    const upcomingPlan = upcomingSubscription?.planId as unknown as
      | SubscriptionPlanData
      | null
      | undefined;

    const isPremium = Boolean(
      currentSubscription && currentPlan?.isActive
    );

    const planType = isPremium
      ? getPlanType(currentPlan?.slug)
      : "free";

    return NextResponse.json({
      success: true,
      user: {
        ...user.toObject(),

        // Current plan access
        isPremium,
        planType,

        planExpiresAt: currentSubscription?.expiresAt ?? null,

        subscription: currentSubscription
          ? {
              status: currentSubscription.status,
              source: currentSubscription.source,
              startsAt: currentSubscription.startsAt,
              expiresAt: currentSubscription.expiresAt,
              autoRenew: currentSubscription.autoRenew,
              plan: currentPlan,
            }
          : null,

        // Next approved plan
        upcomingSubscription: upcomingSubscription
          ? {
              status: "upcoming",
              source: upcomingSubscription.source,
              startsAt: upcomingSubscription.startsAt,
              expiresAt: upcomingSubscription.expiresAt,
              plan: upcomingPlan,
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
