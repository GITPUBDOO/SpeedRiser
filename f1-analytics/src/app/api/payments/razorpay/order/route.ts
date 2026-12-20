import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { PLANS, type PlanId } from "@/lib/payments/pricing";
import { verifyBearerToken } from "@/lib/firebase/serverVerify";

export async function POST(req: NextRequest) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay is not configured yet. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET to .env.local." },
      { status: 503 },
    );
  }

  // Verify real Firebase caller identity (never trust client-supplied uid)
  const { user, error: authError } = await verifyBearerToken(req.headers.get("authorization"));
  if (!user) {
    return NextResponse.json({ error: authError ?? "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      planId?: PlanId;
      selectedProducts?: string[];
    };

    const plan = body.planId ? PLANS[body.planId] : null;
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid planId. Use 'single' or 'bundle_6'." },
        { status: 400 },
      );
    }

    const picked = Array.isArray(body.selectedProducts)
      ? [...new Set(body.selectedProducts.map(s => String(s).trim()).filter(Boolean))]
      : [];
    if (picked.length !== plan.productLimit) {
      return NextResponse.json(
        {
          error: `Please select exactly ${plan.productLimit} product${plan.productLimit > 1 ? "s" : ""} for the ${plan.name} plan (got ${picked.length}).`,
        },
        { status: 400 },
      );
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: plan.inrPaise,
      currency: "INR",
      receipt: `sr_${plan.id}_${Date.now()}`,
      notes: {
        uid: user.uid,
        planId: plan.id,
        selectedProducts: picked.join(","),
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? keyId,
      name: plan.name,
      description: plan.description,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Razorpay order creation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
