import { Suspense } from "react";
import type { Metadata } from "next";
import ChartsCatalogueClient from "@/components/charts/ChartsCatalogueClient";

export const metadata: Metadata = {
  title: "Pro Charts Catalogue — Exact-Format PDF Export | SPEEDRISER",
  description:
    "Explore SPEEDRISER's luxury F1 chart catalogue: concentric rings, polar rose fans, glowing capsules, LED telemetry blocks, pill bars, and radial tick dials with $18/month Pro PDF printing.",
};

export default function ChartsCataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-[13px] text-white/75">
          Loading Pro Charts Catalogue...
        </div>
      }
    >
      <ChartsCatalogueClient />
    </Suspense>
  );
}

