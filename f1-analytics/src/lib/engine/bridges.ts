// ============================================================
// SPEEDRISER DATA ENGINE — STAGE 5: PRODUCT BRIDGES
// The dispatch layer. Converts the reasoned race intelligence
// into steps, charts and verdicts for EVERY analytics product
// on SPEEDRISER. Data-driven and pluggable: each product
// declares its six "views" (chart factory + insight domain);
// dispatch() renders the rest. A future tool registers its
// views and the whole pipeline picks it up automatically.
// ============================================================
import type { StepDef, VerdictDef, ChartSpec } from "@/lib/analytics/types";
import { compoundColor, role, heat } from "@/lib/analytics/chartTheme";
import { PRODUCTS, PRICE_PER_PRODUCT } from "@/lib/analytics/registry";
import type { CleanFeed, RaceIntelligence, Domain, ProductOutput } from "./types";
import { getDriver } from "@/lib/f1data";

// ------------------------------------------------------------
// CHART FACTORIES — real feed → ChartSpec, no modelling
// ------------------------------------------------------------
const topFinishers = (feed: CleanFeed, n = 6) =>
  feed.drivers.filter(d => d.classified && d.finish != null).sort((a, b) => (a.finish ?? 99) - (b.finish ?? 99)).slice(0, n);

export function posCurveChart(feed: CleanFeed): ChartSpec {
  const lanes = topFinishers(feed, 5).filter(d => d.positionCurve.length > 2);
  const n = Math.max(...lanes.map(d => d.positionCurve.length));
  return {
    kind: "line",
    xLabels: Array.from({ length: n }, (_, i) => `L${i + 1}`),
    yLabel: "track position",
    series: lanes.map(d => ({ name: d.code, color: d.color, points: Array.from({ length: n }, (_, i) => d.positionCurve[i] ?? d.positionCurve.at(-1) ?? d.finish ?? 20) })),
  };
}

export function tyreGantt(feed: CleanFeed): ChartSpec {
  const lanes = feed.drivers.filter(d => d.stints.length).sort((a, b) => (a.finish ?? 99) - (b.finish ?? 99)).slice(0, 7);
  return {
    kind: "gantt",
    rows: lanes.map(d => ({
      label: d.code,
      segments: d.stints.map(s => ({ start: s.fromLap, end: s.toLap, color: compoundColor(s.compound), label: s.compound })),
    })),
    xLabel: `Lap timeline · ${feed.raceName}`,
    markers: feed.safetyCarLaps.map(l => ({ at: l, label: "SC", color: role("hero") })),
  };
}

export function paceTraceChart(feed: CleanFeed, kind: "line" | "wave" = "line"): ChartSpec {
  const lanes = feed.drivers.filter(d => d.classified && d.lapTimes.length > 3).sort((a, b) => (a.finish ?? 99) - (b.finish ?? 99)).slice(0, 4);
  const n = Math.max(...lanes.map(d => d.lapTimes.length));
  return kind === "wave"
    ? { kind: "wave", xLabels: Array.from({ length: n }, (_, i) => `L${i + 1}`), yLabel: "lap time (s)",
        series: lanes.map(d => ({ name: d.code, color: d.color, points: d.lapTimes.slice(0, n) })) }
    : { kind: "line", xLabels: Array.from({ length: n }, (_, i) => `L${i + 1}`), yLabel: "lap time (s)",
        series: lanes.map(d => ({ name: d.code, color: d.color, points: d.lapTimes.slice(0, n) })) };
}

export function paceDeltaH(feed: CleanFeed): ChartSpec {
  const base = Math.min(...feed.drivers.filter(d => d.paceAvg > 0).map(d => d.paceAvg), Infinity);
  return {
    kind: "hbar", unit: "s/lap",
    items: feed.drivers.filter(d => d.paceAvg > 0).sort((a, b) => a.paceAvg - b.paceAvg).slice(0, 8)
      .map(d => ({ label: `${d.code} · ${d.teamName.split(" ")[0]}`, value: +(d.paceAvg - base).toFixed(3), color: d.color, sub: `${d.paceAvg.toFixed(2)}s avg` })),
  };
}

