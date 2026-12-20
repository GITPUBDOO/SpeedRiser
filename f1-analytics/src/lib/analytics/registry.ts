// ============================================================
// SPEEDRISER — Product Registry
// Every analytics product is a purchasable item ($4 unlock, or
// included in $18/month Premium). Hubs are storefronts; each
// product runs on its own detail page at /analytics/[slug].
// Future products: add the config to a hub array — the registry,
// storefronts, detail routes and Data-Lab bridges pick it up
// automatically. No other wiring required.
// ============================================================
import type { AnalyticsConfig, Selection } from "./types";
import { RACE_CENTER } from "./race-center";
import { PADDOCK_CORNER } from "./paddock-corner";
import { DRIVERS_LOUNGE } from "./drivers-lounge";
import { CARS_GARAGE } from "./cars-garage";
import { SEASON_PULSE } from "./season-pulse";

export interface HubDef {
  slug: string;
  name: string;
  accent: string;
  products: AnalyticsConfig[];
}

export const HUBS: HubDef[] = [
  { slug: "race-center", name: "Race Center", accent: "#E10600", products: RACE_CENTER },
  { slug: "paddock-corner", name: "Paddock Corner", accent: "#FFD23F", products: PADDOCK_CORNER },
  { slug: "drivers-lounge", name: "Driver's Lounge", accent: "#27F4D2", products: DRIVERS_LOUNGE },
  { slug: "cars-garage", name: "Car's Garage", accent: "#4D9FFF", products: CARS_GARAGE },
  { slug: "season-pulse", name: "Season Pulse", accent: "#FF8A3B", products: SEASON_PULSE },
];

export interface ProductRef {
  slug: string;
  hubSlug: string;
  hubName: string;
  accent: string;
  config: AnalyticsConfig;
}

export const PRODUCTS: ProductRef[] = HUBS.flatMap(h =>
  h.products.map(p => ({
    slug: p.id,
    hubSlug: h.slug,
    hubName: h.name,
    accent: h.accent,
    config: p,
  })),
);

export function getProduct(slug: string): ProductRef | null {
  return PRODUCTS.find(p => p.slug === slug) ?? null;
}

export function hubOf(hubSlug: string): HubDef | null {
  return HUBS.find(h => h.slug === hubSlug) ?? null;
}

// Sensible starting selection for a product — powers the live
// preview chart on hub storefronts and the default state on
// detail pages.
export function defaultSelection(config: AnalyticsConfig): Selection {
  const init: Selection = {};
  config.choosers.forEach(ch => {
    if (ch.kind === "race") init[ch.key] = "r23";
    else if (ch.kind === "drivers") init[ch.key] = ch.multiple ? ["ANT", "VER", "NOR"] : "ANT";
    else if (ch.kind === "teams" || ch.kind === "cars") init[ch.key] = ch.multiple ? ["MER", "FER", "RBR"] : "MER";
    else if (ch.kind === "compound") init[ch.key] = ch.multiple ? ["Soft", "Medium", "Hard"] : "Medium";
    else if (ch.kind === "condition") init[ch.key] = "Dry";
  });
  return init;
}

export const PRICE_PER_PRODUCT = 4;
export const PRICE_MONTHLY = 18;
