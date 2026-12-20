// ============================================================
// SPEEDRISER DATA ENGINE — types
// Pipeline: RAW FEED -> CLEANSE -> INTEGRATE -> REASONING
//          -> PRODUCT BRIDGES (steps, charts, verdict)
// ============================================================
import type { StepDef, VerdictDef } from "@/lib/analytics/types";

// ---------------- RAW (what a user pastes after a race) ----------------
export interface RawResultRow {
  pos: string; driver: string; team?: string;
  laps?: string; time?: string; gap?: string;
  status?: string; stops?: string; fastestLap?: string;
}
export interface RawQualiRow { driver: string; q1?: string; q2?: string; q3?: string; grid?: string }
export interface RawPitRow { driver: string; lap: string; stop: string; stationary: string; compound?: string }
export interface RawLapRow {
  driver: string; lap: string; lapTime?: string; compound?: string;
  pos?: string; flag?: string; note?: string;
}
export interface RawFeed {
  season: string | number; round: string | number;
  raceName: string; circuit?: string; date?: string;
  source?: { label: string; url?: string };
  weather?: string; airTemp?: string; trackTemp?: string;
  results: RawResultRow[];
  quali?: RawQualiRow[];
  pitStops?: RawPitRow[];
  laps?: RawLapRow[];
  notes?: string[];
}

// ---------------- CLEANSE LOG ----------------
export type LogLevel = "fix" | "warn" | "info" | "drop";
export interface LogEntry { stage: "ingest" | "cleanse" | "integrate" | "reason"; level: LogLevel; detail: string }

// ---------------- CLEAN (normalized, typed) ----------------
export type StatusKind = "FIN" | "DNF" | "DNS" | "DSQ";

export interface CleanStint { compound: string; fromLap: number; toLap: number; laps: number }
export interface CleanStop { lap: number; stationarySec: number; compound?: string }

export interface CleanDriver {
  code: string; name: string; teamCode: string; teamName: string; color: string;
  grid: number; finish: number | null; classified: boolean;
  status: string; statusKind: StatusKind; lapsDone: number;
  points: number; totalTimeSec: number | null; gapSec: number | null; lapsBehind: number;
  fastestLapSec: number | null;
  stops: CleanStop[]; lapTimes: number[]; lapNumbers: number[]; lapCompounds: string[];
  positionCurve: number[]; stints: CleanStint[];
  paceAvg: number; paceStd: number;
}

export interface CleanFeed {
  season: string; round: string; raceName: string; circuit: string; date: string;
  source?: { label: string; url?: string };
  weather: string; airTemp: string; trackTemp: string; totalLaps: number;
  drivers: CleanDriver[];
  sourceRows: { results: number; quali: number; pits: number; laps: number };
  log: LogEntry[];
  // field-level integration
  leaderPerLap: string[]; leadChanges: number;
  safetyCarLaps: number[]; medianLapSec: number;
  fastestLapDriver: string | null; fastestLapSec: number | null;
}

// ---------------- INTELLIGENCE (reasoning layer output) ----------------
export type Domain = "Start" | "Pace" | "Strategy" | "Pitwall" | "Overtaking" | "Reliability" | "Championship" | "Conditions";
export const DOMAIN_COLORS: Record<Domain, string> = {
  Start: "#FF8A3B", Pace: "#27F4D2", Strategy: "#FFD23F", Pitwall: "#FF7AC8",
  Overtaking: "#4D9FFF", Reliability: "#FF3B3F", Championship: "#8BFF6B", Conditions: "#B29BFF",
};

export interface Insight {
  id: string; domain: Domain; title: string; detail: string; evidence: string; confidence: number;
}
export interface IntelMetric { label: string; value: string; sub?: string; color?: string }

export interface RaceIntelligence {
  raceName: string; circuit: string; weather: string; date: string; totalLaps: number;
  winner: string; runnerUp: string; poleman: string; margin: string;
  story: string[];
  insights: Insight[];
  metrics: IntelMetric[];
  dramaIndex: number;
  driverOfTheDay: string;
  confidence: number;
}

// ---------------- PRODUCT BRIDGES ----------------
export interface Bridge {
  id: string;
  name: string;
  page: string;
  blurb: string;
  accent: string;
  premium: boolean;
  build: (feed: CleanFeed, intel: RaceIntelligence) => { steps: StepDef[]; verdict: VerdictDef };
}
export interface ProductOutput {
  id: string; name: string; page: string; blurb: string; accent: string; premium: boolean;
  steps: StepDef[]; verdict: VerdictDef;
}

export interface PipelineStage {
  name: string; icon: string; ok: boolean; headline: string;
  log: LogEntry[];
}
export interface PipelineResult {
  stages: PipelineStage[];
  feed: CleanFeed;
  intel: RaceIntelligence;
  products: ProductOutput[];
}
