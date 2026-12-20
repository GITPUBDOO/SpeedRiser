// ============================================================
// SPEEDRISER — CHART COLOR DOCTRINE
// One color, one meaning. No rainbow soup: every hue on a
// SPEEDRISER chart carries a defined usage, so a reader learns
// the palette once and reads every product faster.
// ============================================================

export interface ColorRole {
  hex: string;
  usage: string;
}

export const ROLES: Record<string, ColorRole> = {
  pace:     { hex: "#27F4D2", usage: "pace · speed · momentum — the primary story line" },
  hero:     { hex: "#FFD23F", usage: "champion · best-in-class · highlight numbers" },
  rival:    { hex: "#4D9FFF", usage: "benchmark · the comparison series" },
  warn:     { hex: "#FF8A3B", usage: "degradation · risk · caution zones" },
  danger:   { hex: "#FF3B3F", usage: "loss · decline · DNF · failure" },
  strategy: { hex: "#FF7AC8", usage: "pit wall · strategy calls · creative plays" },
  gain:     { hex: "#8BFF6B", usage: "positions gained · positive deltas" },
  condition:{ hex: "#B29BFF", usage: "weather · track conditions · special states" },
  baseline: { hex: "#9AA6B2", usage: "field average · neutral context" },
};

/** pick a role's hex, e.g. role("hero") → #FFD23F */
export const role = (r: keyof typeof ROLES | string): string =>
  (ROLES[r as string] ?? ROLES.baseline).hex;

/** rate a score into the standard heat ramp (good → bad) */
export function heat(score: number): string {
  if (score >= 75) return ROLES.pace.hex;
  if (score >= 55) return ROLES.gain.hex;
  if (score >= 40) return ROLES.hero.hex;
  if (score >= 25) return ROLES.warn.hex;
  return ROLES.danger.hex;
}

// ------------------------------------------------------------
// TYRE GANTT — compounds keep their FIA-standard colours:
// the one place where colour IS the data.
// ------------------------------------------------------------
export const GANTT_COMPOUND: Record<string, string> = {
  Soft: "#FF3B3F",
  Medium: "#FFD23F",
  Hard: "#EDEDED",
  Intermediate: "#43D64B",
  Wet: "#0066FF",
  Unknown: "#7A8794",
};

export const compoundColor = (c: string): string => GANTT_COMPOUND[c] ?? GANTT_COMPOUND.Unknown;
