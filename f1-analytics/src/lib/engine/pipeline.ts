// ============================================================
// SPEEDRISER DATA ENGINE — ORCHESTRATION
// Raw feed → cleanse → integrate → reason → dispatch.
// One call, every stage logged for the console UI.
// ============================================================
import { cleanse } from "./cleanse";
import { integrate } from "./integrate";
import { reason } from "./reasoning";
import { dispatch } from "./bridges";
import type { PipelineResult, PipelineStage, RawFeed } from "./types";

export function runPipeline(raw: RawFeed): PipelineResult {
  const stages: PipelineStage[] = [];

  // ---- 1 · CLEANSE ----
  const { pre, log } = cleanse(raw);
  const repairs = log.filter(l => l.level === "fix").length;
  const drops = log.filter(l => l.level === "drop").length;
  stages.push({
    name: "Cleanse", icon: "FileCheck", ok: true,
    headline: `${pre.drivers.length} drivers normalised · ${repairs} auto-repair${repairs === 1 ? "" : "s"} · ${drops} row${drops === 1 ? "" : "s"} dropped`,
    log: log.filter(l => l.stage === "ingest" || l.stage === "cleanse"),
  });

  // ---- 2 · INTEGRATE ----
  const feed = integrate(pre, log);
  const loggedLaps = feed.drivers.reduce((a, d) => a + d.lapNumbers.length, 0);
  stages.push({
    name: "Integrate", icon: "Network", ok: true,
    headline: `${loggedLaps} laps integrated · ${feed.leadChanges} lead change${feed.leadChanges === 1 ? "" : "s"} · ${feed.safetyCarLaps.length} SC window${feed.safetyCarLaps.length === 1 ? "" : "s"} · median ${feed.medianLapSec}s`,
    log: log.filter(l => l.stage === "integrate"),
  });

  // ---- 3 · REASON ----
  const intel = reason(feed);
  stages.push({
    name: "Reason", icon: "BrainCircuit", ok: true,
    headline: `${intel.insights.length} insights across ${new Set(intel.insights.map(i => i.domain)).size} domains · drama ${intel.dramaIndex}/100 · confidence ${intel.confidence}%`,
    log: log.filter(l => l.stage === "reason"),
  });

  // ---- 4 · DISPATCH ----
  const products = dispatch(feed, intel);
  stages.push({
    name: "Dispatch", icon: "Share2", ok: true,
    headline: `${products.length} analytics products populated with reasoned steps, charts & verdicts`,
    log: [{ stage: "reason", level: "info", detail: `Bridged outputs generated for: ${products.map(p => p.id).join(", ")}.` }],
  });

  return { stages, feed, intel, products };
}
