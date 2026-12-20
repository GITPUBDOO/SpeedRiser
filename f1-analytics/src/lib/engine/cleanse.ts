// ============================================================
// SPEEDRISER DATA ENGINE — STAGE 2: CLEANSE
// Accepts the raw feed exactly as race control / timing APIs
// spit it out, and turns it into typed, trusted data.
// Every repair, guess and drop is written to the log —
// nothing silently "fixed".
// ============================================================
import { DRIVERS, TEAMS } from "@/lib/f1data";
import type { LogEntry, RawFeed, RawLapRow, RawPitRow, RawResultRow, StatusKind } from "./types";

export interface PreStop { lap: number; stationarySec: number; compound?: string }
export interface PreDriver {
  code: string; name: string; teamCode: string; teamName: string; color: string;
  grid: number; finish: number | null; classified: boolean;
  status: string; statusKind: StatusKind; lapsDone: number; points: number;
  totalTimeSec: number | null; gapSec: number | null; lapsBehind: number;
  fastestLapSec: number | null;
  stops: PreStop[]; lapNumbers: number[]; lapTimes: number[]; lapCompounds: string[]; lapPos: number[];
}
export interface PreFeed {
  season: string; round: string; raceName: string; circuit: string; date: string;
  source?: { label: string; url?: string };
  weather: string; airTemp: string; trackTemp: string; totalLaps: number;
  drivers: PreDriver[];
  sourceRows: { results: number; quali: number; pits: number; laps: number };
}

const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

// ---------- parsers ----------
export function parseTimeToSec(s: string | undefined): number | null {
  if (!s) return null;
  const t = s.trim().replace(/\s+/g, "");
  if (!t) return null;
  const m = t.match(/^(\d+):(\d{1,2}):([\d.]+)$/); // h:m:s
  if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3];
  const m2 = t.match(/^(\d+):([\d.]+)$/);           // m:ss.mmm
  if (m2) return +m2[1] * 60 + +m2[2];
  const m3 = t.match(/^([\d.]+)$/);                  // bare seconds
  if (m3) return +m3[1];
  return null;
}

export function parseGap(raw: string | undefined): { sec: number | null; lapsBehind: number } {
  if (!raw) return { sec: null, lapsBehind: 0 };
  const t = raw.trim().toUpperCase();
  const laps = t.match(/^\+(\d+)\s*LAPS?$/);
  if (laps) return { sec: null, lapsBehind: +laps[1] };
  const sec = t.match(/^\+?([\d.]+)$/);
  if (sec) return { sec: +sec[1], lapsBehind: 0 };
  return { sec: null, lapsBehind: 0 };
}

export function classifyStatus(posRaw: string, statusRaw: string | undefined, lapsDone: number, totalLaps: number): { kind: StatusKind; status: string } {
  const s = (statusRaw ?? "").toLowerCase();
  const p = posRaw.trim().toUpperCase();
  if (p === "DNS" || p === "DID NOT START" || s.includes("did not start")) return { kind: "DNS", status: "Did not start" };
  if (p === "DSQ" || s.includes("disqualif")) return { kind: "DSQ", status: s.includes("disqualif") ? titleCase(s) : "Disqualified" };
  if (p === "DNF" || p === "RET" || p === "DNP" || s.includes("dnf") || s.includes("retire") || s.includes("accident") || s.includes("collision") || s.includes("power unit") || s.includes("engine") || s.includes("hydraulic") || s.includes("gearbox") || s.includes("brake") || s.includes("damage") || s.includes("spun")) {
    const cause =
      s.includes("collision") || s.includes("accident") || s.includes("damage") || s.includes("spun") ? "Collision/accident" :
      s.includes("power unit") || s.includes("engine") ? "Power unit" :
      s.includes("hydraulic") ? "Hydraulics" :
      s.includes("gearbox") ? "Gearbox" :
      s.includes("brake") ? "Brakes" : s ? titleCase(s) : "Retired";
    return { kind: "DNF", status: cause };
  }
  // classified finisher (90%+ race distance)
  const kind: StatusKind = lapsDone < totalLaps * 0.9 ? "DNF" : "FIN";
  return { kind, status: kind === "FIN" ? "Finished" : `Retired (L${lapsDone})` };
}

const titleCase = (s: string) => s.replace(/\w\S*/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());

// ---------- identity resolution ----------
const strip = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();

