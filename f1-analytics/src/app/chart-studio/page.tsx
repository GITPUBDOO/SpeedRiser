import { Suspense } from "react";
import type { Metadata } from "next";
import ChartStudioClient from "@/components/studio/ChartStudioClient";

export const metadata: Metadata = {
  title: "Chart Studio — Customizable F1 Charts ($4) | SPEEDRISER",
  description:
    "Pick any ready-made Formula 1 chart or build your own custom visual. Choose Bar, Donut, Momentum, or Radar charts, Top 5 / Top 10 / Full Grid scope, custom colors, and export SVG or CSV.",
};

export default function ChartStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center font-mono text-[13px] text-white/75">
          Loading SPEEDRISER Chart Studio...
        </div>
      }
    >
      <ChartStudioClient />
    </Suspense>
  );
}

