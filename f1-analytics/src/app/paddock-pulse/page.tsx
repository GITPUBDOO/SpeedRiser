import type { Metadata } from "next";
import { PaddockPulseClient } from "@/components/social/PaddockPulseClient";

export const metadata: Metadata = {
  title: "Paddock Pulse · F1 Social Hub | SPEEDRISER",
  description: "Curated official Formula 1, FIA, team, driver, and circuit social channels paired with original SPEEDRISER context and an interactive paddock poll.",
};

export default function PaddockPulsePage() {
  return <PaddockPulseClient />;
}