export function consistencyChart(feed: CleanFeed): ChartSpec {
  const lanes = feed.drivers.filter(d => d.classified && d.lapTimes.length > 5).sort((a, b) => a.paceStd - b.paceStd).slice(0, 8);
  return {
    kind: "bar", yLabel: "lap-time spread σ (s)",
    xLabels: lanes.map(d => d.code),
    series: [{ name: "Consistency σ", color: role("warn"), points: lanes.map(d => +d.paceStd.toFixed(3)) }],
  };
}

export function stopsChart(feed: CleanFeed): ChartSpec {
  const lanes = feed.drivers.filter(d => d.stops.length).sort((a, b) => avgSec(a) - avgSec(b));
  return {
    kind: "hbar", unit: "s",
    items: lanes.slice(0, 8).map(d => ({
      label: d.code, value: +avgSec(d).toFixed(3), color: d.color, sub: `${d.stops.length} stop${d.stops.length > 1 ? "s" : ""}`,
    })),
  };
}
const avgSec = (d: CleanFeed["drivers"][number]) => d.stops.reduce((a, s) => a + s.stationarySec, 0) / Math.max(1, d.stops.length);

export function swingsChart(feed: CleanFeed): ChartSpec {
  const lanes = feed.drivers.filter(d => d.classified).sort((a, b) => (b.grid - (b.finish ?? 0)) - (a.grid - (a.finish ?? 0))).slice(0, 10);
  return {
    kind: "bar", yLabel: "places gained (+) / lost (−)",
    xLabels: lanes.map(d => d.code),
    series: [
      { name: "Gained", color: role("gain"), points: lanes.map(d => Math.max(0, d.grid - (d.finish ?? 0))) },
      { name: "Lost", color: role("danger"), points: lanes.map(d => Math.min(0, d.grid - (d.finish ?? 0))) },
    ],
  };
}

export function gridScatter(feed: CleanFeed): ChartSpec {
  return {
    kind: "scatter", xLabel: "grid position", yLabel: "finish position",
    points: feed.drivers.filter(d => d.classified && d.finish != null).map(d => ({
      x: d.grid, y: d.finish!, label: d.code, color: d.color,
    })),
  };
}

export function teamPointsChart(feed: CleanFeed, mode: "bar" | "donut" = "bar"): ChartSpec {
  const teamPts = new Map<string, { pts: number; color: string }>();
  feed.drivers.forEach(d => {
    const e = teamPts.get(d.teamName) ?? { pts: 0, color: d.color };
    e.pts += d.points;
    teamPts.set(d.teamName, e);
  });
  const teams = [...teamPts.entries()].filter(t => t[1].pts > 0).sort((a, b) => b[1].pts - a[1].pts);
  return mode === "donut"
    ? { kind: "donut", center: "round points", slices: teams.map(([name, v]) => ({ label: name, value: v.pts, color: v.color })) }
    : { kind: "bar", yLabel: "points this round", xLabels: teams.map(([name]) => name.split(" ")[0]),
        series: [{ name: "Team haul", color: role("hero"), points: teams.map(([, v]) => v.pts) }] };
}

export function compoundDonut(feed: CleanFeed): ChartSpec {
  const laps = new Map<string, number>();
  feed.drivers.forEach(d => d.stints.forEach(s => laps.set(s.compound, (laps.get(s.compound) ?? 0) + s.laps)));
  return {
    kind: "donut", center: "tyre laps",
    slices: [...laps.entries()].sort((a, b) => b[1] - a[1]).map(([comp, l]) => ({ label: comp, value: l, color: compoundColor(comp) })),
  };
}

