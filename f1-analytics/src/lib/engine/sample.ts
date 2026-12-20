// ============================================================
// SPEEDRISER DATA ENGINE — SAMPLE FEED
// A fully synthetic demo race on the 2026 grid, generated
// deterministically so the Data Lab can demonstrate every
// pipeline stage end-to-end. Clearly marked as synthetic —
// NOT an official race result. Replace it with your own raw
// feed after any grand prix.
// ============================================================
import type { RawFeed, RawLapRow, RawPitRow, RawQualiRow, RawResultRow } from "./types";

const mul = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const GRID: [string, string, string][] = [
  // [driver, team, status]
  ["Kimi Antonelli", "Mercedes", "Finished"],
  ["Max Verstappen", "Red Bull Racing", "Finished"],
  ["George Russell", "Mercedes", "Finished"],
  ["Lando Norris", "McLaren", "Finished"],
  ["Charles Leclerc", "Ferrari", "Finished"],
  ["Lewis Hamilton", "Ferrari", "Finished"],
  ["Oscar Piastri", "McLaren", "Finished"],
  ["Isack Hadjar", "Red Bull Racing", "Finished"],
  ["Liam Lawson", "Racing Bulls", "Finished"],
  ["Pierre Gasly", "Alpine", "Finished"],
  ["Arvid Lindblad", "Racing Bulls", "Finished"],
  ["Franco Colapinto", "Alpine", "Finished"],
  ["Oliver Bearman", "Haas F1 Team", "Finished"],
  ["Gabriel Bortoleto", "Audi", "Finished"],
  ["Nico Hulkenberg", "Audi", "Finished"],
  ["Carlos Sainz", "Williams", "Finished"],
  ["Esteban Ocon", "Haas F1 Team", "Finished"],
  ["Alexander Albon", "Williams", "Finished"],
  ["Fernando Alonso", "Aston Martin", "Retired (L34) — power unit"],
  ["Valtteri Bottas", "Cadillac", "Finished"],
  ["Sergio Perez", "Cadillac", "Retired (L51) — collision"],
  ["Lance Stroll", "Aston Martin", "Retired (L12) — hydraulics"],
];

const TEAM_OF: Record<string, string> = {};
GRID.forEach(([, team]) => (TEAM_OF[team] = team));

