import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { PLANS, type PlanId } from "@/lib/payments/pricing";
import { verifyBearerToken } from "@/lib/firebase/serverVerify";

export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to .env.local." },
      { status: 503 },
    );
  }

  // Verify real Firebase caller identity (never trust client-supplied uid/email)
  const { user, error: authError } = await verifyBearerToken(req.headers.get("authorization"));
  if (!user) {
    return NextResponse.json({ error: authError ?? "Authentication required." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      planId?: PlanId;
      productName?: string;
    };

    const plan = body.planId ? PLANS[body.planId] : null;
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid planId. Use 'single' or 'bundle_6'." },
        { status: 400 },
      );
    }

    const stripe = new Stripe(secretKey);
    const origin = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
    const itemName =
      plan.id === "single" && body.productName ? `${body.productName} — SPEEDRISER` : plan.name;

    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      customer_email: user.email || undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: plan.usdCents,
            product_data: {
              name: itemName,
              description: plan.description,
            },
            ...(plan.mode === "subscription" ? { recurring: { interval: "month" } } : {}),
          },
        },
      ],
      metadata: {
        uid: user.uid,
        planId: plan.id,
        productName: body.productName ?? "",
      },
      success_url: `${origin}/premium?payment=success&provider=stripe&plan=${plan.id}&product=${encodeURIComponent(body.productName ?? "")}`,
      cancel_url: `${origin}/premium?payment=cancelled&provider=stripe`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stripe checkout failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
