import { NextRequest, NextResponse } from "next/server";
import { fetchLiveRaceFeed } from "@/lib/live/jolpicaClient";
import { runPipeline } from "@/lib/engine/pipeline";
import { buildSampleFeed } from "@/lib/engine/sample";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const year = searchParams.get("year") ?? "current";
  const round = searchParams.get("round") ?? "last";

  // Sanitize query params strictly
  const validYear = /^(current|20\d{2})$/.test(year) ? year : "current";
  const validRound = /^(last|[1-9]\d?)$/.test(round) ? round : "last";

  const live = await fetchLiveRaceFeed({ year: validYear, round: validRound });

  if (live) {
    const result = runPipeline(live.raw);
    return NextResponse.json({
      mode: "live",
      fetchedAt: live.fetchedAt,
      sourceUrl: live.sourceUrl,
      raw: live.raw,
      result,
    });
  }

  // Fallback to deterministic sample feed so auto-pull never breaks offline
  const sample = buildSampleFeed();
  const result = runPipeline(sample);
  return NextResponse.json({
    mode: "sample-fallback",
    fetchedAt: new Date().toISOString(),
    sourceUrl: null,
    notice: "Live FIA/Jolpica feed was unreachable or that round has no published results yet. Loaded the built-in sample race feed instead.",
    raw: sample,
    result,
  });
}

