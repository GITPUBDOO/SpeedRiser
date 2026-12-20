import type { Metadata } from "next";
import { NewsroomClient } from "@/components/newsroom/NewsroomClient";

export const metadata: Metadata = {
  title: "SPEEDRISER Newsroom — Live Verified F1 Wire & Analytics Bridges",
  description: "Live Formula 1 news aggregated from official FIA/F1 statements and trusted motorsport wires, deduplicated and connected straight to SPEEDRISER analytics.",
};

export default function NewsroomPage() {
  return <NewsroomClient />;
}

