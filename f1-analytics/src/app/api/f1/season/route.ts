import { NextRequest, NextResponse } from "next/server";
import { DRIVERS, TEAMS } from "@/lib/f1data";
import { OFFICIAL_2026_RACES } from "@/lib/dataSources";
import { UPCOMING_2027_RACES } from "@/lib/calendarEnhanced";

const JOLPICA = "https://api.jolpi.ca/ergast/f1";

async function safeJson<T>(url: string, timeoutMs = 6000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, next: { revalidate: 300 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const yearRaw = searchParams.get("year") ?? "2026";
  const year = /^20\d{2}$/.test(yearRaw) ? yearRaw : "2026";

  // Attempt live Jolpica-Ergast standings for the requested year
  const [driverRes, teamRes] = await Promise.all([
    safeJson<{ MRData?: { StandingsTable?: { StandingsLists?: Array<{ DriverStandings?: Array<{ position: string; points: string; wins: string; Driver: { code?: string; givenName: string; familyName: string }; Constructors?: Array<{ name: string }> }> }> } } }>(`${JOLPICA}/${year}/driverStandings.json`),
    safeJson<{ MRData?: { StandingsTable?: { StandingsLists?: Array<{ ConstructorStandings?: Array<{ position: string; points: string; wins: string; Constructor: { name: string } }> }> } } }>(`${JOLPICA}/${year}/constructorStandings.json`),
  ]);

  const liveDrivers = driverRes?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings;
  const liveTeams = teamRes?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings;

  if (liveDrivers && liveDrivers.length > 0) {
    return NextResponse.json({
      year: Number(year),
      source: "live-jolpica",
      drivers: liveDrivers.map(d => ({
        pos: Number(d.position),
        code: d.Driver.code ?? d.Driver.familyName.slice(0, 3).toUpperCase(),
        name: `${d.Driver.givenName} ${d.Driver.familyName}`,
        team: d.Constructors?.[0]?.name ?? "—",
        points: Number(d.points),
        wins: Number(d.wins),
      })),
      constructors: (liveTeams ?? []).map(t => ({
        pos: Number(t.position),
        name: t.Constructor.name,
        points: Number(t.points),
        wins: Number(t.wins),
      })),
      roundsPlanned: year === "2027" ? UPCOMING_2027_RACES.length : OFFICIAL_2026_RACES.length,
    });
  }

  // Graceful fallback to SPEEDRISER's verified local datasets
  return NextResponse.json({
    year: Number(year),
    source: year === "2027" ? "provisional-2027" : "verified-2026-baseline",
    drivers: year === "2027" ? [] : DRIVERS.map(d => ({ pos: d.pos, code: d.code, name: d.name, team: d.team, points: d.points })),
    constructors: year === "2027" ? [] : TEAMS.map(t => ({ pos: t.pos, name: t.name, points: t.points })),
    roundsPlanned: year === "2027" ? UPCOMING_2027_RACES.length : OFFICIAL_2026_RACES.length,
    calendar: year === "2027" ? UPCOMING_2027_RACES : OFFICIAL_2026_RACES,
  });
}

