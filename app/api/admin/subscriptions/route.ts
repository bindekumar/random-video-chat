
import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";

const allowedBillingCycles = [
  "monthly",
  "yearly",
  "lifetime",
] as const;

// GET: Fetch all subscription plans
export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminRequest(req);

    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectToDatabase();

    const plans = await SubscriptionPlan.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      plans,
    });
  } catch (error) {
    console.error("Admin subscription plans GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch subscription plans.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a subscription plan
export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminRequest(req);

    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectToDatabase();

    const body = await req.json();

    const {
      name,
      slug,
      description,
      billingCycle,
      priceInPaise,
      durationDays,
      features,
      isActive,
      sortOrder,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 60
    ) {
      return NextResponse.json(
        { success: false, message: "Valid plan name is required." },
        { status: 400 }
      );
    }

    if (
      typeof slug !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid plan slug." },
        { status: 400 }
      );
    }

    if (
      !allowedBillingCycles.includes(billingCycle)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid billing cycle." },
        { status: 400 }
      );
    }

    if (
      typeof priceInPaise !== "number" ||
      !Number.isSafeInteger(priceInPaise) ||
      priceInPaise < 0
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid plan price." },
        { status: 400 }
      );
    }

    if (
      billingCycle === "lifetime"
        ? durationDays !== null
        : !Number.isInteger(durationDays) ||
          durationDays <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Lifetime plans require null duration. Other plans require positive duration days.",
        },
        { status: 400 }
      );
    }

    if (
      features !== undefined &&
      (
        !Array.isArray(features) ||
        !features.every(
          (feature: unknown) =>
            typeof feature === "string" &&
            feature.trim().length > 0 &&
            feature.length <= 150
        )
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid plan features." },
        { status: 400 }
      );
    }

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid active status." },
        { status: 400 }
      );
    }

    if (
      sortOrder !== undefined &&
      (!Number.isInteger(sortOrder) || sortOrder < 0)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid sort order." },
        { status: 400 }
      );
    }

    if (
      description !== undefined &&
      (
        typeof description !== "string" ||
        description.length > 300
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid description." },
        { status: 400 }
      );
    }

    const normalizedSlug = slug.trim().toLowerCase();

    const existingPlan = await SubscriptionPlan.findOne({
      slug: normalizedSlug,
    });

    if (existingPlan) {
      return NextResponse.json(
        { success: false, message: "Plan slug already exists." },
        { status: 409 }
      );
    }

    const plan = await SubscriptionPlan.create({
      name: name.trim(),
      slug: normalizedSlug,
      description: description?.trim() || "",
      billingCycle,
      priceInPaise,
      durationDays,
      currency: "INR",
      features: (features || []).map(
        (feature: string) => feature.trim()
      ),
      isActive: isActive ?? true,
      sortOrder: sortOrder ?? 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Subscription plan created successfully.",
        plan,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "Plan slug already exists." },
        { status: 409 }
      );
    }

    console.error("Admin subscription plans POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create subscription plan.",
      },
      { status: 500 }
    );
  }
}