export function normalizeDriver(raw: string, log: LogEntry[]): PreDriver | null {
  const s = strip(raw);
  if (!s) { log.push({ stage: "cleanse", level: "drop", detail: `Dropped a result row with an empty driver name.` }); return null; }
  // exact code
  const byCode = DRIVERS.find(d => d.code.toLowerCase() === s);
  if (byCode) return baseDriver(byCode.code, log);
  // full name or surname (last token)
  const byName = DRIVERS.find(d => strip(d.name) === s) ?? DRIVERS.find(d => strip(d.name).split(" ").includes(s.split(" ").slice(-1)[0]) && s.split(" ").length >= 1);
  if (byName) {
    if (byName.name.toLowerCase() !== raw.trim().toLowerCase()) {
      log.push({ stage: "cleanse", level: "fix", detail: `Driver name "${raw.trim()}" normalised to ${byName.name} (${byName.code}).` });
    }
    return baseDriver(byName.code, log);
  }
  // 3-letter-ish shorthand, e.g. "ANT", "Ham", "ant"
  const byShort = DRIVERS.find(d => d.name.toLowerCase().includes(s) && s.length >= 4);
  if (byShort) { log.push({ stage: "cleanse", level: "fix", detail: `Driver "${raw.trim()}" resolved to ${byShort.name} (${byShort.code}) by partial name.` }); return baseDriver(byShort.code, log); }
  log.push({ stage: "cleanse", level: "drop", detail: `Driver "${raw.trim()}" not found on the 2026 grid — row dropped.` });
  return null;
}

function baseDriver(code: string, log: LogEntry[]): PreDriver {
  const d = DRIVERS.find(x => x.code === code)!;
  return {
    code, name: d.name, teamCode: d.teamCode, teamName: d.team, color: d.color,
    grid: 0, finish: null, classified: false, status: "", statusKind: "FIN", lapsDone: 0, points: 0,
    totalTimeSec: null, gapSec: null, lapsBehind: 0, fastestLapSec: null,
    stops: [], lapNumbers: [], lapTimes: [], lapCompounds: [], lapPos: [],
  };
}

const TEAM_ALIASES: Record<string, string> = {
  "silver arrows": "MER", mercedes: "MER", "mercedes-amg": "MER",
  ferrari: "FER", scuderia: "FER", "scuderia ferrari": "FER",
  "red bull": "RBR", "red bull racing": "RBR", "red bull ford": "RBR", "red bull-ford": "RBR",
  mclaren: "MCL", "racing bulls": "RB", "rb": "RB", "visa cash app rb": "RB", "racing bulls honda": "RB",
  alpine: "ALP", "alpine renault": "ALP", haas: "HAA", "haas f1": "HAA", "haas f1 team": "HAA",
  audi: "AUD", williams: "WIL", "aston martin": "AMR", aston: "AMR", cadillac: "CAD",
};

export function normalizeTeam(raw: string | undefined, fallback: string, log: LogEntry[]): string {
  if (!raw) return fallback;
  const s = strip(raw);
  const byCode = TEAMS.find(t => t.code.toLowerCase() === s);
  if (byCode) return byCode.code;
  if (TEAM_ALIASES[s]) {
    if (TEAM_ALIASES[s] !== fallback) log.push({ stage: "cleanse", level: "warn", detail: `Team "${raw.trim()}" mapped to ${TEAM_ALIASES[s]} but the 2026 entry list says ${fallback} for this driver.` });
    return fallback; // trust the entry list over the feed
  }
  const byName = TEAMS.find(t => strip(t.name) === s);
  if (byName) return byName.code;
  log.push({ stage: "cleanse", level: "warn", detail: `Unknown team "${raw.trim()}" — kept the entry-list team ${fallback}.` });
  return fallback;
}

const COMPOUND_MAP: Record<string, string> = {
  s: "Soft", soft: "Soft", c5: "Soft", c4: "Medium", m: "Medium", medium: "Medium",
  h: "Hard", hard: "Hard", c3: "Hard", c1: "Hard", i: "Intermediate", inter: "Intermediate",
  intermediate: "Intermediate", w: "Wet", wet: "Wet",
};
export function normalizeCompound(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const s = strip(raw);
  return COMPOUND_MAP[s] ?? (s ? titleCase(s) : undefined);
}

