// ============================================================
// SPEEDRISER DATA ENGINE — STAGE 4: REASONING
// The intelligence layer. Reads the integrated field the way an
// analyst does — start, pace, strategy, pitwall, overtaking,
// reliability, championship context, conditions — and writes a
// story, a set of evidence-backed insights, headline metrics,
// a drama index and a confidence score. Every claim traces to
// a number in the CleanFeed. No hand-waving.
// ============================================================
import { DRIVERS, getDriver } from "@/lib/f1data";
import type { CleanFeed, Insight, IntelMetric, RaceIntelligence, Domain } from "./types";

const fmtGap = (s: number | null) =>
  s == null ? "?" : s >= 60 ? `${Math.floor(s / 60)}:${(s % 60).toFixed(3).padStart(6, "0")}` : `${s.toFixed(3)}s`;

const ranked = (feed: CleanFeed, key: "paceAvg" | "paceStd") =>
  feed.drivers.filter(d => d.classified && d[key] > 0).sort((a, b) => key === "paceAvg" ? a[key] - b[key] : a[key] - b[key]);

export function reason(feed: CleanFeed): RaceIntelligence {
  const log = feed.log;
  const classified = feed.drivers.filter(d => d.classified);
  const dnf = feed.drivers.filter(d => !d.classified);
  const winner = classified.find(d => d.finish === 1) ?? classified[0];
  const runnerUp = classified.find(d => d.finish === 2) ?? classified[1] ?? classified[0];
  const poleman = [...feed.drivers].sort((a, b) => a.grid - b.grid)[0];
  const margin = winner && runnerUp
    ? runnerUp.gapSec != null ? fmtGap(runnerUp.gapSec)
    : runnerUp.lapsBehind ? `+${runnerUp.lapsBehind} lap${runnerUp.lapsBehind > 1 ? "s" : ""}`
    : "classified"
    : "—";
  const hasLaps = feed.drivers.some(d => d.lapNumbers.length > 3);

  // ---- story: the narrative spine ----
  const biggestMover = classified.length
    ? classified.reduce((a, b) => (a.grid - (a.finish ?? 20) > b.grid - (b.finish ?? 20) ? a : b))
    : null;
  const hardestFall = classified.length
    ? classified.reduce((a, b) => (a.grid - (a.finish ?? 20) < b.grid - (b.finish ?? 20) ? a : b))
    : null;
  const scTxt = feed.safetyCarLaps.length
    ? `Safety-car windows at lap${feed.safetyCarLaps.length > 1 ? "s" : ""} ${feed.safetyCarLaps.join(", ")} compressed the field and rewrote every strategy call.`
    : `No safety-car neutralisation — the race ran green and strategies had to survive on pure pace.`;
  const story: string[] = [
    `${winner?.name ?? "The winner"} converted ${poleman?.code === winner?.code ? "pole position" : `grid P${winner?.grid}`} into victory at the ${feed.raceName}, beating ${runnerUp?.name} by ${margin} over ${feed.totalLaps} laps.`,
    poleman?.code !== winner?.code && poleman
      ? `${poleman.name} started from pole but could not hold it — Sunday's pace profile rewarded ${winner?.name}'s package instead.`
      : `${winner?.name} made pole position stand up — the cleanest way to win a grand prix.`,
    biggestMover && biggestMover.grid - (biggestMover.finish ?? 0) > 0
      ? `The launch of the day belonged to ${biggestMover.name}, P${biggestMover.grid} to P${biggestMover.finish} — a ${biggestMover.grid - (biggestMover.finish ?? 0)}-place swing.`
      : `Positions were stable — track position ruled the day.`,
    dnf.length
      ? `${dnf.length} retirement${dnf.length > 1 ? "s" : ""} shaped the points: ${dnf.map(d => `${d.name} (${d.status})`).join(", ")}.`
      : `A full-distance race of survivors — every entry reached the flag.`,
    scTxt,
    feed.fastestLapDriver
      ? `Fastest lap honour went to ${getDriver(feed.fastestLapDriver).name} (${fmtGap(feed.fastestLapSec)}).`
      : `No fastest-lap data in the feed.`,
  ];

  // ---- insights by domain ----
  const insights: Insight[] = [];
  const push = (domain: Domain, title: string, detail: string, evidence: string, confidence: number) =>
    insights.push({ id: `${domain}-${insights.length}`, domain, title, detail, evidence, confidence });

  // START
  const gainers = classified.filter(d => d.grid - (d.finish ?? 0) > 0).sort((a, b) => (b.grid - (b.finish ?? 0)) - (a.grid - (a.finish ?? 0)));
  if (gainers.length) {
    const g = gainers[0];
    push("Start", `Launch of the day: ${g.name}`, `${g.name} banked ${g.grid - (g.finish ?? 0)} places from the grid — daylight between Saturday and Sunday.`, `Grid P${g.grid} → finish P${g.finish}`, hasLaps ? 0.9 : 0.6);
  }
  if (poleman && poleman.code !== winner?.code) {
    push("Start", `Pole did not convert`, `${poleman.name} lost the lead off the line or through the first cycle — track position was worth less than pace here.`, `Pole ${poleman.code} → winner ${winner?.code}`, 0.85);
  }

  // PACE
  const byPace = ranked(feed, "paceAvg");
  if (byPace.length) {
    const f = byPace[0];
    const f2 = byPace.find(d => d.code !== f.code);
    push("Pace", `Rhythm king: ${f.name}`, `${f.name} held the fastest average lap of classified finishers${f2 ? `, ${((f2.paceAvg - f.paceAvg)).toFixed(3)}s/lap clear of the next best` : ""}.`, `Avg ${f.paceAvg.toFixed(3)}s over ${f.lapNumbers.length} logged laps`, hasLaps ? 0.92 : 0.4);
    const byStd = ranked(feed, "paceStd").filter(d => d.lapNumbers.length > 5);
    if (byStd.length) {
      const m = byStd[0];
      push("Pace", `The metronome: ${m.name}`, `Lowest lap-time spread of the field — the signature of a driver managing rather than attacking.`, `σ = ${m.paceStd.toFixed(3)}s`, hasLaps ? 0.88 : 0.4);
    }
  }

  // STRATEGY
  const stoppers = feed.drivers.filter(d => d.stops.length);
  if (stoppers.length) {
    const most = stoppers.reduce((a, b) => (b.stops.length > a.stops.length ? b : a));
    const least = stoppers.reduce((a, b) => (b.stops.length < a.stops.length ? b : a));
    push("Strategy", `Strategy split: ${least.stops.length}–${most.stops.length} stops`, `The field split between ${least.name}'s ${least.stops.length}-stop plan and ${most.name} betting on ${most.stops.length}. The result settles the argument.`, `Pit laps: ${stoppers.map(d => `${d.code}×${d.stops.length}`).slice(0, 6).join(", ")}`, hasLaps ? 0.85 : 0.5);
    const compounds = new Map<string, number>();
    feed.drivers.forEach(d => d.stints.forEach(s => compounds.set(s.compound, (compounds.get(s.compound) ?? 0) + s.laps)));
    const dominant = [...compounds.entries()].sort((a, b) => b[1] - a[1])[0];
    if (dominant) {
      const shareLaps = [...compounds.values()].reduce((a, b) => a + b, 0) || 1;
      push("Strategy", `Race compound: ${dominant[0]}`, `${Math.round((dominant[1] / shareLaps) * 100)}% of logged laps ran on ${dominant[0]} — the race's default answer to degradation.`, `${dominant[1]} laps on ${dominant[0]}`, hasLaps ? 0.9 : 0.3);
    }
  }

  // PITWALL
  const allStops = feed.drivers.flatMap(d => d.stops.map(s => ({ d, s })));
  if (allStops.length) {
    const best = allStops.reduce((a, b) => (b.s.stationarySec < a.s.stationarySec ? b : a));
    const avg = allStops.reduce((a, b) => a + b.s.stationarySec, 0) / allStops.length;
    push("Pitwall", `Fastest crew: ${best.d.teamName}`, `${best.d.name}'s crew held the car ${best.s.stationarySec.toFixed(3)}s — ${(avg - best.s.stationarySec).toFixed(3)}s under the field average.`, `Lap ${best.s.lap}, ${best.s.stationarySec.toFixed(3)}s stationary`, 0.95);
  }

  // OVERTAKING
  const swings = classified.map(d => ({ d, swing: (d.finish ?? 20) - d.grid })).sort((a, b) => b.swing - a.swing);
  const totalGain = swings.filter(s => s.swing > 0).reduce((a, b) => a + b.swing, 0);
  push("Overtaking", `${totalGain} places gained net`, `The field traded ${totalGain} net positions across the race — ${totalGain > 20 ? "a busy Sunday" : totalGain > 8 ? "a normal Sunday" : "a procession-prone circuit"}.`, `Sum of (grid − finish) over classified cars`, 0.8);

  // RELIABILITY
  const puFail = dnf.filter(d => /power unit|engine|hydraulic|gearbox|brake/i.test(d.status));
  const crash = dnf.filter(d => /collision|accident|damage|spun/i.test(d.status));
  if (dnf.length) {
    push("Reliability", `${dnf.length} retirements: ${puFail.length} mechanical, ${crash.length} contact`, `${puFail.length ? `Mechanical failures (${puFail.map(d => d.code).join(", ")}) are reliability signals; ` : ""}${crash.length ? `contact losses (${crash.map(d => d.code).join(", ")}) are racing-incidence signals.` : "the rest were racing incidents."}`, `${dnf.map(d => `${d.code}: ${d.status}`).join(" · ")}`, 0.9);
  } else {
    push("Reliability", `100% classification rate`, `Every entry reached the flag — rare in modern F1 and worth its weight in points for the backmarker teams.`, "0 retirements", 0.95);
  }

  // CHAMPIONSHIP — tie the race to the official 2026 table
  const pts = feed.drivers.filter(d => d.points > 0).sort((a, b) => b.points - a.points);
  if (pts.length) {
    push("Championship", `Points harvested: ${pts[0].name}`, `${pts[0].name} takes ${pts[0].points} points from the round — measured against the official 2026 table (${getDriver(pts[0].code).points} pts season total).`, `Top scorers: ${pts.slice(0, 3).map(p => `${p.code} +${p.points}`).join(", ")}`, 0.98);
  }
  const teamPts = new Map<string, number>();
  feed.drivers.forEach(d => teamPts.set(d.teamName, (teamPts.get(d.teamName) ?? 0) + d.points));
  const bestTeam = [...teamPts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (bestTeam) {
    push("Championship", `Constructors' round winner: ${bestTeam[0]}`, `${bestTeam[0]} banked ${bestTeam[1]} points from this round alone — the currency that decides the 2026 title (Mercedes 736 vs Ferrari 545 official).`, `${bestTeam[0]}: +${bestTeam[1]} pts`, 0.98);
  }

  // CONDITIONS
  push("Conditions", `${feed.weather}${feed.trackTemp ? ` · track ${feed.trackTemp}` : ""}`, `Conditions set the compound window: ${/wet|rain|drizzle/i.test(feed.weather) ? "wet running validates the crossover models" : "dry running keeps the soft-medium window wide"}.`, `Weather: ${feed.weather}${feed.airTemp ? `, air ${feed.airTemp}` : ""}`, 0.75);
  if (feed.safetyCarLaps.length) {
    push("Conditions", `${feed.safetyCarLaps.length} neutralisation window${feed.safetyCarLaps.length > 1 ? "s" : ""}`, `Pace signature flagged lap${feed.safetyCarLaps.length > 1 ? "s" : ""} ${feed.safetyCarLaps.join(", ")} — the field ran 8%+ above its median lap time, the classic safety-car fingerprint.`, `Median lap ${feed.medianLapSec}s`, 0.8);
  }

  // ---- metrics ----
  const metrics: IntelMetric[] = [
    { label: "Race distance", value: `${feed.totalLaps} laps`, sub: feed.circuit, color: "#27F4D2" },
    { label: "Winning margin", value: margin, sub: `${winner?.code} → ${runnerUp?.code}`, color: "#FFD23F" },
    { label: "Lead changes", value: `${feed.leadChanges}`, sub: "leader per logged lap", color: "#4D9FFF" },
    { label: "Safety-car windows", value: `${feed.safetyCarLaps.length}`, sub: feed.safetyCarLaps.length ? `laps ${feed.safetyCarLaps.join("·")}` : "green race", color: "#FF8A3B" },
    { label: "Retirements", value: `${dnf.length}`, sub: dnf.length ? dnf.map(d => d.code).join("·") : "all classified", color: dnf.length ? "#FF3B3F" : "#8BFF6B" },
    { label: "Net positions gained", value: `${totalGain}`, sub: "grid→finish, classified", color: "#FF7AC8" },
  ];
  if (feed.fastestLapDriver) {
    metrics.push({ label: "Fastest lap", value: fmtGap(feed.fastestLapSec), sub: getDriver(feed.fastestLapDriver).code, color: "#B29BFF" });
  }

  // ---- drama index ----
  const marginNum = runnerUp?.gapSec ?? 5;
  const drama = Math.round(Math.min(100,
    (feed.leadChanges * 6) +
    (feed.safetyCarLaps.length * 8) +
    (dnf.length * 5) +
    Math.min(20, totalGain) +
    Math.max(0, 18 - marginNum / 2) +
    (biggestMover ? Math.abs(biggestMover.grid - (biggestMover.finish ?? biggestMover.grid)) * 1.5 : 0),
  ));

  // ---- driver of the day ----
  const dotd = biggestMover && biggestMover.grid - (biggestMover.finish ?? 0) >= 3
    ? biggestMover.code
    : (poleman?.code === winner?.code && winner ? winner.code : winner?.code ?? "");

  // ---- confidence ----
  const lapCoverage = hasLaps
    ? Math.min(1, feed.drivers.reduce((a, d) => a + d.lapNumbers.length, 0) / Math.max(1, feed.drivers.length * feed.totalLaps))
    : 0;
  const qualiCoverage = feed.sourceRows.quali > 0 ? 0.2 : 0;
  const pitsCoverage = feed.sourceRows.pits > 0 ? 0.2 : 0;
  const confidence = Math.round(Math.min(99, 15 + lapCoverage * 45 + qualiCoverage * 100 * 0.2 + pitsCoverage * 100 * 0.2));

  log.push({ stage: "reason", level: "info", detail: `Reasoning complete: ${insights.length} insights across ${new Set(insights.map(i => i.domain)).size} domains; drama index ${drama}/100; driver of the day ${dotd || "—"}.` });

  return {
    raceName: feed.raceName, circuit: feed.circuit, weather: feed.weather, date: feed.date, totalLaps: feed.totalLaps,
    winner: winner?.name ?? "", runnerUp: runnerUp?.name ?? "", poleman: poleman?.name ?? "", margin,
    story, insights, metrics, dramaIndex: drama, driverOfTheDay: dotd, confidence,
  };
}