export function statusDonut(feed: CleanFeed): ChartSpec {
  const mech = feed.drivers.filter(d => /power unit|engine|hydraulic|gearbox|brake/i.test(d.status)).length;
  const contact = feed.drivers.filter(d => /collision|accident|damage|spun/i.test(d.status)).length;
  const fin = feed.drivers.filter(d => d.classified).length;
  return {
    kind: "donut", center: "entries",
    slices: [
      { label: "Classified", value: fin, color: role("gain") },
      { label: "Mechanical", value: mech, color: role("danger") },
      { label: "Contact", value: contact, color: role("warn") },
    ].filter(s => s.value > 0),
  };
}

export function dnaRadar(feed: CleanFeed): ChartSpec {
  const lanes = topFinishers(feed, 3);
  const fastest = Math.min(...feed.drivers.filter(d => d.paceAvg > 0).map(d => d.paceAvg));
  const minStd = Math.min(...feed.drivers.filter(d => d.paceStd > 0).map(d => d.paceStd));
  return {
    kind: "radar", axes: ["Pace", "Consistency", "Racecraft", "Result", "Efficiency"],
    series: lanes.map(d => ({
      name: d.code, color: d.color,
      values: [
        Math.round(Math.max(5, 100 - (d.paceAvg - fastest) * 120)),
        Math.round(Math.max(5, 100 - (d.paceStd - minStd) * 90)),
        Math.min(100, (d.grid - (d.finish ?? d.grid)) * 18 + 50),
        Math.round(100 - ((d.finish ?? 20) - 1) * 5.2),
        Math.round(100 - d.stops.length * 18),
      ].map(v => Math.max(4, Math.min(100, v))),
    })),
  };
}

export function lapMeanWave(feed: CleanFeed): ChartSpec {
  const means: number[] = [];
  const n = Math.max(...feed.drivers.map(d => d.lapTimes.length));
  for (let i = 0; i < n; i++) {
    const vals = feed.drivers.map(d => d.lapTimes[i]).filter(t => Number.isFinite(t) && t > 0);
    means.push(vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : 0);
  }
  return {
    kind: "wave", xLabels: means.map((_, i) => `L${i + 1}`), yLabel: "field mean lap (s)",
    series: [{ name: "Race rhythm", color: role("pace"), points: means }],
  };
}

export function insightKpis(intel: RaceIntelligence, domain: Domain): ChartSpec {
  const rel = intel.insights.filter(i => i.domain === domain).slice(0, 4);
  return {
    kind: "kpiRow",
    items: rel.length ? rel.map((ins, i) => ({
      label: ins.title.split(":")[0], value: ins.title.split(":")[1]?.trim() ?? ins.evidence.slice(0, 14),
      sub: `confidence ${Math.round(ins.confidence * 100)}%`, color: ["#27F4D2", "#FFD23F", "#4D9FFF", "#FF7AC8"][i % 4],
    })) : intel.metrics.slice(0, 4).map(m => ({ label: m.label, value: m.value, sub: m.sub, color: m.color })),
  };
}

export function dramaGauge(intel: RaceIntelligence): ChartSpec {
  return { kind: "gauge", value: intel.dramaIndex, max: 100, color: heat(intel.dramaIndex), label: "Drama index", sub: `${intel.raceName} · from lead changes, SC windows, swings & margin` };
}

export function confGauge(intel: RaceIntelligence): ChartSpec {
  return { kind: "gauge", value: intel.confidence, max: 100, color: heat(intel.confidence), label: "Feed confidence", sub: "lap-log & session coverage of the pipeline input" };
}

// ------------------------------------------------------------
// VIEW MODEL — each product declares six views
// ------------------------------------------------------------
interface ViewDef {
  eyebrow: string;
  title: string;
  chart: (f: CleanFeed, i: RaceIntelligence) => ChartSpec;
  text: (f: CleanFeed, i: RaceIntelligence) => { headline: string; body: string[] };
}

const insightText = (i: RaceIntelligence, domains: Domain[]) => {
  const ins = i.insights.filter(x => domains.includes(x.domain));
  return {
    headline: ins[0]?.title ?? i.story[0],
    body: ins.slice(0, 2).map(x => `${x.detail} (${x.evidence})`),
  };
};

