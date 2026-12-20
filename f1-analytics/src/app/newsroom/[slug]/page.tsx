import type { Metadata } from "next";
import { StoryDetailClient } from "@/components/newsroom/StoryDetailClient";

export const metadata: Metadata = {
  title: "SPEEDRISER Journal — F1 News Analysis & Opinion",
  description: "Independent SPEEDRISER journalism: why the story matters, 2026 benchmark numbers, sharp opinion points, and connected analytics.",
};

export default async function NewsStoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <StoryDetailClient slug={slug} />;
}

