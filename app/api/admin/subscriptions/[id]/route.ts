
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectToDatabase } from "@/infrastructure/database/connection";
import { verifyAdminRequest } from "@/lib/admin/adminAuth";
import SubscriptionPlan from "@/features/admin/models/SubscriptionPlan.model";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const allowedBillingCycles = [
  "monthly",
  "yearly",
  "lifetime",
] as const;

export async function PATCH(
  req: NextRequest,
  context: RouteContext
) {
  try {
    const auth = await verifyAdminRequest(req);

    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid plan ID." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const plan = await SubscriptionPlan.findById(id);

    if (!plan) {
      return NextResponse.json(
        { success: false, message: "Subscription plan not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    console.log("PATCH REQUEST BODY:", body);

    const allowedFields = [
      "name",
      "slug",
      "description",
      "billingCycle",
      "priceInPaise",
      "durationDays",
      "features",
      "isActive",
      "sortOrder",
    ];

    const unknownFields = Object.keys(body).filter(
      (key) => !allowedFields.includes(key)
    );

    if (unknownFields.length > 0) {
      return NextResponse.json(
        { success: false, message: "Invalid update fields." },
        { status: 400 }
      );
    }

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > 60
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid plan name." },
          { status: 400 }
        );
      }

      plan.name = body.name.trim();
    }

    if (body.slug !== undefined) {
      if (
        typeof body.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
          body.slug.trim()
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid plan slug." },
          { status: 400 }
        );
      }

      const normalizedSlug = body.slug.trim().toLowerCase();

      const existing = await SubscriptionPlan.findOne({
        slug: normalizedSlug,
        _id: { $ne: id },
      });

      if (existing) {
        return NextResponse.json(
          { success: false, message: "Plan slug already exists." },
          { status: 409 }
        );
      }

      plan.slug = normalizedSlug;
    }

    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        body.description.length > 300
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid description." },
          { status: 400 }
        );
      }

      plan.description = body.description.trim();
    }

    if (body.billingCycle !== undefined) {
      if (
        !allowedBillingCycles.includes(body.billingCycle)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid billing cycle." },
          { status: 400 }
        );
      }

      plan.billingCycle = body.billingCycle;
    }

    if (body.priceInPaise !== undefined) {
      if (
        typeof body.priceInPaise !== "number" ||
        !Number.isSafeInteger(body.priceInPaise) ||
        body.priceInPaise < 0
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid plan price." },
          { status: 400 }
        );
      }

      plan.priceInPaise = body.priceInPaise;
    }

    if (body.durationDays !== undefined) {
      if (
        body.durationDays !== null &&
        (
          !Number.isInteger(body.durationDays) ||
          body.durationDays <= 0
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid duration." },
          { status: 400 }
        );
      }

      plan.durationDays = body.durationDays;
    }

    if (body.features !== undefined) {
      if (
        !Array.isArray(body.features) ||
        !body.features.every(
          (feature: unknown) =>
            typeof feature === "string" &&
            feature.trim().length > 0 &&
            feature.length <= 150
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid features." },
          { status: 400 }
        );
      }

      plan.features = body.features.map(
        (feature: string) => feature.trim()
      );
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid active status." },
          { status: 400 }
        );
      }

      plan.isActive = body.isActive;
    }

    if (body.sortOrder !== undefined) {
      if (
        !Number.isInteger(body.sortOrder) ||
        body.sortOrder < 0
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid sort order." },
          { status: 400 }
        );
      }

      plan.sortOrder = body.sortOrder;
    }

    if (
      plan.billingCycle === "lifetime"
        ? plan.durationDays !== null
        : !Number.isInteger(plan.durationDays) ||
          plan.durationDays === null ||
          plan.durationDays <= 0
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

    await plan.save();

    return NextResponse.json({
      success: true,
      message: "Subscription plan updated successfully.",
      plan,
    });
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

    console.error("Admin subscription PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update subscription plan.",
      },
      { status: 500 }
    );
  }
}