const VIEWS: Record<string, ViewDef[]> = {
  "tyre-decoder": [
    { eyebrow: "Step 1 · Stint plan", title: "Tyre Gantt of the race", chart: (f) => tyreGantt(f),
      text: (f, i) => insightText(i, ["Strategy"]) },
    { eyebrow: "Step 2 · Compound mix", title: "What the field actually ran", chart: (f) => compoundDonut(f),
      text: (f, i) => ({ headline: "Compound share of all logged laps", body: ["Each slice is laps run on that compound — the race's default answer to the deg question.", `Track temperature context: ${f.trackTemp || f.weather}.`] }) },
    { eyebrow: "Step 3 · Pace by tyre", title: "Lap-time rhythm on each compound", chart: (f) => paceTraceChart(f, "line"),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 4 · Pit wall", title: "Stationary times, crew by crew", chart: (f) => stopsChart(f),
      text: (f, i) => insightText(i, ["Pitwall"]) },
    { eyebrow: "Step 5 · Race rhythm", title: "Field mean lap — the SC fingerprint", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "Safety cars read like cliffs in the rhythm", body: [`Every spike is a neutralisation: ${f.safetyCarLaps.length ? `laps ${f.safetyCarLaps.join(", ")}` : "none — a green race"}.`, `Median lap ${f.medianLapSec}s across ${f.totalLaps} laps.`] }) },
    { eyebrow: "Step 6 · Strategy read", title: "Strategy insight board", chart: (_f, i) => insightKpis(i, "Strategy"),
      text: (f, i) => insightText(i, ["Strategy"]) },
  ],
  "race-pace-lab": [
    { eyebrow: "Step 1 · Pace trace", title: "Lap-by-lap rhythm of the leaders", chart: (f) => paceTraceChart(f, "wave"),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 2 · The gap", title: "Average pace delta to the fastest", chart: (f) => paceDeltaH(f),
      text: () => ({ headline: "Sustained rhythm, not purple laps", body: ["Deltas are computed from average logged lap times — flattery by single fast laps is engineered out."] }) },
    { eyebrow: "Step 3 · Consistency", title: "Spread of lap times, σ by driver", chart: (f) => consistencyChart(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 4 · Position curves", title: "How the leaders moved through the field", chart: (f) => posCurveChart(f),
      text: (f) => ({ headline: "Down is forward", body: ["Each line is one driver's live position per logged lap — crossing lines are live battles.", `Lead changed hands ${f.leadChanges} time${f.leadChanges === 1 ? "" : "s"}.`] }) },
    { eyebrow: "Step 5 · Rhythm", title: "Field mean lap pressure", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "The race's breathing pattern", body: [`Median lap ${f.medianLapSec}s — plateaus are tyre windows, cliffs are neutralisations.`] }) },
    { eyebrow: "Step 6 · Verdict board", title: "Race pace insight board", chart: (_f, i) => insightKpis(i, "Pace"),
      text: (f, i) => insightText(i, ["Pace"]) },
  ],
  "overtake-radar": [
    { eyebrow: "Step 1 · Swings", title: "Places gained and lost", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 2 · Saturday vs Sunday", title: "Grid position vs finishing position", chart: (f) => gridScatter(f),
      text: (f, i) => insightText(i, ["Start"]) },
    { eyebrow: "Step 3 · Live curves", title: "The movers' position traces", chart: (f) => posCurveChart(f),
      text: (f) => ({ headline: "Battles read as braid", body: ["Crossing curves are live duels decided on track — steep drops are passes banked early."] }) },
    { eyebrow: "Step 4 · Rhythm", title: "Pass timing windows", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "When the race broke open", body: [`SC windows at ${f.safetyCarLaps.length ? `laps ${f.safetyCarLaps.join(", ")}` : "none"} — restarts are the modern overtaking season.`] }) },
    { eyebrow: "Step 5 · Drama", title: "Race hostility dial", chart: (_f, i) => dramaGauge(i),
      text: (f, i) => ({ headline: `Drama index ${i.dramaIndex}/100`, body: i.story.slice(3, 5) }) },
    { eyebrow: "Step 6 · Overtake board", title: "Overtaking insight board", chart: (_f, i) => insightKpis(i, "Overtaking"),
      text: (f, i) => insightText(i, ["Overtaking", "Start"]) },
  ],
  "team-form-cycle": [
    { eyebrow: "Step 1 · Round haul", title: "Team points from this round", chart: (f) => teamPointsChart(f, "bar"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 2 · Form vs season", title: "Round performance vs 2026 season standing", chart: (f) => paceDeltaH(f),
      text: (f) => ({ headline: "Form is a delta, not a total", body: ["Round haul vs the official season table — over-performance flags form peaks; under-performance flags wobbles."] }) },
    { eyebrow: "Step 3 · Survival", title: "Classification profile", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 4 · Rhythm", title: "Race rhythm pressure", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "Rhythm as form context", body: ["Neutralisations compress form cycles — teams with SC-ready plans bank cheap points."] }) },
    { eyebrow: "Step 5 · Drama", title: "Round drama dial", chart: (_f, i) => dramaGauge(i),
      text: (_f, i) => ({ headline: `Drama ${i.dramaIndex}/100`, body: ["Fuses lead changes, SC windows, retirements and swings."] }) },
    { eyebrow: "Step 6 · Form board", title: "Form insight board", chart: (_f, i) => insightKpis(i, "Championship"),
      text: (f, i) => insightText(i, ["Championship"]) },
  ],
  "dev-war-room": [
    { eyebrow: "Step 1 · Correlation", title: "Saturday→Sunday conversion map", chart: (f) => gridScatter(f),
      text: (f, i) => insightText(i, ["Start"]) },
    { eyebrow: "Step 2 · Package pace", title: "Delivered pace vs the field", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 3 · Outcome ledger", title: "Classified vs compromised", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 4 · Team haul", title: "Points conversion of the package", chart: (f) => teamPointsChart(f, "bar"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 5 · Confidence", title: "Feed confidence dial", chart: (_f, i) => confGauge(i),
      text: (_f, i) => ({ headline: `Data confidence ${i.confidence}%`, body: ["How complete the raw feed was — lap logs and sessions lift every downstream claim."] }) },
    { eyebrow: "Step 6 · War board", title: "Development insight board", chart: (_f, i) => insightKpis(i, "Pitwall"),
      text: (f, i) => insightText(i, ["Pitwall", "Reliability"]) },
  ],
  "points-efficiency": [
    { eyebrow: "Step 1 · Haul", title: "Where the round's points went", chart: (f) => teamPointsChart(f, "donut"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 2 · Per-car capture", title: "Points per classified entry", chart: (f) => teamPointsChart(f, "bar"),
      text: (f) => ({ headline: "Two cars, one bucket", body: ["Efficiency asks how much of the possible each entry captured — DNF halves hurt twice."] }) },
    { eyebrow: "Step 3 · Survival", title: "Classification rate", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 4 · Movers", title: "Positions converted into points", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 5 · Drama", title: "Round volatility", chart: (_f, i) => dramaGauge(i),
      text: (_f, i) => ({ headline: `Volatility ${i.dramaIndex}/100`, body: ["Volatility is where cheap points hide — and where they leak."] }) },
    { eyebrow: "Step 6 · Efficiency board", title: "Efficiency insight board", chart: (_f, i) => insightKpis(i, "Championship"),
      text: (f, i) => insightText(i, ["Championship"]) },
  ],
  "driver-dna": [
    { eyebrow: "Step 1 · The print", title: "Podium DNA radar", chart: (f) => dnaRadar(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 2 · Pace rank", title: "Sustained pace delta", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 3 · Nerve", title: "Consistency profile", chart: (f) => consistencyChart(f),
      text: (f) => ({ headline: "σ is nerve made visible", body: ["Tight spread = management; wide spread = a driver attacking the envelope every lap."] }) },
    { eyebrow: "Step 4 · Racecraft", title: "Grid→finish craft", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 5 · Result", title: "Position curve of the podium", chart: (f) => posCurveChart(f),
      text: (f) => ({ headline: "How the result was built", body: ["Curves show the path each podium finisher walked — inherited vs earned positions."] }) },
    { eyebrow: "Step 6 · DNA board", title: "Driver insight board", chart: (_f, i) => insightKpis(i, "Pace"),
      text: (f, i) => insightText(i, ["Pace", "Start"]) },
  ],
  "quali-mastery": [
    { eyebrow: "Step 1 · Conversion", title: "Grid vs finish — Saturday cashed", chart: (f) => gridScatter(f),
      text: (f, i) => insightText(i, ["Start"]) },
    { eyebrow: "Step 2 · Overperformers", title: "Sunday overachievers", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 3 · Underperformers", title: "Saturday merchants", chart: (f) => gridScatter(f),
      text: (f) => ({ headline: "Who defended vs who converted", body: ["Points below the diagonal are drivers whose Sunday outran their Saturday."] }) },
    { eyebrow: "Step 4 · Pace floor", title: "One-lap vs race rhythm", chart: (f) => paceTraceChart(f, "line"),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 5 · Launch", title: "Lap-1 aggression proxy", chart: (f) => posCurveChart(f),
      text: (f) => ({ headline: "The first-cycle swing", body: ["Early-curve dives are lap-1 aggression — the quali specialist's favourite tool."] }) },
    { eyebrow: "Step 6 · Mastery board", title: "Qualifying insight board", chart: (_f, i) => insightKpis(i, "Start"),
      text: (f, i) => insightText(i, ["Start"]) },
  ],
  "teammate-duel": [
    { eyebrow: "Step 1 · Garage order", title: "Same car, two careers — finishing order", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 2 · Pace split", title: "Intra-garage pace delta", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 3 · Craft radar", title: "Podium traits compared", chart: (f) => dnaRadar(f),
      text: (f) => ({ headline: "Where the garage splits", body: ["Pace, consistency, racecraft, result and efficiency — the five crafts of a grand prix weekend."] }) },
    { eyebrow: "Step 4 · Strategy split", title: "Pit wall treatment per garage", chart: (f) => stopsChart(f),
      text: (f, i) => insightText(i, ["Pitwall"]) },
    { eyebrow: "Step 5 · Rhythm", title: "Race rhythm context", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "Both cars, one rhythm", body: ["Neutralisations and tyre windows hit both garages — the response is the duel within."] }) },
    { eyebrow: "Step 6 · Alpha board", title: "Garage alpha insight board", chart: (_f, i) => insightKpis(i, "Pace"),
      text: (f, i) => insightText(i, ["Pace", "Pitwall"]) },
  ],
  "aero-balance-lab": [
    { eyebrow: "Step 1 · Stint windows", title: "Aero-limited stint map", chart: (f) => tyreGantt(f),
      text: (f, i) => insightText(i, ["Strategy"]) },
    { eyebrow: "Step 2 · Pace profile", title: "Early vs late stint pace", chart: (f) => paceTraceChart(f, "wave"),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 3 · Deg profile", title: "Consistency under load", chart: (f) => consistencyChart(f),
      text: (f) => ({ headline: "Degradation is aero's tax", body: ["Rising spread through stints marks aero-limited cars chewing their rear tyres."] }) },
    { eyebrow: "Step 4 · Conditions", title: "Weather & temp window", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Conditions"]) },
    { eyebrow: "Step 5 · Rhythm", title: "Field pace envelope", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "The pace envelope of the field", body: [`Median lap ${f.medianLapSec}s — the envelope the package had to live inside.`] }) },
    { eyebrow: "Step 6 · Aero board", title: "Aero insight board", chart: (_f, i) => insightKpis(i, "Pace"),
      text: (f, i) => insightText(i, ["Pace", "Conditions"]) },
  ],
  "power-unit-gauge": [
    { eyebrow: "Step 1 · Ledger", title: "PU survival ledger", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 2 · Classification", title: "Finishers vs failures", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 3 · Pace proxy", title: "Straight-line pace proxy", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 4 · Strategy freedom", title: "Stops the PU allowed", chart: (f) => stopsChart(f),
      text: (f, i) => insightText(i, ["Pitwall"]) },
    { eyebrow: "Step 5 · Conditions", title: "Thermal window", chart: (f) => compoundDonut(f),
      text: (f, i) => insightText(i, ["Conditions"]) },
    { eyebrow: "Step 6 · PU board", title: "Power unit insight board", chart: (_f, i) => insightKpis(i, "Reliability"),
      text: (f, i) => insightText(i, ["Reliability"]) },
  ],
  "setup-matrix": [
    { eyebrow: "Step 1 · Window", title: "Pace retention through stints", chart: (f) => paceTraceChart(f, "wave"),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 2 · Stints", title: "Setup-friendly stint map", chart: (f) => tyreGantt(f),
      text: (f, i) => insightText(i, ["Strategy"]) },
    { eyebrow: "Step 3 · Spread", title: "Setup forgiveness — σ profile", chart: (f) => consistencyChart(f),
      text: (f) => ({ headline: "Forgiveness is spread", body: ["A wide σ marks a car on a knife-edge; a tight one glides over setup misses."] }) },
    { eyebrow: "Step 4 · Conversion", title: "Saturday→Sunday conversion", chart: (f) => gridScatter(f),
      text: (f, i) => insightText(i, ["Start"]) },
    { eyebrow: "Step 5 · Conditions", title: "Track condition response", chart: (f) => lapMeanWave(f),
      text: (f, i) => insightText(i, ["Conditions"]) },
    { eyebrow: "Step 6 · Setup board", title: "Setup insight board", chart: (_f, i) => insightKpis(i, "Conditions"),
      text: (f, i) => insightText(i, ["Conditions", "Pace"]) },
  ],
  "title-race-tracker": [
    { eyebrow: "Step 1 · Round impact", title: "Championship points harvested", chart: (f) => teamPointsChart(f, "bar"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 2 · Table", title: "Round points distribution", chart: (f) => teamPointsChart(f, "donut"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 3 · Survivors", title: "Who was left standing", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 4 · Swings", title: "Title-race position swings", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 5 · Drama", title: "Title drama dial", chart: (_f, i) => dramaGauge(i),
      text: (_f, i) => ({ headline: `Drama ${i.dramaIndex}/100`, body: i.story.slice(0, 2) }) },
    { eyebrow: "Step 6 · Title board", title: "Championship insight board", chart: (_f, i) => insightKpis(i, "Championship"),
      text: (f, i) => insightText(i, ["Championship"]) },
  ],
  "momentum-forecast": [
    { eyebrow: "Step 1 · Rhythm", title: "Momentum of the race rhythm", chart: (f) => lapMeanWave(f),
      text: (f) => ({ headline: "Rhythm is momentum made visible", body: ["Falling means = building; spikes = neutralisations or incidents."] }) },
    { eyebrow: "Step 2 · Overperformers", title: "Teams punching above season form", chart: (f) => teamPointsChart(f, "bar"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 3 · Pace delta", title: "Pace vs the field", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 4 · Swings", title: "Momentum movers", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 5 · Volatility", title: "Momentum volatility dial", chart: (_f, i) => dramaGauge(i),
      text: (_f, i) => ({ headline: `Volatility ${i.dramaIndex}/100`, body: ["High volatility resets momentum — forecasts widen accordingly."] }) },
    { eyebrow: "Step 6 · Momentum board", title: "Momentum insight board", chart: (_f, i) => insightKpis(i, "Championship"),
      text: (f, i) => insightText(i, ["Championship", "Pace"]) },
  ],
  "points-pyramid": [
    { eyebrow: "Step 1 · Pyramid", title: "The round's points pyramid", chart: (f) => teamPointsChart(f, "donut"),
      text: (f, i) => insightText(i, ["Championship"]) },
    { eyebrow: "Step 2 · Scorers", title: "Every point scored, ranked", chart: (f) => paceDeltaH(f),
      text: (f, i) => insightText(i, ["Pace"]) },
    { eyebrow: "Step 3 · Base", title: "What the base of the pyramid held", chart: (f) => statusDonut(f),
      text: (f, i) => insightText(i, ["Reliability"]) },
    { eyebrow: "Step 4 · Climbers", title: "Points earned by climbing", chart: (f) => swingsChart(f),
      text: (f, i) => insightText(i, ["Overtaking"]) },
    { eyebrow: "Step 5 · Stability", title: "Pyramid stability dial", chart: (_f, i) => dramaGauge(i),
      text: (_f, i) => ({ headline: `Stability ${100 - i.dramaIndex}/100`, body: ["Stable pyramids bank predictable points; unstable ones reshape the table."] }) },
    { eyebrow: "Step 6 · Pyramid board", title: "Points insight board", chart: (_f, i) => insightKpis(i, "Championship"),
      text: (f, i) => insightText(i, ["Championship"]) },
  ],
};

// ------------------------------------------------------------
// DISPATCH — feed + intel → product outputs
// ------------------------------------------------------------
function verdictFor(feed: CleanFeed, intel: RaceIntelligence): VerdictDef {
  const winner = feed.drivers.find(d => d.finish === 1);
  const rating = Math.round(Math.min(100, intel.confidence * 0.5 + intel.dramaIndex * 0.5));
  return {
    headline: `${intel.winner} wins the ${feed.raceName} — ${intel.margin} over ${intel.runnerUp}, ${feed.totalLaps} laps, ${feed.drivers.filter(d => !d.classified).length} retirements.`,
    rating,
    ratingLabel: intel.confidence >= 70 ? "High-confidence read" : intel.confidence >= 40 ? "Solid read, gaps filled" : "Partial feed, cautious read",
    verdictBadge: rating >= 78 ? "ELITE" : rating >= 58 ? "STRONG" : rating >= 42 ? "BALANCED" : rating >= 28 ? "COSTLY" : "SEVERE",
    body: intel.story.slice(0, 3),
    stats: [
      { label: "Winner", value: winner?.code ?? "—" },
      { label: "Margin", value: intel.margin },
      { label: "Lead changes", value: `${feed.leadChanges}` },
      { label: "Confidence", value: `${intel.confidence}%` },
    ],
  };
}

export function dispatch(feed: CleanFeed, intel: RaceIntelligence): ProductOutput[] {
  const out: ProductOutput[] = [];
  for (const p of PRODUCTS) {
    const views = VIEWS[p.slug];
    if (!views) continue; // future tools register here and light up automatically
    const steps: StepDef[] = views.map((v, idx) => {
      const t = v.text(feed, intel);
      return {
        eyebrow: v.eyebrow,
        title: idx === 0 ? `${v.title}` : v.title,
        headline: t.headline,
        body: t.body.length ? t.body : [intel.story[idx % intel.story.length]],
        readout: idx === 5 ? `${intel.confidence}% confidence` : undefined,
        chart: v.chart(feed, intel),
      };
    });
    out.push({
      id: p.slug, name: p.config.name, page: p.hubSlug,
      blurb: `Reasoned from the raw feed: ${intel.raceName}. ${PRICE_PER_PRODUCT > 0 ? "Unlock the full product for its verdict + PDF." : ""}`,
      accent: p.accent, premium: true,
      steps, verdict: verdictFor(feed, intel),
    });
  }
  return out;
}

export const BRIDGE_COUNT = Object.keys(VIEWS).length;
export type { Domain };
