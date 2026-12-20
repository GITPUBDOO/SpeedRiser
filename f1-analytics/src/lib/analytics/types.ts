// SPEEDRISER — analytics engine types

export type ChooserKind = "race" | "drivers" | "teams" | "cars" | "compound" | "condition";

export interface ChooserConfig {
  key: string;
  label: string;
  kind: ChooserKind;
  multiple?: boolean;
  max?: number;
  hint?: string;
}

export type Selection = Record<string, string | string[]>;

export interface Series {
  name: string;
  color: string;
  points: number[];
}

export type ChartSpec =
  | { kind: "line"; xLabels: string[]; series: Series[]; yLabel: string; area?: boolean; dashed?: number[] }
  | { kind: "wave"; xLabels: string[]; series: Series[]; yLabel: string }
  | { kind: "bar"; xLabels: string[]; series: Series[]; yLabel: string; stacked?: boolean }
  | { kind: "hbar"; items: { label: string; value: number; color: string; sub?: string }[]; unit?: string }
  | { kind: "radar"; axes: string[]; series: { name: string; color: string; values: number[] }[] }
  | { kind: "donut"; slices: { label: string; value: number; color: string }[]; center?: string }
  | { kind: "scatter"; points: { x: number; y: number; label: string; color: string }[]; xLabel: string; yLabel: string }
  | { kind: "gauge"; value: number; max: number; label: string; color: string; sub?: string }
  | { kind: "stints"; rows: { label: string; segments: { compound: string; laps: number; color: string }[] }[]; xLabel: string }
  | { kind: "gantt"; rows: { label: string; segments: { start: number; end: number; color: string; label?: string }[] }[]; xLabel: string; markers?: { at: number; label: string; color?: string }[] }
  | { kind: "kpiRow"; items: { label: string; value: string; sub?: string; color?: string }[] };

export interface StepDef {
  title: string;
  eyebrow?: string;
  headline: string;
  body: string[];
  readout?: string; // the punchy number callout
  chart: ChartSpec;
}

export interface VerdictDef {
  headline: string;
  rating: number; // 0-100
  ratingLabel: string;
  body: string[];
  stats: { label: string; value: string }[];
  verdictBadge: "ELITE" | "STRONG" | "BALANCED" | "COSTLY" | "SEVERE";
}

export interface AnalyticsConfig {
  id: string;
  name: string;
  icon: string; // lucide icon name key
  tagline: string;
  what: string;
  howTo: string[];
  premium?: boolean;
  choosers: ChooserConfig[];
  compute: (sel: Selection) => { steps: StepDef[]; verdict: VerdictDef; summary: string };
}

export const BADGE_COLORS: Record<VerdictDef["verdictBadge"], string> = {
  ELITE: "#27F4D2", STRONG: "#8BFF6B", BALANCED: "#FFD23F", COSTLY: "#FF8A3B", SEVERE: "#FF3B3F",
};

// Explicit provenance status so UI never presents modeled outputs as measured race facts
export type DataStatus = "measured" | "modeled" | "mixed" | "user-supplied" | "unavailable";

export const DATA_STATUS_META: Record<
  DataStatus,
  { label: string; color: string; summary: string }
> = {
  measured: {
    label: "MEASURED DATA",
    color: "#22C55E",
    summary: "Derived directly from verified session or official classification records.",
  },
  mixed: {
    label: "OFFICIAL TOTALS + MODEL",
    color: "#FACC15",
    summary: "Headline totals link to official Formula 1 standings; round-by-round curves are illustrative models.",
  },
  modeled: {
    label: "MODELED EXPLORER",
    color: "#F97316",
    summary: "Illustrative scenario model derived from season totals — not official lap timing or live telemetry.",
  },
  "user-supplied": {
    label: "USER-SUPPLIED FEED",
    color: "#3B82F6",
    summary: "Computed from the JSON feed you uploaded. Not independently verified by SpeedRiser.",
  },
  unavailable: {
    label: "DATA UNAVAILABLE",
    color: "#FF3B30",
    summary: "Required session-level input is not available for this selection yet.",
  },
};
