// Single source of truth for SPEEDRISE server-verified pricing.
// Client NEVER sends prices — only planId & optional productName.

export type PlanId = "single" | "pro_monthly";

export interface PlanPricing {
  id: PlanId;
  name: string;
  usdCents: number;
  inrPaise: number;
  mode: "payment" | "subscription";
  description: string;
}

export const PLANS: Record<PlanId, PlanPricing> = {
  single: {
    id: "single",
    name: "SPEEDRISE Single Product Unlock",
    usdCents: 400, // $4.00
    inrPaise: 34900, // ₹349
    mode: "payment",
    description: "Lifetime unlock of one Riser's Analytics product + customizer + PDF print.",
  },
  pro_monthly: {
    id: "pro_monthly",
    name: "SPEEDRISE Pro Monthly",
    usdCents: 1800, // $18.00/mo
    inrPaise: 149900, // ₹1,499/mo
    mode: "subscription",
    description: "Unlimited access to all Riser's Analytics, Charts Catalogue & exact PDF exports.",
  },
};

