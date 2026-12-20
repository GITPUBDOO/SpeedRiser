import { NextRequest, NextResponse } from "next/server";
import { fetchLatestOpenF1RaceSession, fetchOpenF1Laps } from "@/lib/live/openf1Client";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const keyParam = searchParams.get("session_key");
  const driverParam = searchParams.get("driver_number");
  const yearParam = searchParams.get("year");

  const sessionKey = keyParam && /^\d+$/.test(keyParam) ? Number(keyParam) : null;
  const driverNumber = driverParam && /^\d+$/.test(driverParam) ? Number(driverParam) : undefined;
  const year = yearParam && /^20\d{2}$/.test(yearParam) ? Number(yearParam) : undefined;

  const session = sessionKey
    ? { session_key: sessionKey, session_name: "Selected Session", session_type: "Race" }
    : await fetchLatestOpenF1RaceSession(year);

  if (!session) {
    return NextResponse.json({
      source: "unavailable",
      session: null,
      laps: [],
      notice: "OpenF1 live session data is not currently reachable or no race session exists yet for that year.",
    });
  }

  const laps = await fetchOpenF1Laps(session.session_key, driverNumber);
  const validDurations = laps
    .map(l => l.lap_duration)
    .filter((v): v is number => typeof v === "number" && v > 40 && v < 220)
    .sort((a, b) => a - b);

  const medianLapSec =
    validDurations.length > 0
      ? Number(validDurations[Math.floor(validDurations.length / 2)].toFixed(3))
      : null;

  return NextResponse.json({
    source: "live-openf1",
    session,
    lapCount: laps.length,
    medianLapSec,
    fastestLapSec: validDurations[0] ? Number(validDurations[0].toFixed(3)) : null,
    laps: laps.slice(0, 120),
  });
}

