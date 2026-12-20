// ============================================================
// SPEEDRISER DATA ENGINE — STAGE 3: INTEGRATE
// Turns the cleansed per-driver rows into a coherent field:
// stints, position curves, pace statistics, leader history,
// safety-car detection and race-level context. Everything the
// reasoning layer needs, pre-computed once, O(n·laps).
// ============================================================
import { COMPOUND_COLORS } from "@/lib/f1data";
import type { CleanDriver, CleanFeed, CleanStint, LogEntry } from "./types";
import type { PreFeed } from "./cleanse";

const median = (arr: number[]): number => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function integrate(pre: PreFeed, log: LogEntry[]): CleanFeed {
  const L = pre.totalLaps;

  // ---------- pass 1: impute lap times, build curves & stints ----------
  const prepped = pre.drivers.map(d => {
    // impute missing lap times with the driver's own median
    const valid = d.lapTimes.filter(t => Number.isFinite(t));
    const fill = valid.length ? median(valid) : 0;
    const lapTimes = d.lapTimes.map(t => (Number.isFinite(t) ? t : fill));

    // position curve: forward-fill missing positions
    const curve: number[] = [];
    let last = d.grid || d.finish || 20;
    for (let i = 0; i < d.lapPos.length; i++) {
      const p = d.lapPos[i];
      if (Number.isFinite(p)) last = p;
      curve.push(last);
    }

    // stints from lap compounds (runs of same compound)
    const stints: CleanStint[] = [];
    let cur: CleanStint | null = null;
    d.lapNumbers.forEach((lapNo, i) => {
      const comp = d.lapCompounds[i] ?? "Medium";
      if (!cur || cur.compound !== comp) {
        if (cur) stints.push(cur);
        cur = { compound: comp, fromLap: lapNo, toLap: lapNo, laps: 1 };
      } else {
        cur.toLap = lapNo;
        cur.laps++;
      }
    });
    if (cur) stints.push(cur);
    if (stints.length === 0 && d.classified) {
      stints.push({ compound: "Unknown", fromLap: 1, toLap: L, laps: L });
    }

    return { raw: d, lapTimes, positionCurve: curve, stints };
  });

  // ---------- pass 2: field lap means → safety-car detection ----------
  const maxLapLogged = Math.max(0, ...prepped.map(p => p.raw.lapNumbers.length));
  const lapMean: number[] = [];
  for (let i = 0; i < maxLapLogged; i++) {
    let sum = 0, n = 0;
    prepped.forEach(p => {
      const t = p.lapTimes[i];
      if (Number.isFinite(t) && t > 0) { sum += t; n++; }
    });
    lapMean.push(n ? sum / n : 0);
  }
  const allValidLaps = prepped.flatMap(p => p.lapTimes.filter(t => t > 0));
  const medLap = allValidLaps.length ? median(allValidLaps) : 0;
  const scLapSet = new Set<number>();
  lapMean.forEach((t, i) => { if (medLap && t > medLap * 1.08) scLapSet.add(i); });

  // ---------- pass 3: drivers with SC-free pace statistics ----------
  const drivers: CleanDriver[] = prepped.map(({ raw: d, lapTimes, positionCurve, stints }) => {
    const raceLaps = lapTimes.map((t, i) => ({ t, sc: scLapSet.has(i) })).filter(x => x.t > 0 && !x.sc).map(x => x.t);
    const m = raceLaps.length ? raceLaps.reduce((a, b) => a + b, 0) / raceLaps.length : 0;
    const sd = raceLaps.length > 1
      ? Math.sqrt(raceLaps.reduce((a, b) => a + (b - m) ** 2, 0) / raceLaps.length)
      : 0;
    return {
      code: d.code, name: d.name, teamCode: d.teamCode, teamName: d.teamName, color: d.color,
      grid: d.grid, finish: d.finish, classified: d.classified,
      status: d.status, statusKind: d.statusKind, lapsDone: d.lapsDone,
      points: d.points, totalTimeSec: d.totalTimeSec, gapSec: d.gapSec, lapsBehind: d.lapsBehind,
      fastestLapSec: d.fastestLapSec,
      stops: d.stops, lapTimes, lapNumbers: d.lapNumbers, lapCompounds: d.lapCompounds,
      positionCurve, stints,
      paceAvg: m, paceStd: sd,
    };
  });

  // ---------- leader per lap + SC windows ----------
  const leaderPerLap: string[] = [];
  const safetyCarLaps: number[] = [];
  for (let i = 0; i < maxLapLogged; i++) {
    let leader = drivers[0]?.code ?? "";
    let bestPos = Infinity;
    drivers.forEach(d => {
      const p = d.positionCurve[i];
      if (Number.isFinite(p) && p < bestPos) { bestPos = p; leader = d.code; }
    });
    leaderPerLap.push(leader);
    if (scLapSet.has(i)) safetyCarLaps.push(i + 1);
  }
  // cluster consecutive SC laps into single windows (keep first lap of each)
  const scWindows = safetyCarLaps.filter((lap, i) => i === 0 || lap - safetyCarLaps[i - 1] > 2);

  let leadChanges = 0;
  for (let i = 1; i < leaderPerLap.length; i++) {
    if (leaderPerLap[i] !== leaderPerLap[i - 1] && leaderPerLap[i]) leadChanges++;
  }

  const finishers = drivers.filter(d => d.classified && d.fastestLapSec != null);
  const flDriver = finishers.length
    ? finishers.reduce((a, b) => ((a.fastestLapSec ?? 9e9) < (b.fastestLapSec ?? 9e9) ? a : b))
    : null;

  if (drivers.some(d => d.lapNumbers.length > 3)) {
    log.push({ stage: "integrate", level: "info", detail: `Lap log integrated: ${maxLapLogged} laps, ${leadChanges} lead change${leadChanges === 1 ? "" : "s"}, ${scWindows.length} safety-car window${scWindows.length === 1 ? "" : "s"} detected from pace signature.` });
  } else {
    log.push({ stage: "integrate", level: "warn", detail: "No lap-level data in the feed — pace, stint and position analysis falls back to classification-level reasoning." });
  }
  if (flDriver) log.push({ stage: "integrate", level: "info", detail: `Fastest race lap: ${flDriver.name} — ${flDriver.fastestLapSec!.toFixed(3)}s.` });

  return {
    season: pre.season, round: pre.round, raceName: pre.raceName, circuit: pre.circuit, date: pre.date, source: pre.source,
    weather: pre.weather, airTemp: pre.airTemp, trackTemp: pre.trackTemp, totalLaps: L,
    drivers,
    sourceRows: pre.sourceRows,
    log,
    leaderPerLap, leadChanges, safetyCarLaps: scWindows, medianLapSec: +medLap.toFixed(3),
    fastestLapDriver: flDriver?.code ?? null, fastestLapSec: flDriver?.fastestLapSec ?? null,
  };
}

export { COMPOUND_COLORS };
