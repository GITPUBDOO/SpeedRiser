// ============================================================
// SPEEDRISER — Live Jolpica-Ergast Adapter → Native RawFeed
// Pulls the latest concluded race (supports 2026, 2027, etc.)
// and maps results, qualifying & pit stops straight into
// SPEEDRISER's existing RawFeed format so runPipeline() works
// automatically with zero manual pasting.
// ============================================================
import type { RawFeed, RawPitRow, RawQualiRow, RawResultRow } from "@/lib/engine/types";

const BASE = "https://api.jolpi.ca/ergast/f1";

interface JolpicaResult {
  positionText?: string;
  position?: string;
  Driver?: { code?: string; givenName?: string; familyName?: string };
  Constructor?: { name?: string };
  laps?: string;
  grid?: string;
  status?: string;
  Time?: { time?: string };
  FastestLap?: { Time?: { time?: string } };
}

interface JolpicaQuali {
  position?: string;
  Driver?: { code?: string; givenName?: string; familyName?: string };
  Q1?: string;
  Q2?: string;
  Q3?: string;
}

interface JolpicaPit {
  driverId?: string;
  lap?: string;
  stop?: string;
  duration?: string;
}

interface JolpicaRace {
  season: string;
  round: string;
  raceName: string;
  date?: string;
  Circuit?: {
    circuitName?: string;
    Location?: { locality?: string; country?: string };
  };
  Results?: JolpicaResult[];
  QualifyingResults?: JolpicaQuali[];
  PitStops?: JolpicaPit[];
}

async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 300 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function driverLabel(d?: { code?: string; givenName?: string; familyName?: string }): string {
  if (!d) return "UNK";
  if (d.code) return d.code;
  return `${d.givenName ?? ""} ${d.familyName ?? ""}`.trim() || "UNK";
}

export interface LiveRaceFetchResult {
  raw: RawFeed;
  sourceUrl: string;
  fetchedAt: string;
}

/**
 * Fetches the latest concluded race (or a specific year/round) from Jolpica-Ergast
 * and transforms it into SPEEDRISER's native RawFeed contract.
 */
export async function fetchLiveRaceFeed(options?: { year?: string | number; round?: string | number }): Promise<LiveRaceFetchResult | null> {
  const year = options?.year ?? "current";
  const round = options?.round ?? "last";
  const resultsUrl = `${BASE}/${year}/${round}/results.json`;

  const resData = await fetchJson<{ MRData?: { RaceTable?: { Races?: JolpicaRace[] } } }>(resultsUrl);
  const race = resData?.MRData?.RaceTable?.Races?.[0];
  if (!race || !race.Results || race.Results.length === 0) return null;

  const actualYear = race.season;
  const actualRound = race.round;

  // Fetch qualifying and pit stops in parallel
  const [qualiData, pitData] = await Promise.all([
    fetchJson<{ MRData?: { RaceTable?: { Races?: JolpicaRace[] } } }>(`${BASE}/${actualYear}/${actualRound}/qualifying.json`),
    fetchJson<{ MRData?: { RaceTable?: { Races?: JolpicaRace[] } } }>(`${BASE}/${actualYear}/${actualRound}/pitstops.json?limit=200`),
  ]);

  const driverIdToCode = new Map<string, string>();
  const results: RawResultRow[] = race.Results.map(r => {
    const code = driverLabel(r.Driver);
    if (r.Driver?.familyName) {
      driverIdToCode.set(r.Driver.familyName.toLowerCase(), code);
    }
    const rawTime = r.Time?.time;
    const isGap = rawTime?.startsWith("+");
    return {
      pos: r.positionText ?? r.position ?? "",
      driver: code,
      team: r.Constructor?.name,
      laps: r.laps,
      time: !isGap ? rawTime : undefined,
      gap: isGap ? rawTime : undefined,
      status: r.status,
      fastestLap: r.FastestLap?.Time?.time,
    };
  });

  const qualiRace = qualiData?.MRData?.RaceTable?.Races?.[0];
  const quali: RawQualiRow[] | undefined = qualiRace?.QualifyingResults?.map(q => ({
    driver: driverLabel(q.Driver),
    q1: q.Q1,
    q2: q.Q2,
    q3: q.Q3,
    grid: q.position,
  }));

  const pitRace = pitData?.MRData?.RaceTable?.Races?.[0];
  const pitStops: RawPitRow[] | undefined = pitRace?.PitStops?.map(p => {
    const id = (p.driverId ?? "").toLowerCase();
    const matched = driverIdToCode.get(id) ?? id.split("_").pop() ?? id;
    return {
      driver: matched,
      lap: p.lap ?? "0",
      stop: p.stop ?? "1",
      stationary: p.duration ?? "0",
    };
  });

  const raw: RawFeed = {
    season: actualYear,
    round: actualRound,
    raceName: race.raceName,
    circuit: race.Circuit?.circuitName,
    date: race.date,
    source: {
      label: `Jolpica-Ergast FIA archive · ${actualYear} R${actualRound}`,
      url: resultsUrl,
    },
    weather: "Official timing",
    results,
    quali: quali && quali.length > 0 ? quali : undefined,
    pitStops: pitStops && pitStops.length > 0 ? pitStops : undefined,
    notes: [
      `Auto-ingested from Jolpica-Ergast (${results.length} results, ${quali?.length ?? 0} quali rows, ${pitStops?.length ?? 0} pit stops).`,
      "Lap-by-lap telemetry is optional — when available, paste or attach an OpenF1/timing export for full stint curves.",
    ],
  };

  return {
    raw,
    sourceUrl: resultsUrl,
    fetchedAt: new Date().toISOString(),
  };
}

