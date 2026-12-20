import type { Metadata } from "next";
import { Top20Client } from "@/components/editorial/Top20Client";

export const metadata: Metadata = {
  title: "Riser's Desk · Top 20 F1 Drivers of 2026 | SPEEDRISER",
  description: "SPEEDRISER's flagship annual F1 ranking: the Top 20 Formula 1 drivers of 2026 scored on championship output, car-adjusted share, teammate delta, and verified race wins.",
};

export default function Top20Drivers2026Page() {
  return <Top20Client />;
}

