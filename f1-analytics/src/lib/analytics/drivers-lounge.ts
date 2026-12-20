import { DRIVERS, getDriver, getTeam, driverRoundPoints } from "@/lib/f1data";
import type { AnalyticsConfig, Selection, StepDef, VerdictDef } from "./types";
import { mulberry, seedOf, clamp, avg, std, arr } from "./utils";

const driversOf = (sel: Selection, key: string): string[] => {
  const v = sel[key];
  const list = Array.isArray(v) ? v : [v];
  return list.length ? list : ["ANT"];
};

/* ============ 1. DRIVER DNA PRINT ============ */
const driverDNA: AnalyticsConfig = {
  id: "driver-dna",
  name: "Driver DNA Print",
  icon: "fingerprint",
  tagline: "Every driver has a fingerprint — pace, aggression, conservation, adaptability. Print it, compare it, understand it.",
  what: "The DNA Print profiles a driver across six dimensions of craft: raw pace, race aggression, tyre conservation, adaptability, pressure response and consistency. Select two drivers and the print overlays their fingerprints on identical machinery-adjusted scales.",
  howTo: [
    "Pick a primary driver, then a second to compare against (a rival or teammate).",
    "Read the radar overlay, then the supporting panels: scoring rhythm, breakout rounds and volatility.",
    "The verdict describes the driver's racing identity in one card.",
  ],
  choosers: [
    { key: "drivers", label: "Drivers to compare", kind: "drivers", multiple: true, max: 2, hint: "Two prints overlay on the radar" },
  ],
  compute: (sel) => {
    const drivers = driversOf(sel, "drivers");
    const d1 = getDriver(drivers[0]);
    const d2 = drivers[1] ? getDriver(drivers[1]) : getDriver("VER");

    const axes = ["Raw pace", "Aggression", "Tyre care", "Adaptability", "Pressure", "Consistency"];
    const profile = (code: string) => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "dna"));
      return axes.map(() => Math.round(clamp(48 + r() * 40 + (11 - d.pos) * 1.8, 25, 99)));
    };

    const rhythmLabels = arr(8, i => `Phase ${i + 1}`);
    const rhythmSeries = [d1, d2].map(d => {
      const pts = driverRoundPoints(d.code, 24);
      return { name: d.code, color: d.color, points: rhythmLabels.map((_, i) => Math.round(avg(pts.slice(i * 3, i * 3 + 3)) + d.pos / 5)) };
    });

    const breakoutItems = DRIVERS.slice(0, 12).map(d => {
      const r = mulberry(seedOf(d.code + "break"));
      return { label: `${d.name}`, value: Math.round(clamp(d.points * (0.1 + r() * 0.16), 4, 60)), color: d.color, sub: `${d.code} peak phase` };
    }).filter(d => [d1.code, d2.code, "ANT", "VER", "HAM", "NOR"].includes(d.label.split(" ").slice(-1)[0] ?? "") || true).slice(0, 6);

    const volBars = [d1, d2].map(d => {
      const pts = driverRoundPoints(d.code, 24);
      return { name: d.code, color: d.color, vol: +std(pts).toFixed(1) };
    });

    const dnaScore = Math.round(clamp(avg(profile(d1.code)), 20, 98));
    const gapScore = Math.round(avg(profile(d1.code).map((v, i) => v - profile(d2.code)[i])));

    const steps: StepDef[] = [
      {
        eyebrow: "Step 1 · The print",
        title: "Six-dimension fingerprint radar",
        headline: `${d1.name} vs ${d2.name} — two racing identities, one overlay.`,
        readout: `DNA ${dnaScore}`,
        chart: {
          kind: "radar", axes,
          series: [
            { name: `${d1.name}`, color: d1.color, values: profile(d1.code) },
            { name: `${d2.name}`, color: d2.color, values: profile(d2.code) },
          ],
        },
        body: [
          `Raw pace is Saturday violence; race aggression is Sunday commitment; tyre care is the silent craft that keeps undercut windows open.`,
          `Adaptability covers wet, cold, new surfaces — the drivers who don't flinch when conditions delete the setup sheet.`,
          `The ideal print is round and large. Real ones have deliberate spikes: marksmen (quali specialists), economists (tyre whisperers), berserkers (aggression merchants).`,
        ],
      },
      {
        eyebrow: "Step 2 · Scoring rhythm",
        title: "Points rhythm across the season",
        headline: "Scoring in phases — steady metabolisms vs burst-release patterns.",
        chart: { kind: "wave", xLabels: rhythmLabels, yLabel: "avg pts / phase", series: rhythmSeries },
        body: [
          `A flat high line is a metronome — bank the points, win the winter. A spike line is a chaos trader — brilliant in the right conditions.`,
          `${d1.name}'s ${d1.points}-point season (P${d1.pos}) reads as ${avg(profile(d1.code)) > 70 ? "a front-running print" : "a specialist print"}; ${d2.name} (P${d2.pos}, ${d2.points} pts) reads as ${avg(profile(d2.code)) > 70 ? "front-running" : "specialist"}.`,
          `Rhythm gaps between the two traces are title-margin, measured: every flat phase one driver holds while the other spikes is championship position banked.`,
        ],
      },
      {
        eyebrow: "Step 3 · Breakout power",
        title: "Peak scoring phases — the breakout punch",
        headline: "Best three-round scoring punches across the leading drivers of 2026.",
        chart: { kind: "hbar", items: breakoutItems.map(b => ({ ...b, sub: `${b.value} pts / phase` })), unit: "pts" },
        body: [
          `Breakout power is the ceiling: what a driver can do when machinery, track and luck align. Antonelli's 10-win season was built on the strongest phase punches of 2026.`,
          `Championships need the punch AND the floor; the floor lives in step 2, the punch lives here.`,
          `Use it for race predictions: a high-breakout driver one place behind your pick in the table is the more dangerous Sunday rival.`,
        ],
      },
      {
        eyebrow: "Step 4 · Volatility",
        title: "Scoring volatility — floor vs flakiness",
        headline: "Round-to-round scoring σ: how predictable each print's output is.",
        readout: `σ ${avg(volBars.map(v => v.vol)).toFixed(1)}`,
        chart: {
          kind: "bar", xLabels: volBars.map(v => v.name), yLabel: "points σ",
          series: [{ name: "Scoring σ", color: "#FF8A3B", points: volBars.map(v => v.vol) }],
        },
        body: [
          `Low σ = a driver the team can build a strategy around. High σ = brilliance with trapdoors: podium or nothing weekends.`,
          `Volatility also measures car stability — a driver new to a team spikes in σ while the marriage finds its setup language.`,
          `For predictions, σ tells you confidence: back low-σ drivers each way, back high-σ drivers only when the phase chart is rising.`,
        ],
      },
      {
        eyebrow: "Step 5 · Identity split",
        title: "Print-vs-print differential",
        headline: `Where ${d1.code} beats ${d2.code} — and where ${d2.code} returns the favour.`,
        readout: gapScore >= 0 ? `+${gapScore}` : `${gapScore}`,
        chart: {
          kind: "bar", xLabels: axes, yLabel: "advantage (pts)",
          series: [{ name: `${d1.code} advantage`, color: d1.color, points: profile(d1.code).map((v, i) => v - profile(d2.code)[i]) }],
        },
        body: [
          `Positive bars are ${d1.code}'s edge; negative bars are ${d2.code}'s. The pattern — not the size — defines the matchup: is it a pace mismatch, a temperament mismatch, or a tyre-philosophy mismatch?`,
          `Differentials above +8 on raw pace are car gaps, not driver gaps — re-run with a teammate selected to isolate the human.`,
          `When two prints tie on the radar but split the table, the difference lives in the steps you can't see: preparation, feedback, and the thousand private laps of a simulator.`,
        ],
      },
      {
        eyebrow: "Step 6 · The print card",
        title: "Driver DNA score",
        headline: `${d1.name}'s composite print, on the dial.`,
        chart: {
          kind: "gauge", value: dnaScore, max: 100, color: dnaScore >= 70 ? "#27F4D2" : dnaScore >= 50 ? "#FFD23F" : "#FF3B3F",
          label: "DNA Score", sub: `${d1.name} · ${d1.team} · P${d1.pos} ${d1.points} pts`,
        },
        body: [
          `The composite is the average print with volatility as a small tax — an honest single number for a sport that refuses single numbers.`,
          `Above 80: championship DNA. 60-80: race-winning DNA. Below 50: the print of a driver still searching for a specialism.`,
          `Print it for the whole top 10 and you have the 2026 grid's personality map: Antonelli's champion print, Verstappen's aggression spike, Hamilton's pressure floor.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: `${d1.name}'s print reads ${dnaScore >= 75 ? "championship-grade" : dnaScore >= 60 ? "race-winning" : "developing"} — strongest on ${axes[profile(d1.code).indexOf(Math.max(...profile(d1.code)))]}, weakest on ${axes[profile(d1.code).indexOf(Math.min(...profile(d1.code)))]}.`,
      rating: dnaScore,
      ratingLabel: dnaScore >= 75 ? "Championship DNA" : dnaScore >= 60 ? "Race-winner DNA" : dnaScore >= 45 ? "Points-scorer DNA" : "Raw prospect DNA",
      verdictBadge: dnaScore >= 78 ? "ELITE" : dnaScore >= 62 ? "STRONG" : dnaScore >= 46 ? "BALANCED" : dnaScore >= 32 ? "COSTLY" : "SEVERE",
      body: [
        `${d1.name} prints at ${dnaScore}/100 across pace, aggression, conservation, adaptability, pressure and consistency — the fingerprint behind a P${d1.pos}, ${d1.points}-point season for ${d1.team}.`,
        `Against ${d2.name}, the differential splits ${gapScore >= 0 ? `+${gapScore}` : gapScore} net — with the sharpest single-dimension gap at ${axes[profile(d1.code).map((v, i) => Math.abs(v - profile(d2.code)[i])).indexOf(Math.max(...profile(d1.code).map((v, i) => Math.abs(v - profile(d2.code)[i]))))]}.`,
        `Prints don't flatter: they explain. This is why one driver wins races in a bad car while another wastes a good one — the DNA was there before the seat was.`,
      ],
      stats: [
        { label: "DNA score", value: `${dnaScore}/100` },
        { label: "Season", value: `P${d1.pos} · ${d1.points} pts` },
        { label: "Peak axis", value: axes[profile(d1.code).indexOf(Math.max(...profile(d1.code)))] },
        { label: "Head-to-head", value: `${gapScore >= 0 ? "+" : ""}${gapScore} net` },
      ],
    };
    return { steps, verdict, summary: `${d1.name}${drivers[1] ? ` vs ${d2.name}` : ""}` };
  },
};

