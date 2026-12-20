// Single source of truth for SPEEDRISER server-verified pricing.
// Client NEVER sends prices — only planId & optional productName.

export type PlanId = "single" | "bundle_6";

export interface PlanPricing {
  id: PlanId;
  name: string;
  usdCents: number;
  inrPaise: number;
  mode: "payment" | "subscription";
  productLimit: number;
  description: string;
}

export const PLANS: Record<PlanId, PlanPricing> = {
  single: {
    id: "single",
    name: "SPEEDRISER Single Product (Pick 1)",
    usdCents: 400, // $4.00 one-time
    inrPaise: 34900, // ₹349 one-time
    mode: "payment",
    productLimit: 1,
    description: "Lifetime unlock of 1 Riser's Analytics product + 12-chart customizer + 70% expand + PDF print.",
  },
  bundle_6: {
    id: "bundle_6",
    name: "SPEEDRISER Pick Any 6 Bundle",
    usdCents: 1800, // $18.00 one-time ($24 value — 25% OFF)
    inrPaise: 149900, // ₹1,499 one-time
    mode: "payment",
    productLimit: 6,
    description: "Lifetime unlock of any 6 Riser's Analytics products + 12-chart customizer + 70% expand + PDF print (save $6 · 25% off).",
  },
};

