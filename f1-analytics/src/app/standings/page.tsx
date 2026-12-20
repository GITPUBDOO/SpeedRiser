import { Suspense } from "react";
import type { Metadata } from "next";
import StandingsClient from "@/components/standings/StandingsClient";

export const metadata: Metadata = {
  title: "2026 Championship Standings — Drivers & Constructors | SPEEDRISER",
  description:
    "Explore all 25 Formula 1 drivers and all 11 constructors of the 2026 season with interactive points curves, team shares, engine details, and head-to-head comparison.",
};

export default function StandingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-[13px] text-white/75">
          Loading 2026 Championship Atlas...
        </div>
      }
    >
      <StandingsClient />
    </Suspense>
  );
}