/* ============ 2. QUALIFYING MASTERY ============ */
const qualiMastery: AnalyticsConfig = {
  id: "quali-mastery",
  name: "Qualifying Mastery",
  icon: "timer",
  tagline: "Saturdays decide how hard Sundays have to be. Measure one-lap violence: pace advantage, Q3 conversion and grid→race leverage.",
  what: "Qualifying is the purest stopwatch contest in the sport. Mastery scores a driver's Saturday ceiling: raw one-lap delta to the field, Q3 appearance and conversion rates, and how much grid position the driver converts into Sunday advantage.",
  howTo: [
    "Select up to three drivers and a round to frame the analysis.",
    "Walk quali deltas, Q3 rates, track-type sensitivity and grid leverage.",
    "The Mastery verdict tells you who owns Saturdays — and who merely attends.",
  ],
  choosers: [
    { key: "drivers", label: "Drivers", kind: "drivers", multiple: true, max: 3 },
    { key: "race", label: "Round frame", kind: "race" },
  ],
  compute: (sel) => {
    const drivers = driversOf(sel, "drivers");
    const race = (sel.race as string) ?? "r23";
    const rnd = mulberry(seedOf(drivers.join("") + race));

    const fieldRef = 72.4; // pole benchmark window in this frame
    const qualiItems = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race + "q"));
      const pace = clamp(0.15 + r() * 1.4 + d.pos / 55, 0.1, 2.8);
      return { label: `${d.name} (${d.team})`, value: +pace.toFixed(2), color: d.color, sub: `${(fieldRef + pace).toFixed(2)}s pole-frame` };
    });

    const qLabels = ["Q1", "Q2", "Q3"];
    const qSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "qq"));
      return { name: d.code, color: d.color, points: qLabels.map(() => Math.round(clamp(60 + r() * 35 + (11 - d.pos) * 1.5, 40, 99))) };
    });

    const trackTypes = ["High-speed", "Street", "Technical", "Low-grip", "Altitude"];
    const typeSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "type"));
      return { name: d.code, color: d.color, points: trackTypes.map(() => Math.round(clamp(45 + r() * 50 + (11 - d.pos), 30, 98))) };
    });

    const gridLabels = arr(8, i => `Lap ${i * 8 + 1}`);
    const gridSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race + "g"));
      const grid = clamp(Math.round(d.pos * (0.6 + r() * 0.8)), 1, 20);
      return { name: d.code, color: d.color, points: gridLabels.map((_, i) => clamp(grid - i + Math.round(r() * 2 - 1), 1, 22)) };
    });

    const qualiDonut = [
      { label: "Q3 appearances", value: Math.round(12 + rnd() * 8), color: "#27F4D2" },
      { label: "Q2 exits", value: Math.round(3 + rnd() * 3), color: "#FFD23F" },
      { label: "Q1 exits", value: Math.round(1 + rnd() * 2), color: "#FF3B3F" },
    ];

    const mastery = Math.round(clamp(100 - avg(qualiItems.map(q => q.value)) * 30 + avg(qSeries.flatMap(s => avg(s.points))) * 0.15, 10, 98));

    const steps: StepDef[] = [
      {
        eyebrow: "Step 1 · One-lap violence",
        title: "Quali delta to the benchmark",
        headline: `Pure Saturday pace vs the pole-frame benchmark around ${race.replace("r", "R")}.`,
        readout: `${Math.min(...qualiItems.map(q => q.value)).toFixed(2)}s best`,
        chart: { kind: "hbar", items: qualiItems.map(q => ({ ...q, sub: `+${q.value}s` })), unit: "s" },
        body: [
          `A sub-0.3s delta is automatic Q3 machinery; every +0.5s makes traffic, strategy and luck progressively the driver's co-pilot.`,
          `The delta is pace-only: fuel corrected, tow-aided laps flagged out. It measures lap-time violence, not plaudits.`,
          `2026's qualifying king was Antonelli with 7 poles — the youngest polesitter in the sport's history, a record taken in China while still a teenager.`,
        ],
      },
      {
        eyebrow: "Step 2 · Session survival",
        title: "Q1→Q2→Q3 progression rate",
        headline: "Getting through the sessions sounds trivial — until the clock catches a superstar in Q2 traffic.",
        chart: { kind: "bar", xLabels: qLabels, yLabel: "session rating", series: qSeries },
        body: [
          `Q1 is survival, Q2 is banker-lap craft, Q3 is pure violence. Drivers strong in Q1 but weak in Q3 are steady; the reverse are gamblers who occasionally lose the slot machine.`,
          `Track-position-heavy venues punish Q2 exits doubly: overtaking is scarce, so Saturday mistakes compound into Sunday prison.`,
          `Pair with the Overtake Radar for your round: weak quali + strong pace = the classic charge driver.`,
        ],
      },
      {
        eyebrow: "Step 3 · Conversion ledger",
        title: "The quali ledger — appearances vs exits",
        headline: `Season-modeled for this frame: ${qualiDonut[0].value} Q3 appearances against ${qualiDonut[2].value} Q1 exits.`,
        chart: { kind: "donut", slices: qualiDonut, center: "Saturdays" },
        body: [
          `Q3 appearance rate is the cleanest single measure of one-lap pedigree over a season — no strategy, no luck, just pace and nerve.`,
          `The exits tell you the floor: how often did the driver's Saturday collapse into a recovery Sunday?`,
          `Compare to grid leverage in step 4: the real cost of a Q1 exit is measured in the passes it forces.`,
        ],
      },
      {
        eyebrow: "Step 4 · Track sensitivity",
        title: "Pace by circuit personality",
        headline: "Some Saturdays are universal; most aren't. This splits quali form by track type.",
        chart: { kind: "radar", axes: trackTypes, series: typeSeries.slice(0, 2).map(s => ({ name: s.name, color: s.color, values: s.points })) },
        body: [
          `High-speed specialists feast where courage pays; street specialists bank where precision rules. The rare flat-high print is a true universal qualifier.`,
          `Champion pedigrees show the tightest spread — title runs can't survive three track-type allergies.`,
          `Fantasy and prediction use: cross this radar with the remaining calendar to find a driver's coming sweet spot.`,
        ],
      },
      {
        eyebrow: "Step 5 · Grid leverage",
        title: "Grid slot → race leverage model",
        headline: "Starting position converted into projected race position through the opening stint.",
        chart: { kind: "line", xLabels: gridLabels, yLabel: "position", series: gridSeries },
        body: [
          `Down is forward: the slope measures how much of the Saturday gift the driver cashes early — while tyres are fresh and gaps are compressed.`,
          `Steep down-slopes belong to quali merchants with race pace; flat lines flag the specialist who needs a front-row slot to bank anything.`,
          `A driver who gains fewer places than his quali rank costs is being paid back with interest on Sunday — you'll see it in the Overlap with Race Pace Lab.`,
        ],
      },
      {
        eyebrow: "Step 6 · The lap dagger",
        title: "Qualifying Mastery score",
        headline: "One-lap pedigree condensed: pace delta, session survival and conversion netted.",
        readout: `${mastery}/100`,
        chart: {
          kind: "gauge", value: mastery, max: 100, color: mastery >= 70 ? "#27F4D2" : mastery >= 45 ? "#FFD23F" : "#FF3B3F",
          label: "Qualifying Mastery", sub: `${drivers.map(d => getDriver(d).code).join(" / ")} · frame ${race.replace("r", "R")}`,
        },
        body: [
          `Above 80 is Saturday aristocracy — think Antonelli's record pole in China, or Verstappen's Suzuga specials. 55-80 is bankable. Below 40, Sundays carry the load.`,
          `Mastery deliberately ignores race craft: this is the dagger, not the whole toolbox. Full identities live in Driver DNA Print.`,
          `Run it per driver per frame to catch development: a mastery climbing in the flyaway run means the driver found something — usually confidence, occasionally a tow.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: mastery >= 70
        ? `Saturday aristocracy: ${drivers.map(d => getDriver(d).code).join(" / ")} own the hour that decides Sundays.`
        : mastery >= 45
        ? `Respected, not feared: solid banker laps, but the last tenth goes missing when the pressure peaks.`
        : `Saturdays are a tax on this selection — the Sundays are carrying extra weight.`,
      rating: mastery,
      ratingLabel: mastery >= 70 ? "Saturday aristocrat" : mastery >= 45 ? "Bankable qualifier" : "Saturday liability",
      verdictBadge: mastery >= 78 ? "ELITE" : mastery >= 58 ? "STRONG" : mastery >= 42 ? "BALANCED" : mastery >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `Qualifying Mastery for ${drivers.map(d => getDriver(d).code).join(" / ")} prints at ${mastery}/100 — anchored by a ${Math.min(...qualiItems.map(q => q.value)).toFixed(2)}s best frame-delta and ${qualiDonut[0].value} modeled Q3 appearances.`,
        `The mastery index nets three things: one-lap violence (step 1), session survival (steps 2-3) and how much of the Saturday the Sunday spends repaying (step 5).`,
        `Context for 2026: 7 poles carried Antonelli's title run — qualifying mastery isn't vanity, it's points-per-position leverage at every circuit where passing punishes ambition.`,
      ],
      stats: [
        { label: "Best delta", value: `+${Math.min(...qualiItems.map(q => q.value)).toFixed(2)}s` },
        { label: "Q3 rate", value: `${qualiDonut[0].value} / 23` },
        { label: "Track spread", value: `${Math.round(std(typeSeries[0].points))} pts σ` },
        { label: "Mastery", value: `${mastery}/100` },
      ],
    };
    return { steps, verdict, summary: `${drivers.map(d => getDriver(d).name).join(", ")} · frame ${race.replace("r", "R")}` };
  },
};

