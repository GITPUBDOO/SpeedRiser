import type { Metadata } from "next";
import { StoryDetailClient } from "@/components/newsroom/StoryDetailClient";

export const metadata: Metadata = {
  title: "SPEEDRISE Journal — F1 News Analysis & Opinion",
  description: "Independent SPEEDRISE journalism: why the story matters, 2026 benchmark numbers, sharp opinion points, and connected analytics.",
};

export default async function NewsStoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <StoryDetailClient slug={slug} />;
}

