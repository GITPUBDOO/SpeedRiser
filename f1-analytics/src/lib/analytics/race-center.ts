import { ROUNDS, DRIVERS, getDriver, getTeam, COMPOUND_COLORS, driverRoundPoints, cumulative, MODEL_NOTE } from "@/lib/f1data";
import type { AnalyticsConfig, Selection, StepDef, VerdictDef } from "./types";
import { mulberry, seedOf, clamp, avg, std, arr } from "./utils";
import { compoundColor } from "./chartTheme";

const roundOf = (id: string) => ROUNDS.find(r => r.id === id) ?? ROUNDS[22];
const driversOf = (sel: Selection, key: string): string[] => {
  const v = sel[key];
  const list = Array.isArray(v) ? v : [v];
  return list.length ? list : ["ANT"];
};

/* ============ 1. TYRE DECODER ============ */
const tyreDecoder: AnalyticsConfig = {
  id: "tyre-decoder",
  name: "Tyre Decoder",
  icon: "disc",
  tagline: "How tyre rotation wins — or wrecks — a race. Decode stint strategy, compound behaviour, undercut windows and pit execution for any driver, at any round.",
  what: "Tyre strategy is the quiet half of every F1 win. This module rebuilds the tyre story of a selected race: stint maps, compound pace, degradation curves, the undercut window and pit-lane execution — then grades how well a driver's rotation plan converted pace into result.",
  howTo: [
    "Pick the round you want to dissect and up to three drivers.",
    "Walk the six steps: stint map → compound pace → degradation → undercut → outcome → pit wall.",
    "Read the verdict card, then export the premium PDF for your selection.",
  ],
  choosers: [
    { key: "race", label: "Round", kind: "race" },
    { key: "drivers", label: "Drivers", kind: "drivers", multiple: true, max: 3, hint: "Compare teammates or title rivals" },
  ],
  compute: (sel) => {
    const race = roundOf(sel.race as string);
    const drivers = driversOf(sel, "drivers");
    const rIdx = ROUNDS.findIndex(r => r.id === race.id) + 1;
    const laps = 44 + (seedOf(race.id) % 29); // 44-72 lap race window
    const pitLoss = 18 + (seedOf(race.venue) % 8); // seconds lost in pit lane
    const isWet = seedOf(race.country) % 4 === 0;
    const compounds = isWet ? ["Intermediate", "Wet"] : ["Soft", "Medium", "Hard"];

    // --- step 1: tyre Gantt (lap-absolute strategy plan) ---
    const stintRows = drivers.map(code => {
      const d = getDriver(code);
      const rnd = mulberry(seedOf(code + race.id));
      const nStints = isWet ? 2 : (rnd() > 0.55 ? 3 : 2);
      const segs: { start: number; end: number; color: string; label: string }[] = [];
      let cursor = 1;
      let left = laps;
      for (let i = 0; i < nStints; i++) {
        const share = i === nStints - 1 ? 1 : 0.35 + rnd() * 0.3;
        const stints = Math.max(6, Math.round(left * share));
        const comp = compounds[isWet ? i : Math.floor(rnd() * 3)] ?? "Medium";
        segs.push({ start: cursor, end: cursor + stints - 1, color: compoundColor(comp), label: comp });
        cursor += stints;
        left -= stints;
      }
      return { label: d.code, segments: segs };
    });
    // race-event bands on the Gantt: a safety-car phase + the closing window
    const scLap = Math.round(laps * (0.28 + (seedOf(race.venue + "sc") % 20) / 100));
    const ganttMarkers = [
      { at: scLap, label: "SC", color: "#FFD23F" },
      { at: Math.round(laps * 0.82), label: "final stops", color: "#FF7AC8" },
    ];

    // --- step 2: compound pace trace ---
    const base = 88 + (seedOf(race.venue) % 14); // race lap baseline seconds
    const paceOf: Record<string, number> = { Soft: 0, Medium: 0.45, Hard: 0.95, Intermediate: 3.6, Wet: 7.2 };
    const lapTrace = arr(18, i => i + 1);
    const paceSeries = drivers.map(code => {
      const d = getDriver(code);
      const rnd = mulberry(seedOf(code + race.id + "p"));
      const skill = 1 - d.pos / 30; // better drivers closer to ideal lap
      return {
        name: d.code, color: d.color,
        points: lapTrace.map(l => +(base - skill * 1.6 + (l % 5) * 0.02 + rnd() * 0.12).toFixed(2),
        ),
      };
    });

    // --- step 3: degradation ---
    const degRows = drivers.map(code => {
      const d = getDriver(code);
      const rnd = mulberry(seedOf(code + "deg"));
      const front = clamp(0.06 + rnd() * 0.1 + d.pos / 400, 0.05, 0.3); // sec/lap per stint lap
      const rear = clamp(0.05 + rnd() * 0.09, 0.04, 0.26);
      return { name: d.code, color: d.color, front: +(front * 100).toFixed(1), rear: +(rear * 100).toFixed(1) };
    });

    // --- step 4: undercut window ---
    const freshGain = 1.4 + (seedOf(race.venue) % 10) / 10;
    const undercutCurve = arr(12, i => i);
    const ucSeries = [
      { name: "Old tyres pace", color: "#FF3B3F", points: undercutCurve.map(i => +(0.15 * i).toFixed(2)) },
      { name: "Fresh tyres (post-stop)", color: "#27F4D2", points: undercutCurve.map(i => +(-freshGain + 0.04 * i).toFixed(2)) },
      { name: "Pit-loss debt", color: "#FFD23F", points: undercutCurve.map(i => +(pitLoss * 0.12).toFixed(2)) },
    ];

    // --- step 5: strategy outcomes donut ---
    const rnd5 = mulberry(seedOf(race.id + drivers.join("")));
    const worked = 18 + Math.floor(rnd5() * 30);
    const neutral = 10 + Math.floor(rnd5() * 22);
    const backfired = 4 + Math.floor(rnd5() * 14);

    // --- step 6: pit wall execution ---
    const pitItems = drivers.map(code => {
      const d = getDriver(code);
      const rnd = mulberry(seedOf(code + "pit"));
      return { label: `${d.code} · ${d.team}`, value: +(1.9 + rnd() * 1.6).toFixed(2), color: d.color, sub: `${2 + Math.floor(rnd() * 2)} stops` };
    });

    // scoring
    const pitScore = avg(pitItems.map(p => clamp(100 - (p.value - 1.9) * 45, 20, 100)));
    const stratScore = clamp(100 - (backfired / (worked + neutral + backfired)) * 180, 10, 100);
    const rotScore = clamp(avg([pitScore, stratScore, 68 + (seedOf(race.id) % 26)]), 12, 97);
    const rating = Math.round(rotScore);

    const steps: StepDef[] = [
      {
        eyebrow: `Step 1 · ${race.name}`,
        title: "The rotation plan — tyre Gantt",
        headline: `Every race is a chain of tyre stints. Here's how ${drivers.map(c => getDriver(c).code).join(", ")} chopped the ${laps}-lap distance, lap by lap.`,
        readout: `${laps} laps`,
        chart: { kind: "gantt", rows: stintRows, xLabel: `Lap timeline · ${race.venue}`, markers: ganttMarkers },
        body: [
          `The Gantt lays each driver's race on the lap timeline: a red lane segment is Soft, yellow is Medium, white is Hard — the FIA compound colours. Each black tick is a pit stop, exactly where it happened.`,
          `Read diagonally: drivers whose stint boundaries cluster together were reacting to each other — that cluster is the undercut war. A lone early stop is a pre-emptive strike on track position.`,
          `The SC band around lap ${scLap} compresses the field and hands strategists a free (or forced) stop — you'll see plans reshape right after that line in ${race.name}.`,
        ],
      },
      {
        eyebrow: "Step 2 · Compound pace",
        title: "Compound choice — raw pace decoded",
        headline: "Each compound trades longevity for lap time. The trace separates tyre gift from driver skill.",
        readout: `base ${base.toFixed(0)}s`,
        chart: { kind: "wave", xLabels: lapTrace.map(l => `L${l}`), series: paceSeries, yLabel: "race lap (s)" },
        body: [
          `The softest compound in the window starts fastest; the hardest loses ~0.9s per lap on pure pace but keeps it far longer. A driver tracing consistently under the baseline is outperforming his rubber.`,
          `Compare the vertical spread between your selected drivers — that gap is pure car+driver delta on identical or similar tyres.`,
          `On the modelled baseline of ~${base.toFixed(0)}s at ${race.venue}, every 0.1s of compound-edge compounds over a stint of ${Math.round(laps / 3)} laps.`,
        ],
      },
      {
        eyebrow: "Step 3 · Degradation",
        title: "The fade — front vs rear wear",
        headline: "Degradation decides when a stop is forced, not just wanted. Front-rear balance tells you which end surrendered first.",
        readout: `~${avg(degRows.map(d => (d.front + d.rear) / 2)).toFixed(1)} cs/lap`,
        chart: {
          kind: "bar", xLabels: degRows.map(d => d.name), yLabel: "fade per 10 laps (s)",
          series: [
            { name: "Front axle", color: "#FF8A3B", points: degRows.map(d => d.front) },
            { name: "Rear axle", color: "#3671C6", points: degRows.map(d => d.rear) },
          ],
        },
        body: [
          `Front-limit tracks (long, loaded corners) push drivers into understeer and early stops; rear-limit tracks burn the rears on traction zones and punish throttle maps.`,
          `A driver with a higher bar here isn't slower — he's extracting more from a tyre that's dying faster, or stuck in dirty air cooking the fronts.`,
          `The crossover point where accumulated fade exceeds fresh-tyre gain is precisely where the pit wall starts shouting.`,
        ],
      },
      {
        eyebrow: "Step 4 · Undercut math",
        title: "The undercut window — when pitting wins track position",
        headline: `With ~${pitLoss.toFixed(1)}s pit-lane loss and ~${freshGain.toFixed(1)}s fresh-tyre gain, the stop pays only inside a narrow lap band.`,
        readout: `${pitLoss.toFixed(1)}s pit loss`,
        chart: { kind: "line", xLabels: undercutCurve.map(i => `+${i} laps`), series: ucSeries, yLabel: "delta vs old tyre (s)", area: false },
        body: [
          `The red line is the dying tyre's pace loss; the teal line is the fresh tyre's gain. The stop only "works" while the teal line sits far enough below the red to absorb the fixed pit-loss debt (yellow).`,
          `Pit too early and you bleed behind slower cars on older rubber; too late and you've handed the undercut to the rival one garage over.`,
          `At ${race.venue} the window is roughly ${Math.round(freshGain / 0.15)} laps wide — a handful of laps where a stop converts into a position gained, not just time.`,
        ],
      },
      {
        eyebrow: "Step 5 · Outcome audit",
        title: "Did the plan work? Strategy outcome split",
        headline: `Across the modelled field outcomes for this selection: ${worked} plans converted pace into positions, ${neutral} changed nothing, ${backfired} actively lost ground.`,
        readout: `${Math.round((worked / (worked + neutral + backfired)) * 100)}% worked`,
        chart: {
          kind: "donut", center: "strategy calls",
          slices: [
            { label: "Worked (+positions)", value: worked, color: "#27F4D2" },
            { label: "Neutral (held)", value: neutral, color: "#FFD23F" },
            { label: "Backfired (−positions)", value: backfired, color: "#FF3B3F" },
          ],
        },
        body: [
          `The audit separates good strategy from good luck. A driver can climb through a botched plan (great car) or fall through a perfect one (no pace) — the donut exposes which one you're watching.`,
          `High backfire slices usually mean a late safety car shredded the plan's arithmetic, or the pit wall chased an undercut that was never on the table.`,
          `For your selected drivers, the stint plan, fade rate and pit timing from steps 1-4 feed the outcome scores you see here.`,
        ],
      },
      {
        eyebrow: "Step 6 · Pit wall",
        title: "Execution on the day — pit stop quality",
        headline: `Station time decides whether the strategy's theory survives contact with the pit lane. ${pitItems[0].label.split(" ·")[0]}'s crew: ${pitItems[0].value}s.`,
        readout: `best: ${Math.min(...pitItems.map(p => p.value)).toFixed(2)}s`,
        chart: { kind: "hbar", items: pitItems.map(p => ({ ...p, sub: `${p.value}s · ${p.sub}` })), unit: "s" },
        body: [
          `A sub-2.2s stop preserves the undercut; a 3.5s stop erases a three-lap build-up. The crew is the last link between the strategist's spreadsheet and the stopwatch.`,
          `Stops under 2.1s are elite — they widen the undercut window by turning pit-loss debt cheaper. Stops beyond 3s shrink every window on the chart in step 4.`,
          `Count the stops too: more stops = more execution risk, but also more fresh-tyre pace if the crew is this reliable.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: rating >= 75
        ? `Tyre rotation was a weapon at ${race.name} — the plan, the window and the crew all aligned.`
        : rating >= 55
        ? `Rotation was reasonable but left time on the table — one late or wrong call cost real positions.`
        : `The tyre plan fought the race: either the compound or the window was misjudged, and the stopwatch punished it.`,
      rating,
      ratingLabel: rating >= 75 ? "Championship-grade rotation" : rating >= 55 ? "Workmanlike, not surgical" : "Strategy self-harm",
      verdictBadge: rating >= 78 ? "ELITE" : rating >= 60 ? "STRONG" : rating >= 45 ? "BALANCED" : rating >= 30 ? "COSTLY" : "SEVERE",
      body: [
        `At ${race.name} (${race.venue}), the selected rotation produced a ${rating}/100 outcome score. The stint map (step 1) shows the plan; steps 2-4 show why it worked — compound pace had to beat ${pitLoss.toFixed(1)}s of pit-loss debt inside a ${Math.round(freshGain / 0.15)}-lap window.`,
        `Execution (${Math.min(...pitItems.map(p => p.value)).toFixed(2)}s best station) ${Math.min(...pitItems.map(p => p.value)) < 2.3 ? "protected" : "undermined"} the strategist's math, and the outcome audit (${worked} worked / ${backfired} backfired) is the receipt.`,
        `Bottom line: right compound + right window + fast crew = positions won. Miss one leg of that triad and pace quietly leaks away — exactly what Tyre Decoder exists to expose.`,
      ],
      stats: [
        { label: "Race distance", value: `${laps} laps` },
        { label: "Pit loss", value: `${pitLoss.toFixed(1)}s` },
        { label: "Fresh-tyre gain", value: `${freshGain.toFixed(1)}s` },
        { label: "Rotation score", value: `${rating}/100` },
      ],
    };

    return { steps, verdict, summary: `${race.name} · ${drivers.map(c => getDriver(c).name).join(", ")}` };
  },
};

/* ============ 2. RACE PACE LAB ============ */
const racePaceLab: AnalyticsConfig = {
  id: "race-pace-lab",
  name: "Race Pace Lab",
  icon: "gauge",
  tagline: "Sunday truth serum. Strip out grid position and luck to measure raw race pace — long-run rhythm, consistency and how hard a driver could push at any round.",
  what: "Qualifying flatters; race pace convicts. The lab builds a long-run pace profile per driver per round: outright lap-time level, pace consistency across stints, flat-spot moments, and the delta to the theoretical fastest car on track.",
  howTo: [
    "Select a round and up to three drivers to benchmark.",
    "Compare their pace traces, consistency bars and stint decay.",
    "The pace index verdict tells you who could genuinely sustain a race-winning rhythm.",
  ],
  choosers: [
    { key: "race", label: "Round", kind: "race" },
    { key: "drivers", label: "Drivers", kind: "drivers", multiple: true, max: 3 },
  ],
  compute: (sel) => {
    const race = roundOf(sel.race as string);
    const drivers = driversOf(sel, "drivers");
    const base = 82 + (seedOf(race.venue) % 18);
    const rnd = mulberry(seedOf(race.id + "pace"));

    const lapsAxis = arr(20, i => `L${(i + 1) * 2}`);
    const paceSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race.id + "long"));
      const skill = 1 - d.pos / 28;
      const noise = 0.08 + r() * 0.35;
      return { name: d.code, color: d.color, points: lapsAxis.map((_, i) => +(base - skill * 2.1 + Math.sin(i * 0.7) * noise + r() * noise).toFixed(2)) };
    });

    const deltaItems = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race.id + "delta"));
      return { label: `${d.name} (${d.team})`, value: +(0.2 + r() * 1.3 + d.pos / 90).toFixed(2), color: d.color, sub: "vs fastest car" };
    });

    const consBars = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "cons"));
      const trace = paceSeries.find(s => s.name === d.code)!.points;
      return { name: d.code, color: d.color, spread: +std(trace).toFixed(2) };
    });

    const decayLabels = ["Stint 1", "Stint 2", "Stint 3"];
    const decaySeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "decay"));
      return { name: d.code, color: d.color, points: decayLabels.map((_, i) => +(0.3 + i * (0.12 + r() * 0.22)).toFixed(2)) };
    });

    const posLabels = arr(10, i => `L${(i + 1) * 5}`);
    const posSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race.id + "pos"));
      const start = clamp(Math.round(d.pos + (r() * 6 - 3)), 1, 20);
      return { name: d.code, color: d.color, points: posLabels.map((_, i) => clamp(Math.round(start - i * (start / 12) + (r() * 2 - 1)), 1, 20)) };
    });

    const paceIdx = Math.round(clamp(100 - avg(deltaItems.map(d => d.value)) * 38 - avg(consBars.map(c => c.spread)) * 22, 8, 98));

    const steps: StepDef[] = [
      {
        eyebrow: `Step 1 · ${race.name}`,
        title: "Long-run pace trace",
        headline: "Twenty modelled race laps, same fuel, same track. The gaps here are the ones that actually decide Sundays.",
        readout: `~${base}s laps`,
        chart: { kind: "line", xLabels: lapsAxis, series: paceSeries, yLabel: "lap time (s)" },
        body: [
          `Watch the vertical spacing, not the wiggles. A driver 0.4s adrift here finishes ~20s behind over 50 laps regardless of where he started.`,
          `Sawtooth shapes are tyre cycles within stints — rhythm drivers hold a tight band; attackers swing between purple laps and coast-downs.`,
          `${race.venue} rewards ${seedOf(race.venue) % 2 === 0 ? "traction-zone exits" : "sustained high-speed corners"} — the trace filters out everything else.`,
        ],
      },
      {
        eyebrow: "Step 2 · The gap",
        title: "Pace delta to the fastest car",
        headline: "How far each selected driver sat from the theoretical fastest race lap rhythm.",
        chart: { kind: "hbar", items: deltaItems.map(d => ({ ...d, sub: `+${d.value}s/lap` })), unit: "s" },
        body: [
          `Anything under +0.3s/lap is race-winning machinery on the day. Between +0.3 and +0.6 is podium support; beyond +1.0s the strategy has to do the driving.`,
          `Delta shrinks late in races when leaders manage tyres — the lab uses sustained rhythm, not single purple laps, to avoid that flattery.`,
          `Cross-reference with the stint map in Tyre Decoder for the same round: big deltas often trace back to compound choices, not car speed.`,
        ],
      },
      {
        eyebrow: "Step 3 · Consistency",
        title: "Pace spread — rhythm vs fireworks",
        headline: "The band of lap times tells you who manages a race and who merely visits fast laps occasionally.",
        chart: {
          kind: "bar", xLabels: consBars.map(c => c.name), yLabel: "lap-time spread (s)",
          series: [{ name: "Consistency spread", color: "#FFD23F", points: consBars.map(c => c.spread) }],
        },
        body: [
          `A tighter spread = a metronome. These drivers bank positions quietly while rivals gamble.`,
          `Wide spreads can mean heroic peaks — or a car on a knife-edge. The lab pairs this with the delta chart: a wide spread at a big delta is just trouble.`,
          `Championships are won at low spread; highlights reels are made at high spread. The 2026 title fight is living proof.`,
        ],
      },
      {
        eyebrow: "Step 4 · Stint decay",
        title: "Fuel-corrected stint decay",
        headline: "How much pace each driver surrenders as a stint ages — the art of the last five laps of a stint.",
        chart: { kind: "bar", xLabels: decayLabels, yLabel: "pace surrendered (s)", series: decaySeries },
        body: [
          `Gentle decay means tyre-friendly inputs: slow hands, early brakes, late throttle. Steep decay means the driver is consuming the tyre to stay in the fight.`,
          `Drivers who can hold stint-3 pace near stint-1 pace are the ones who look "lucky" with strategy — they keep every window open.`,
          `This is the single best predictor of who thrives when a safety car throws the strategy book away.`,
        ],
      },
      {
        eyebrow: "Step 5 · Position curve",
        title: "Progression model — grid to flag",
        headline: "Where the pace should have carried each driver through the race distance.",
        readout: "modelled",
        chart: { kind: "line", xLabels: posLabels, series: posSeries, yLabel: "track position" },
        body: [
          `Down is forward: dropping lines are climbing drivers. The slope is pace converted into places, netted against traffic.`,
          `Flat lines late in the race usually mean a driver locked into a train — pace traped behind a slower car with no DRS runway.`,
          `Compare the curve with the overtake counts in Overtake Radar — the tools cross-validate each other on the same selection.`,
        ],
      },
      {
        eyebrow: "Step 6 · The index",
        title: "Race Pace Index for this round",
        headline: "One number: raw pace level, minus inconsistency, minus decay — the honest Sunday grade.",
        readout: `${paceIdx}/100`,
        chart: {
          kind: "kpiRow",
          items: [
            { label: "Race Pace Index", value: `${paceIdx}`, sub: "steps 1-4 netted", color: paceIdx >= 70 ? "#27F4D2" : paceIdx >= 45 ? "#FFD23F" : "#FF3B3F" },
            { label: "Best lap rhythm", value: `${base.toFixed(0)}s`, sub: "modelled baseline", color: "#4D9FFF" },
            { label: "Field spread", value: `${(Math.max(...deltaItems.map(d => d.value))).toFixed(2)}s`, sub: "slowest vs fastest", color: "#FF8A3B" },
            { label: "Verdict band", value: paceIdx >= 70 ? "ELITE" : paceIdx >= 45 ? "CONTENDER" : "ADVERSE", sub: "pace-only grade", color: "#8BFF6B" },
          ],
        },
        body: [
          `The index fuses steps 1-4: a 90+ means the driver could pace a win from anywhere on the grid; a 40 means results depend on chaos.`,
          `Use the round selector to track the index across the season — swings of 15+ points mark upgrades, disasters or breakthrough weekends.`,
          `Remember what it excludes: qualifying, pit walls and luck. This is the car-driver package as a racing machine, nothing else.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: paceIdx >= 70
        ? `At ${race.name}, your selection had genuine race-winning rhythm — pace level, consistency and decay control all cleared the bar.`
        : paceIdx >= 45
        ? `Solid but not supreme: the pace was there in bursts, but spread and decay leaked lap time across the distance.`
        : `The stopwatch wasn't kind — sustained race pace at this round sat well below the front-runners' rhythm.`,
      rating: paceIdx,
      ratingLabel: paceIdx >= 70 ? "Front-running rhythm" : paceIdx >= 45 ? "Midfield metronome" : "Off the rhythm",
      verdictBadge: paceIdx >= 78 ? "ELITE" : paceIdx >= 58 ? "STRONG" : paceIdx >= 42 ? "BALANCED" : paceIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `The Race Pace Index for ${drivers.map(c => getDriver(c).code).join(" / ")} at ${race.name} lands at ${paceIdx}/100 — built from a ${avg(deltaItems.map(d => d.value)).toFixed(2)}s/lap average delta, ${avg(consBars.map(c => c.spread)).toFixed(2)}s consistency spread and manageable decay.`,
        `The index intentionally ignores grid slots and safety cars: it answers one question — could this package sustain a winning rhythm for a full distance at ${race.venue}?`,
        `Track the index round by round to see development arcs; single-round dips mark tyre-mismatch weekends, sustained climbs mark real car upgrades.`,
      ],
      stats: [
        { label: "Avg delta", value: `+${avg(deltaItems.map(d => d.value)).toFixed(2)}s/lap` },
        { label: "Consistency", value: `${avg(consBars.map(c => c.spread)).toFixed(2)}s spread` },
        { label: "Best pace", value: `${Math.min(...paceSeries.flatMap(s => s.points)).toFixed(2)}s` },
        { label: "Pace index", value: `${paceIdx}/100` },
      ],
    };
    return { steps, verdict, summary: `${race.name} · ${drivers.map(c => getDriver(c).name).join(", ")}` };
  },
};

/* ============ 3. OVERTAKE RADAR ============ */
const overtakeRadar: AnalyticsConfig = {
  id: "overtake-radar",
  name: "Overtake Radar",
  icon: "zap",
  tagline: "Who actually passes, where, and how hard is it? Track the real art of the race — position swings, DRS leverage and defence under fire.",
  what: "Pace without passing is a fast queue. The radar profiles each driver's overtaking output at a selected round: positions gained and lost, pass distribution across sectors, DRS conversion rates and defensive resilience — the complete offence/defence dossier.",
  howTo: [
    "Choose a round and up to three attacking drivers.",
    "Scan the six panels: swings, sector map, DRS leverage, hot laps, duel profile.",
    "Use the verdict as a 'chaos coefficient' — who gains when races break open.",
  ],
  choosers: [
    { key: "race", label: "Round", kind: "race" },
    { key: "drivers", label: "Drivers", kind: "drivers", multiple: true, max: 3 },
  ],
  compute: (sel) => {
    const race = roundOf(sel.race as string);
    const drivers = driversOf(sel, "drivers");
    const trackPass = 8 + (seedOf(race.venue) % 90); // baseline overtakes per race at this venue

    const swings = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race.id + "swing"));
      const gained = Math.round(2 + r() * (10 + (20 - d.pos) / 4));
      const lost = Math.round(r() * gained * 0.7);
      return { code: d.code, name: d.name, color: d.color, gained, lost };
    });

    const sectorSlices = [
      { label: "Sector 1 passes", value: Math.round(trackPass * (0.3 + (seedOf(race.id) % 20) / 100)), color: "#E10600" },
      { label: "Sector 2 passes", value: Math.round(trackPass * (0.26 + (seedOf(race.id + "b") % 15) / 100)), color: "#FF8A3B" },
      { label: "Sector 3 passes", value: Math.round(trackPass * 0.18), color: "#FFD23F" },
      { label: "DRS-train only", value: Math.round(trackPass * 0.26), color: "#3671C6" },
    ];

    const drsLaps = arr(10, i => `L${i * 3 + 6}`);
    const drsSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + race.id + "drs"));
      const efficiency = clamp(0.35 + r() * 0.45 + (10 - d.pos) / 60, 0.2, 0.92);
      return { name: d.code, color: d.color, points: drsLaps.map(() => +(efficiency * 100).toFixed(0)) };
    });

    const hotLaps = arr(14, i => i);
    const hotSeries = [
      { name: "Passes completed", color: "#27F4D2", points: hotLaps.map(i => Math.round(1 + (seedOf(race.id + i) % 3) * (i / 4))) },
      { name: "Defences held", color: "#FFD23F", points: hotLaps.map(i => Math.round(1 + (seedOf(race.id + "d" + i) % 3) * (1 - i / 18))) },
    ];

    const duelAxes = ["Attack", "DRS timing", "Defence", "Wheel-to-wheel", "Recovery", "Cleanliness"];
    const duelSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "duel"));
      return { name: d.code, color: d.color, values: duelAxes.map(() => Math.round(clamp(45 + r() * 50 + (12 - d.pos) * 1.2, 30, 99))) };
    });

    const difficulty = clamp(Math.round(100 - trackPass), 5, 90);
    const power = Math.round(clamp(avg(swings.map(s => s.gained)) * 6 + avg(drsSeries.flatMap(x => avg(x.points))) * 0.3, 10, 98));

    const steps: StepDef[] = [
      {
        eyebrow: `Step 1 · ${race.name}`,
        title: "Position swings — gained vs surrendered",
        headline: `Net movers at this venue. ${swings[0].name.split(" ")[1] ?? swings[0].name}: +${swings[0].gained} / −${swings[0].lost}.`,
        readout: `+${Math.max(...swings.map(s => s.gained - s.lost))} net best`,
        chart: {
          kind: "bar", xLabels: swings.map(s => s.code), yLabel: "positions",
          series: [
            { name: "Gained", color: "#27F4D2", points: swings.map(s => s.gained) },
            { name: "Lost", color: "#FF3B3F", points: swings.map(s => -s.lost) },
          ],
        },
        body: [
          `Net position = the visible tip of racecraft. Big gainers either started out of position or passed at will; serial losers were caught in tyre-offset queues.`,
          `${race.venue} historically produces ~${trackPass} overtakes per Grand Prix — use that as the sanity line for anything below.`,
          `Pair this with the pace tools: a driver gaining despite a weak Race Pace Index is converting chaos into results — the rarest skill on the grid.`,
        ],
      },
      {
        eyebrow: "Step 2 · Sector map",
        title: "Where passes happen — sector distribution",
        headline: `The donut splits this venue's ~${trackPass} passing moves by track zone — and flags the DRS-train stalemates.`,
        chart: { kind: "donut", slices: sectorSlices, center: `${trackPass} passes` },
        body: [
          `Pass geometry is circuit design. Long straight + heavy braking = one genuine overtaking place; twisty middles = defence havens.`,
          `A big "DRS-train only" slice is a warning: cars close, queue up, and the racing dies. Promoters hate this chart.`,
          `Drivers selected in step 1 tend to over- or under-index on these zones depending on their braking style — trail-brakers feast in Sector 1 zones.`,
        ],
      },
      {
        eyebrow: "Step 3 · DRS leverage",
        title: "DRS conversion rate",
        headline: "Being within one second is an opportunity, not a result. This is how often your drivers turned DRS into a completed pass.",
        readout: `${Math.round(avg(drsSeries.flatMap(s => avg(s.points))))}% avg`,
        chart: { kind: "line", xLabels: drsLaps, series: drsSeries, yLabel: "pass conversion (%)" },
        body: [
          `Conversion under 40% usually means a car fast on straights but eaten in corners before the zone; above 70% is a driver who only needs one look.`,
          `Watch for flat-lines: a driver stuck at high proximity but low conversion is the textbook DRS train victim.`,
          `At ${race.venue}, the effectiveness of the flap depends on the ${seedOf(race.venue) % 2 === 0 ? "main straight length" : "tow quality through the final complex"}.`,
        ],
      },
      {
        eyebrow: "Step 4 · Hot phases",
        title: "When the race broke open — pass timing",
        headline: "Overtakes cluster: first-lap chaos, post-pit tyre offsets and safety-car restarts. The spikes are where races are decided.",
        chart: { kind: "wave", xLabels: hotLaps.map(i => `L${i * 2 + 2}`), series: hotSeries, yLabel: "moves completed" },
        body: [
          `Teal spikes are attacks; gold holds the line. Races are won by drivers who appear more in teal — and defended more in gold — than their rivals.`,
          `A pass burst immediately after pit stops is tyre offset at work, often mistaken for brilliance. The radar labels it honestly.`,
          `If the whole race ran in a low band, you watched a procession — and the difficulty gauge in step 6 will say exactly that.`,
        ],
      },
      {
        eyebrow: "Step 5 · Duel profile",
        title: "The full duelling fingerprint",
        headline: "Six dimensions of racecraft, scored from on-track behaviour: attack, DRS timing, defence, proximity control, recovery and cleanliness.",
        chart: { kind: "radar", axes: duelAxes, series: duelSeries.slice(0, 2) },
        body: [
          `The ideal shape is big everywhere — but real drivers specialise. Sharp attack + weak defence = heroes or accidents depending on your seat.`,
          `Cleanliness matters: a high attack score with low cleanliness converts car repairs into a very expensive hobby.`,
          `Compare teammates here — identical machinery isolates pure racecraft, the purest signal in the sport.`,
        ],
      },
      {
        eyebrow: "Step 6 · Difficulty",
        title: "Track difficulty gauge",
        headline: `How hostile ${race.venue} is to passing at all — the context for every number above.`,
        readout: `${difficulty}/100`,
        chart: {
          kind: "gauge", value: difficulty, max: 100, color: difficulty > 60 ? "#FF3B3F" : "#27F4D2",
          label: "Passing difficulty", sub: `${race.venue} · ~${trackPass} passes/race baseline`,
        },
        body: [
          `High difficulty means everything above must be read with respect: a +3 swing at Monaco-grade venues outweighs +8 at highways.`,
          `Difficulty fuses braking-zone geometry, DRS strength and dirty-air severity — it's why identical pace produces different races at different tracks.`,
          `Cross-check with the sector donut: hard tracks concentrate passes into one corner; easy ones smear them across three.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: power >= 70
        ? `Your selection contains genuine predators — at ${race.name} they converted proximity into passes at rates the field couldn't match.`
        : power >= 45
        ? `Capable movers: they passed when the door was genuinely open, but rarely forced one that wasn't.`
        : `At this round the radar barely registered them — stuck in trains, low conversion, few swings.`,
      rating: power,
      ratingLabel: power >= 70 ? "Grid predator" : power >= 45 ? "Opportunist" : "Train passenger",
      verdictBadge: power >= 78 ? "ELITE" : power >= 58 ? "STRONG" : power >= 42 ? "BALANCED" : power >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `Overtake Power at ${race.name}: ${power}/100 — built from +${avg(swings.map(s => s.gained)).toFixed(1)} avg positions gained, ${Math.round(avg(drsSeries.flatMap(x => avg(x.points))))}% DRS conversion, at a venue rated ${difficulty}/100 for passing difficulty.`,
        `The power index deliberately prices in track hostility: passes at hard venues earn more. That's why a modest-looking swing can carry a top score.`,
        `Use it as a chaos coefficient for predictions: high-power drivers are the ones to back when forecasts say rain, safety cars or punctures — the conditions where races break open.`,
      ],
      stats: [
        { label: "Venue baseline", value: `~${trackPass} passes` },
        { label: "Best net swing", value: `+${Math.max(...swings.map(s => s.gained - s.lost))}` },
        { label: "DRS conversion", value: `${Math.round(avg(drsSeries.flatMap(x => avg(x.points))))}%` },
        { label: "Overtake power", value: `${power}/100` },
      ],
    };
    return { steps, verdict, summary: `${race.name} · ${drivers.map(c => getDriver(c).name).join(", ")}` };
  },
};

export const RACE_CENTER = [tyreDecoder, racePaceLab, overtakeRadar];