export function buildSampleFeed(): RawFeed {
  const rnd = mul(20261211);
  const LAPS = 56;

  // ---- qualifying grid (deliberate storyline: Verstappen pole) ----
  const order = ["Max Verstappen", "Kimi Antonelli", "Lando Norris", "Charles Leclerc", "George Russell",
    "Lewis Hamilton", "Oscar Piastri", "Pierre Gasly", "Liam Lawson", "Arvid Lindblad",
    "Franco Colapinto", "Isack Hadjar", "Oliver Bearman", "Carlos Sainz", "Gabriel Bortoleto",
    "Nico Hulkenberg", "Fernando Alonso", "Esteban Ocon", "Alexander Albon", "Valtteri Bottas",
    "Sergio Perez", "Lance Stroll"];
  const quali: RawQualiRow[] = order.map((driver, i) => ({
    driver, grid: String(i + 1),
    q1: `1:${(29.4 + rnd() * 0.9).toFixed(3)}`,
    q2: i < 15 ? `1:${(28.9 + rnd() * 0.7).toFixed(3)}` : undefined,
    q3: i < 10 ? `1:${(28.5 + rnd() * 0.5).toFixed(3)}` : undefined,
  }));

  // ---- race result (Antonelli wins from P2; big mover: Hadjar) ----
  const finish: { driver: string; pos: number; laps: number; status: string }[] = [
    { driver: "Kimi Antonelli", pos: 1, laps: 56, status: "Finished" },
    { driver: "Max Verstappen", pos: 2, laps: 56, status: "Finished" },
    { driver: "George Russell", pos: 3, laps: 56, status: "Finished" },
    { driver: "Lando Norris", pos: 4, laps: 56, status: "Finished" },
    { driver: "Charles Leclerc", pos: 5, laps: 56, status: "Finished" },
    { driver: "Oscar Piastri", pos: 6, laps: 56, status: "Finished" },
    { driver: "Isack Hadjar", pos: 7, laps: 56, status: "Finished" },
    { driver: "Lewis Hamilton", pos: 8, laps: 56, status: "Finished" },
    { driver: "Liam Lawson", pos: 9, laps: 56, status: "Finished" },
    { driver: "Pierre Gasly", pos: 10, laps: 56, status: "Finished" },
    { driver: "Arvid Lindblad", pos: 11, laps: 56, status: "Finished" },
    { driver: "Franco Colapinto", pos: 12, laps: 56, status: "Finished" },
    { driver: "Oliver Bearman", pos: 13, laps: 56, status: "Finished" },
    { driver: "Gabriel Bortoleto", pos: 14, laps: 56, status: "Finished" },
    { driver: "Carlos Sainz", pos: 15, laps: 56, status: "Finished" },
    { driver: "Nico Hulkenberg", pos: 16, laps: 56, status: "Finished" },
    { driver: "Esteban Ocon", pos: 17, laps: 56, status: "Finished" },
    { driver: "Alexander Albon", pos: 18, laps: 56, status: "Finished" },
    { driver: "Valtteri Bottas", pos: 19, laps: 56, status: "Finished" },
    { driver: "Fernando Alonso", pos: 20, laps: 34, status: "Retired — power unit" },
    { driver: "Sergio Perez", pos: 21, laps: 51, status: "Retired — collision" },
    { driver: "Lance Stroll", pos: 22, laps: 12, status: "Retired — hydraulics" },
  ];

  const leader = finish[0];
  const results: RawResultRow[] = finish.map((f, i) => {
    const isDnf = f.laps < LAPS;
    return {
      pos: isDnf ? "DNF" : String(f.pos),
      driver: f.driver,
      laps: String(f.laps),
      time: !isDnf && i === 0 ? "1:24:31.552" : undefined,
      gap: !isDnf && i > 0 ? `+${(2.3 + i * 1.9 + rnd() * 1.4).toFixed(3)}` : undefined,
      status: f.status,
      fastestLap: f.driver === "Lando Norris" ? "1:28.341" : !isDnf ? `1:${(28.4 + rnd() * 0.8).toFixed(3)}` : undefined,
    };
  });
  // winner reference re-anchored (safety for time math)
  results[0].time = "1:24:31.552";

  // ---- pit stops (2 per finisher, staggered; Antonelli 3-stop aggressive) ----
  const pits: RawPitRow[] = [];
  finish.filter(f => f.laps === LAPS).forEach(f => {
    const baseSkill = (20 - f.pos) / 20;
    const laps3 = f.driver === "Kimi Antonelli" || f.driver === "Oscar Piastri";
    const stopLaps = laps3
      ? [12 + Math.floor(rnd() * 4), 28 + Math.floor(rnd() * 4), 44 + Math.floor(rnd() * 4)]
      : [17 + Math.floor(rnd() * 9), 36 + Math.floor(rnd() * 10)];
    stopLaps.forEach((lap, k) => {
      pits.push({
        driver: f.driver, lap: String(lap), stop: String(k + 1),
        stationary: `${(1.9 + rnd() * 1.1 + (1 - baseSkill) * 0.7).toFixed(3)}`,
        compound: k === stopLaps.length - 1 ? "Hard" : "Medium",
      });
    });
  });

  // ---- lap log for the top 10 + retirees (deterministic, with SC lap 23-25) ----
  const laps: RawLapRow[] = [];
  const paceOf: Record<string, number> = {};
  finish.forEach(f => (paceOf[f.driver] = 88.6 + f.pos * 0.11 + rnd() * 0.25));
  finish.forEach(f => {
    const gridPos = order.indexOf(f.driver) + 1;
    let pos = gridPos;
    for (let lap = 1; lap <= f.laps; lap++) {
      // positional drift toward final result
      const target = f.pos;
      if (rnd() < 0.22 && pos !== target) pos += Math.sign(target - pos);
      const sc = lap >= 23 && lap <= 25;
      const t = paceOf[f.driver] + (sc ? 12 + rnd() * 3 : rnd() * 0.35) + (f.laps === LAPS ? (lap > 40 ? -0.15 : 0) : 0);
      laps.push({
        driver: f.driver, lap: String(lap),
        lapTime: sc ? `1:${(t - 60).toFixed(3)}` : `1:${(t - 60).toFixed(3)}`,
        pos: String(pos),
        compound: lap < (pits.find(p => p.driver === f.driver)?.lap ? +pits.find(p => p.driver === f.driver)!.lap : 20) ? "Medium" : lap < 42 ? "Hard" : "Hard",
        note: lap === 23 ? "SAFETY CAR DEPLOYED" : lap === 25 ? "SAFETY CAR IN THIS LAP" : undefined,
        flag: lap === 1 || lap === f.laps ? "🟢" : undefined,
      });
    }
  });

  return {
    season: 2026, round: "SAMPLE",
    raceName: "Sample Grand Prix (synthetic demo)",
    circuit: "SpeedRiser Demo Circuit",
    date: "demo feed",
    weather: "Clear", airTemp: "24°C", trackTemp: "41°C",
    results, quali, pitStops: pits, laps,
    notes: [
      "SYNTHETIC FEED — generated for the Data Lab demo; not an official race result.",
      "Replace this JSON with real classification / quali / pit / lap data after any race.",
      "Headline 2026 season stats elsewhere on SPEEDRISER remain the official figures.",
    ],
  };
}
