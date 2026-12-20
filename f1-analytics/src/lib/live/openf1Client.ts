// ============================================================
// SPEEDRISER — OpenF1 Lightweight Client
// Pulls real lap, stint & session-pace data from api.openf1.org
// when available (zero API key required for public archive).
// ============================================================

const OPENF1_BASE = "https://api.openf1.org/v1";

export interface OpenF1Session {
  session_key: number;
  session_name: string;
  session_type: string;
  country_name: string;
  circuit_short_name: string;
  year: number;
  date_start: string;
}

export interface OpenF1Lap {
  driver_number: number;
  lap_number: number;
  lap_duration: number | null;
  sector_1_duration?: number | null;
  sector_2_duration?: number | null;
  sector_3_duration?: number | null;
  is_pit_out_lap?: boolean;
}

async function fetchOpenF1<T>(path: string, timeoutMs = 6000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${OPENF1_BASE}${path}`, {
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

export async function fetchLatestOpenF1RaceSession(year?: number): Promise<OpenF1Session | null> {
  const y = year ?? new Date().getFullYear();
  const sessions = await fetchOpenF1<OpenF1Session[]>(`/sessions?year=${y}&session_type=Race`);
  if (!sessions || sessions.length === 0) return null;
  return sessions[sessions.length - 1] ?? null;
}

export async function fetchOpenF1Laps(sessionKey: number, driverNumber?: number): Promise<OpenF1Lap[]> {
  const query = driverNumber ? `&driver_number=${driverNumber}` : "";
  const laps = await fetchOpenF1<OpenF1Lap[]>(`/laps?session_key=${sessionKey}${query}`, 7000);
  return Array.isArray(laps) ? laps.slice(0, 400) : [];
}