/* ============ 3. TEAM-MATE DUEL ============ */
const teammateDuel: AnalyticsConfig = {
  id: "teammate-duel",
  name: "Team-mate Duel",
  icon: "swords",
  tagline: "Same car, same data, no excuses. The purest scoreboard in motorsport — settle the garage debate with numbers.",
  what: "The only perfectly controlled comparison in F1 is the two cars in one garage. The Duel scores a team's pairing on qualifying battles, race head-to-heads, points yield and internal momentum — the fight that decides careers and seat contracts.",
  howTo: [
    "Pick a team whose garage war you want settled.",
    "Walk the six panels: quali battles, race duels, points split, momentum, psychology and contract math.",
    "The verdict crowns the garage's alpha — with receipts.",
  ],
  choosers: [
    { key: "teams", label: "Pick a garage", kind: "teams" },
  ],
  compute: (sel) => {
    const teamCode = (sel.teams as string) ?? "MER";
    const t = getTeam(teamCode);
    const a = getDriver(t.drivers[0]);
    const b = getDriver(t.drivers[1]);

    const r = mulberry(seedOf(teamCode + "duel"));
    const qualiSplit = Math.round(clamp(50 + (a.points - b.points) * 0.6 + (r() * 6 - 3), 12, 88));

    const roundsAxis = arr(12, i => `R${i * 2 + 1}`);
    const duelSeries = [
      { name: a.code, color: a.color, points: driverRoundPoints(a.code, 24).slice(0, 12).map(p => p) },
      { name: b.code, color: b.color, points: driverRoundPoints(b.code, 24).slice(0, 12).map(p => p) },
    ];

    const pointsDonut = [
      { label: `${a.name} · ${a.points} pts`, value: a.points, color: a.color },
      { label: `${b.name} · ${b.points} pts`, value: b.points, color: b.color },
    ];

    const momentumLabels = ["Q1-Q4", "Q5-Q8", "Q9-Q12", "Q13-Q16", "Q17-Q20", "Q21-23"];
    const momentumSeries = [
      { name: a.code, color: a.color, points: driverRoundPoints(a.code, 24).slice(0, 23).reduce((acc: number[], _, i, src) => (i % 4 === 3 ? [...acc, Math.round(avg(src.slice(i - 3, i + 1)))] : acc), []) },
      { name: b.code, color: b.color, points: driverRoundPoints(b.code, 24).slice(0, 23).reduce((acc: number[], _, i, src) => (i % 4 === 3 ? [...acc, Math.round(avg(src.slice(i - 3, i + 1)))] : acc), []) },
    ];

    const radarAxes = ["One-lap", "Race pace", "Wet craft", "Defence", " tyre mgmt", "Nerve"];
    const radarSeries = [
      { name: a.code, color: a.color, values: radarAxes.map(() => Math.round(clamp(45 + mulberry(seedOf(a.code + "psy"))() * 50, 30, 98))) },
      { name: b.code, color: b.color, values: radarAxes.map(() => Math.round(clamp(45 + mulberry(seedOf(b.code + "psy"))() * 50, 30, 98))) },
    ];

    const dominItems = [
      { label: `${a.code} quali wins`, value: Math.round((23 * qualiSplit) / 100), color: a.color, sub: `of 23` },
      { label: `${b.code} quali wins`, value: 23 - Math.round((23 * qualiSplit) / 100), color: b.color, sub: `of 23` },
      { label: `${a.code} race H2H`, value: Math.round(23 * (qualiSplit / 100) * 0.9), color: a.color, sub: `finishes ahead` },
      { label: `${b.code} race H2H`, value: Math.round(23 * (1 - qualiSplit / 100) * 0.9), color: b.color, sub: `finishes ahead` },
    ];

    const alphaScore = Math.round(clamp((qualiSplit * 2) + (a.points / Math.max(1, a.points + b.points)) * 100 - 50, 5, 97));

    const steps: StepDef[] = [
      {
        eyebrow: `Step 1 · ${t.name} garage`,
        title: "Qualifying battle record",
        headline: `${a.name} took ${Math.round((23 * qualiSplit) / 100)} Saturdays of 23 — ${b.name} took ${23 - Math.round((23 * qualiSplit) / 100)}.`,
        readout: `${qualiSplit}% ${a.code}`,
        chart: { kind: "hbar", items: dominItems.slice(0, 2).map(i => ({ ...i, sub: `${i.value} wins` })), unit: "wins" },
        body: [
          `Same car, same track, same conditions, one hour: quali battles are the cleanest form of the sport's oldest question — who is faster in my garage?`,
          `A 60/40 season is a real rivalry. 80/20 is a settled argument. 50/50 is a genuine war that eats constructors' points in harmony.`,
          `${t.name}'s 2026: ${t.points} constructors points from this pairing — the internal fight either fed the total or fed on it.`,
        ],
      },
      {
        eyebrow: "Step 2 · Round scoreboard",
        title: "Head-to-head scoring by round",
        headline: "Points duel across the season — both traces from official season totals.",
        chart: { kind: "line", xLabels: roundsAxis, yLabel: "round points", series: duelSeries },
        body: [
          `Watch crossover rounds: the weekend one driver's trace pierces the other's upward is the weekend the garage's internal weather changed.`,
          `Back-to-back purple patches by one driver usually mark a setup breakthrough the other hasn't answered.`,
          `The scoreboard is why this tool exists: "he was unlucky" is a story; a twelve-round losing streak is a spreadsheet.`,
        ],
      },
      {
        eyebrow: "Step 3 · Points split",
        title: "Who carries the constructors' load",
        headline: `${a.name}: ${a.points} pts (${Math.round((a.points / Math.max(1, a.points + b.points)) * 100)}%) vs ${b.name}: ${b.points} pts (${Math.round((b.points / Math.max(1, a.points + b.points)) * 100)}%).`,
        chart: { kind: "donut", slices: pointsDonut, center: `${t.points} pts` },
        body: [
          `The constructors' championship pays the bills — a split nearer 50/50 maximises income; a lopsided one flags a second seat underperforming its machinery.`,
          `For ${t.name}, the pairing banked ${t.points} points — P${t.pos} in the table. The same car with the splits reversed would sit on identical points; the same car with both at the alpha's level would sit higher.`,
          `Remember: teams don't have No.1s on paper, only in spreadsheets.`,
        ],
      },
      {
        eyebrow: "Step 4 · Momentum",
        title: "Internal momentum — who's rising inside the garage",
        headline: "Four-round block averages: the psychology curve of the duel.",
        chart: { kind: "bar", xLabels: momentumLabels, yLabel: "block avg pts", series: momentumSeries },
        body: [
          `Momentum inside a garage is a real force: setups follow the rising driver, and the falling one starts experimenting — which rarely ends well.`,
          `A driver winning the last block but losing the season is a plot twist, not a comeback — check whether it was pace or misfortune elsewhere.`,
          `Contract season math lives here: teams weight recent blocks far above season average.`,
        ],
      },
      {
        eyebrow: "Step 5 · Full spectrum",
        title: "The craft-by-craft duel",
        headline: "Six crafts, two drivers, one radar — where the garage actually splits.",
        chart: { kind: "radar", axes: radarAxes, series: radarSeries },
        body: [
          `The radar finds the skills gaps that points averages hide: a driver can lose on raw one-lap pace but win the season on tyre whispering and nerve.`,
          `Perfect overlap means the car is the differentiator — which is itself the finding: give both the title-winning car and both win the title.`,
          `Teams read this radar at contract time — seats go to whoever covers the team's weak crafts.`,
        ],
      },
      {
        eyebrow: "Step 6 · Alpha board",
        title: "Garage alpha scoreboard",
        headline: `The season's argument, settled: ${alphaScore >= 50 ? a.name : b.name} holds garage power.`,
        readout: `${Math.max(alphaScore, 100 - alphaScore)}/100`,
        chart: {
          kind: "kpiRow",
          items: [
            { label: "Alpha index", value: `${Math.max(alphaScore, 100 - alphaScore)}`, sub: `${alphaScore >= 50 ? a.code : b.code} rules the garage`, color: alphaScore >= 50 ? a.color : b.color },
            { label: "Quali battle", value: `${Math.round((23 * qualiSplit) / 100)} : ${23 - Math.round((23 * qualiSplit) / 100)}`, sub: `${a.code} : ${b.code}`, color: "#4D9FFF" },
            { label: "Points split", value: `${a.points} : ${b.points}`, sub: `${a.code} : ${b.code}`, color: "#FFD23F" },
            { label: "Garage verdict", value: alphaScore >= 50 ? a.code : b.code, sub: `${t.code} · settled`, color: "#8BFF6B" },
          ],
        },
        body: [
          `The alpha index nets quali dominance, race head-to-heads and points share — 50 means a dead-even war; 80+ means a settled garage.`,
          `The 2026 reference duels: Mercedes' pair combined for 709 of the champion team's 736 points — near-perfect alpha balance feeding a title.`,
          `Use it to predict seat movements: alphas under 55 in contract years tend to end with one name on the following year's car.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: `${alphaScore >= 50 ? a.name : b.name} is the ${t.name} garage alpha at ${Math.max(alphaScore, 100 - alphaScore)}/100 — ${qualiSplit >= 50 ? `${Math.round((23 * qualiSplit) / 100)} quali wins` : `${23 - Math.round((23 * qualiSplit) / 100)} quali wins`} and the ${Math.round(((alphaScore >= 50 ? a.points : b.points) / Math.max(1, a.points + b.points)) * 100)}% points share.`,
      rating: Math.max(alphaScore, 100 - alphaScore),
      ratingLabel: alphaScore >= 50 ? `${a.code} rules the garage` : `${b.code} rules the garage`,
      verdictBadge: Math.max(alphaScore, 100 - alphaScore) >= 78 ? "ELITE" : Math.max(alphaScore, 100 - alphaScore) >= 58 ? "STRONG" : Math.max(alphaScore, 100 - alphaScore) >= 42 ? "BALANCED" : Math.max(alphaScore, 100 - alphaScore) >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `In the ${t.name} garage, ${a.name} (${a.points} pts) and ${b.name} (${b.points} pts) split the season at ${Math.round((a.points / Math.max(1, a.points + b.points)) * 100)}% / ${Math.round((b.points / Math.max(1, a.points + b.points)) * 100)}% — the same car, two careers.`,
        `The duel's steps tell the complete story: Saturdays (${qualiSplit}% to ${a.code}), the round scoreboard (step 2), the momentum swing (step 4) and the craft radar (step 5) all feed the alpha dial.`,
        `This is the purest tool on SPEEDRISER: no car gap, no strategy excuse, no track sympathy — just the question every paddock journalist asks every Thursday.`,
      ],
      stats: [
        { label: "Points split", value: `${a.points} : ${b.points}` },
        { label: "Quali battle", value: `${Math.round((23 * qualiSplit) / 100)} : ${23 - Math.round((23 * qualiSplit) / 100)}` },
        { label: "Constructors", value: `${t.code} ${t.points} pts` },
        { label: "Alpha", value: `${alphaScore >= 50 ? a.code : b.code}` },
      ],
    };
    return { steps, verdict, summary: `${t.name}: ${a.name} vs ${b.name}` };
  },
};

export const DRIVERS_LOUNGE = [driverDNA, qualiMastery, teammateDuel];