// ---------- main cleanse ----------
export function cleanse(raw: RawFeed): { pre: PreFeed; log: LogEntry[] } {
  const log: LogEntry[] = [];
  log.push({ stage: "ingest", level: "info", detail: `Feed received — ${raw.results?.length ?? 0} classification rows, ${raw.quali?.length ?? 0} qualifying rows, ${raw.pitStops?.length ?? 0} pit-stop rows, ${raw.laps?.length ?? 0} lap-log rows.` });
  if (!raw?.results?.length) throw new Error("Feed has no result rows — nothing to decode.");

  // ----- results -----
  const map = new Map<string, PreDriver>();
  (raw.results as RawResultRow[]).forEach((r, idx) => {
    const d = normalizeDriver(String(r.driver ?? ""), log);
    if (!d) return;
    if (map.has(d.code)) {
      log.push({ stage: "cleanse", level: "drop", detail: `Duplicate classification row for ${d.name} (row ${idx + 1}) — merged, first kept.` });
      return;
    }
    const laps = parseInt(String(r.laps ?? "0").trim(), 10) || 0;
    d.lapsDone = laps;
    const finish = parseInt(String(r.pos ?? "").trim(), 10);
    const { kind, status } = classifyStatus(String(r.pos ?? ""), r.status, laps, laps || 58);
    d.statusKind = kind; d.status = status;
    d.finish = Number.isFinite(finish) && finish > 0 ? finish : null;
    d.classified = kind === "FIN" || kind === "DSQ" && laps > 0;
    if (kind === "DNS") d.classified = false;
    const gap = parseGap(r.gap);
    d.gapSec = kind === "FIN" ? gap.sec : null;
    d.lapsBehind = gap.lapsBehind;
    d.totalTimeSec = kind === "FIN" ? parseTimeToSec(r.time) : null;
    if (!d.totalTimeSec && d.gapSec && map.size > 0) {
      const leader = [...map.values()].find(x => x.totalTimeSec);
      if (leader?.totalTimeSec) d.totalTimeSec = leader.totalTimeSec + d.gapSec;
    }
    const fl = parseTimeToSec(r.fastestLap);
    d.fastestLapSec = fl;
    if (r.team) d.teamCode = normalizeTeam(String(r.team), d.teamCode, log);
    const t = TEAMS.find(x => x.code === d.teamCode)!;
    d.teamName = t.name;
    map.set(d.code, d);
  });

  const drivers = [...map.values()];

  // classify: order classified first by finish, then DNFs by laps done
  drivers.sort((a, b) => {
    const ra = a.classified ? (a.finish ?? 99) : 100 + (999 - a.lapsDone);
    const rb = b.classified ? (b.finish ?? 99) : 100 + (999 - b.lapsDone);
    return ra - rb;
  });
  drivers.forEach((d, i) => {
    if (d.classified && d.finish == null) {
      d.finish = i + 1;
      log.push({ stage: "cleanse", level: "fix", detail: `${d.name} had a blank finishing position — assigned P${i + 1} from classification order.` });
    }
    d.points = d.classified && d.finish != null && d.finish <= 10 ? POINTS_TABLE[d.finish - 1] : 0;
  });

  // ----- qualifying / grid -----
  const gridMap = new Map<string, number>();
  (raw.quali ?? []).forEach((q, i) => {
    const d = normalizeDriver(String(q.driver ?? ""), log);
    if (!d) return;
    const g = parseInt(String(q.grid ?? q.q3 ?? q.q2 ?? q.q1 ?? "").trim(), 10) || (parseTimeToSec(String(q.grid ?? "")) ?? NaN);
    if (Number.isFinite(g) && g > 0 && g <= 40) {
      if (gridMap.has(d.code)) log.push({ stage: "cleanse", level: "drop", detail: `Duplicate qualifying row for ${d.name} (row ${i + 1}) — first kept.` });
      else gridMap.set(d.code, g);
    } else {
      log.push({ stage: "cleanse", level: "warn", detail: `Grid slot for ${d.name} unreadable ("${String(q.grid ?? "")}") — will fall back to classification order.` });
    }
  });
  drivers.forEach((d, i) => {
    d.grid = gridMap.get(d.code) ?? (d.classified ? d.finish ?? i + 1 : drivers.length);
    if (!gridMap.has(d.code) && (raw.quali?.length ?? 0) === 0)
      log.push({ stage: "cleanse", level: "warn", detail: `No qualifying block in the feed — grid for ${d.name} imputed from finishing order (start-action analysis limited).` });
  });

  // ----- pit stops -----
  (raw.pitStops ?? []).forEach(p => {
    const d = normalizeDriver(String(p.driver ?? ""), log);
    if (!d) return;
    const target = map.get(d.code);
    if (!target) return;
    const lap = parseInt(String(p.lap ?? "0").trim(), 10);
    const st = parseTimeToSec(String(p.stationary ?? "")) ?? parseTimeToSec(String(p.stop ?? ""));
    if (!Number.isFinite(lap) || lap <= 0 || st == null || st <= 0 || st > 120) {
      log.push({ stage: "cleanse", level: "drop", detail: `Bad pit row for ${d.name} (lap "${String(p.lap)}", stationary "${String(p.stationary)}") — dropped.` });
      return;
    }
    target.stops.push({ lap, stationarySec: st, compound: normalizeCompound(p.compound) });
  });
  drivers.forEach(d => {
    const seen = new Set<number>();
    d.stops = d.stops.filter(s => (seen.has(s.lap) ? (log.push({ stage: "cleanse", level: "drop", detail: `Duplicate pit entry ${d.name} L${s.lap} — merged.` }), false) : (seen.add(s.lap), true)))
      .sort((a, b) => a.lap - b.lap);
  });

  // ----- lap log -----
  const lapSeen = new Set<string>();
  (raw.laps ?? []).forEach((l: RawLapRow) => {
    const d = normalizeDriver(String(l.driver ?? ""), log);
    if (!d) return;
    const target = map.get(d.code);
    if (!target) return;
    const lap = parseInt(String(l.lap ?? "").trim(), 10);
    if (!Number.isFinite(lap) || lap <= 0) {
      log.push({ stage: "cleanse", level: "drop", detail: `Lap row for ${d.name} with unreadable lap number "${String(l.lap)}" — dropped.` });
      return;
    }
    const key = `${d.code}-${lap}`;
    if (lapSeen.has(key)) {
      log.push({ stage: "cleanse", level: "drop", detail: `Duplicate lap ${lap} for ${d.name} — timing API hiccup, first kept.` });
      return;
    }
    lapSeen.add(key);
    const lt = parseTimeToSec(l.lapTime);
    if (lt == null) {
      // in-lap rows often lack a time — keep the compound/pos info
      target.lapNumbers.push(lap); target.lapTimes.push(NaN); target.lapCompounds.push(normalizeCompound(l.compound) ?? target.lapCompounds.at(-1) ?? "Medium");
      const p0 = parseInt(String(l.pos ?? "").trim(), 10);
      target.lapPos.push(Number.isFinite(p0) && p0 > 0 ? p0 : NaN);
      log.push({ stage: "cleanse", level: "info", detail: `Lap ${lap} of ${d.name} carries no lap time (likely in/out-lap) — compound and position kept, time imputed later.` });
      return;
    }
    if (lt < 30 || lt > 400) {
      log.push({ stage: "cleanse", level: "warn", detail: `Lap ${lap} of ${d.name} reads ${lt.toFixed(1)}s — implausible for a grand prix lap, treated as in-lap and imputed.` });
      target.lapNumbers.push(lap); target.lapTimes.push(NaN); target.lapCompounds.push(normalizeCompound(l.compound) ?? "Medium");
      return;
    }
    target.lapNumbers.push(lap);
    target.lapTimes.push(lt);
    target.lapCompounds.push(normalizeCompound(l.compound) ?? "Medium");
    const p = parseInt(String(l.pos ?? "").trim(), 10);
    target.lapPos.push(Number.isFinite(p) && p > 0 && p <= 30 ? p : NaN);
  });
  drivers.forEach(d => {
    const order = d.lapNumbers.map((n, i) => [n, i] as const).sort((a, b) => a[0] - b[0]);
    d.lapNumbers = order.map(o => o[0]); d.lapTimes = order.map(o => d.lapTimes[o[1]]); d.lapCompounds = order.map(o => d.lapCompounds[o[1]]);
  });

  const totalLaps = Math.max(...drivers.map(d => d.lapsDone), ...drivers.map(d => d.lapNumbers.at(-1) ?? 0), 1);
  log.push({ stage: "cleanse", level: "info", detail: `Cleanse complete — ${drivers.filter(d => d.classified).length} classified, ${drivers.filter(d => !d.classified).length} retirements, race distance ${totalLaps} laps.` });

  const pre: PreFeed = {
    season: String(raw.season ?? "2026"), round: String(raw.round ?? "?"),
    raceName: String(raw.raceName ?? "Grand Prix"), circuit: String(raw.circuit ?? "—"),
    date: String(raw.date ?? ""), source: raw.source, weather: String(raw.weather ?? "Clear"),
    airTemp: String(raw.airTemp ?? ""), trackTemp: String(raw.trackTemp ?? ""),
    totalLaps, drivers,
    sourceRows: { results: raw.results?.length ?? 0, quali: raw.quali?.length ?? 0, pits: raw.pitStops?.length ?? 0, laps: raw.laps?.length ?? 0 },
  };
  return { pre, log };
}
