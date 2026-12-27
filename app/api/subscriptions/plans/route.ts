import { NextResponse } from "next/server";

import { connectToDatabase } from "@/infrastructure/database/connection";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();

    const plans = await SubscriptionPlan.find({
      isActive: true,
    })
      .select(
        "name slug description billingCycle priceInPaise durationDays currency features"
      )
      .sort({
        sortOrder: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      {
        success: true,
        plans,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public subscription plans GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch subscription plans.",
      },
      { status: 500 }
    );
  }
}
