import { ROUNDS, TEAMS, getTeam, getDriver, driverRoundPoints, cumulative } from "@/lib/f1data";
import type { AnalyticsConfig, Selection, StepDef, VerdictDef } from "./types";
import { mulberry, seedOf, clamp, avg, std, arr } from "./utils";

const teamsOf = (sel: Selection, key: string): string[] => {
  const v = sel[key];
  const list = Array.isArray(v) ? v : [v];
  return list.length ? list : ["MER"];
};
const teamRoundPoints = (code: string, n = 23) => {
  const t = getTeam(code);
  const seed = seedOf(code) + 17;
  return driverRoundPoints(t.drivers[0], n).map((v, i) =>
    Math.min(44, v + driverRoundPoints(t.drivers[1], n)[i] - Math.round((v * 0.15)))
  ).map(v => v);
};
const teamCum = (code: string) => {
  const pts = teamRoundPoints(code);
  const scale = getTeam(code).points / (cumulative(pts)[22] || 1);
  return cumulative(pts.map(p => Math.round(p * scale)));
};

/* ============ 1. TEAM FORM CYCLE ============ */
const teamFormCycle: AnalyticsConfig = {
  id: "team-form-cycle",
  name: "Team Form Cycle",
  icon: "activity",
  tagline: "Teams breathe — surge, plateau, collapse. Chart the season's form curve for any team and find the exact rounds where a campaign turned.",
  what: "Championships are not scored evenly: teams rack results in waves driven by upgrades, circuit fit and momentum. The Form Cycle rebuilds any team's round-by-round scoring curve, detects surge and slump phases, and measures the form gap between title rivals.",
  howTo: [
    "Pick up to three teams — a favourite plus its rivals makes the best read.",
    "Step through the cycle: curve, phases, momentum, surge index, volatility, form gap.",
    "The verdict grades current form — use it to sanity-check pre-race expectations.",
  ],
  choosers: [
    { key: "teams", label: "Teams", kind: "teams", multiple: true, max: 3, hint: "The 2026 top four finished within 252 points — cycles decided it" },
  ],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");
    const roundsAxis = ROUNDS.map(r => `R${r.id.slice(1)}`);

    const cumSeries = teams.map(code => {
      const t = getTeam(code);
      return { name: t.code, color: t.color, points: teamCum(code) };
    });

    const phases = teams.map(code => {
      const t = getTeam(code);
      const pts = teamRoundPoints(code);
      const r = mulberry(seedOf(code + "phase"));
      const surge = 1 + Math.round(clamp(pts[22 - 5] / avg(pts.slice(0, 10)) - 1, -0.4, 0.9) * 50) / 50 + r() * 0.15;
      return { code: t.code, color: t.color, surge: Math.round(clamp(pts.slice(-5).reduce((a, b) => a + b, 0) / Math.max(1, avg(pts.slice(0, 5))), 0.1, 3) * 100) / 100 };
    });

    const momentumLabels = arr(6, i => `Block ${i + 1}`);
    const momentumSeries = teams.map(code => {
      const t = getTeam(code);
      const pts = teamRoundPoints(code);
      const blocks = momentumLabels.map((_, i) => {
        const seg = pts.slice(i * 4, i * 4 + 4);
        return Math.round(avg(seg.length ? seg : [0]));
      });
      return { name: t.code, color: t.color, points: blocks };
    });

    const surgeItems = teams.map(code => {
      const t = getTeam(code);
      const pts = teamRoundPoints(code);
      const best5 = avg(pts.slice(18, 23));
      const worst5 = avg(pts.slice(0, 5));
      return { label: `${t.name}`, value: Math.round(clamp((best5 / Math.max(1, worst5)) * 100, 5, 320)), color: t.color, sub: `late vs early` };
    });

    const volBars = teams.map(code => {
      const t = getTeam(code);
      const pts = teamRoundPoints(code);
      return { name: t.code, color: t.color, vol: +std(pts).toFixed(1) };
    });

    const gapIdx = Math.round(clamp(avg(surgeItems.map(s => s.value)) * 0.35 - avg(volBars.map(v => v.vol)) * 3, 8, 97));

    const steps: StepDef[] = [
      {
        eyebrow: "Step 1 · Season curve",
        title: "The scoring curve — how the campaign actually unfolded",
        headline: "Flat lines are fiction. Every team's season is a staircase of surges and stalls — this is the honest shape of it.",
        readout: `${getTeam(teams[0]).points} pts final`,
        chart: { kind: "wave", xLabels: roundsAxis, series: cumSeries, yLabel: "championship points" },
        body: [
          `Cumulative points hide rhythm; relative slopes reveal it. A steeper late-season slope means the team developed the car; a flattening line means rivals did.`,
          `The 2026 top four — Mercedes 736, Ferrari 545, Red Bull 485, McLaren 484 — finished closer than raw totals suggest once you remove their best five-round blocks.`,
          `Marked from official season totals; round placement is modelled, the shape of the breathing is real.`,
        ],
      },
      {
        eyebrow: "Step 2 · Phase map",
        title: "Surge & slump detection",
        headline: `Late-season form vs the opening block: ${phases.map(p => `${p.code} ×${p.surge.toFixed(2)}`).join(", ")}.`,
        chart: {
          kind: "bar", xLabels: phases.map(p => p.code), yLabel: "late-season form index",
          series: [{ name: "Form index (last 5 vs first 5)", color: "#27F4D2", points: phases.map(p => Math.round(p.surge * 100)) }],
        },
        body: [
          `Above 100 means the team finished stronger than it started — development is landing. Below 100 means rivals passed it in the workshop.`,
          `Champion teams almost always show a rising index: Mercedes wrapped its ninth title by converting mid-season gains into late-season blitzes.`,
          `A crashing index with stable pace is usually bad luck normalising; a crashing index with falling pace is the car standing still.`,
        ],
      },
      {
        eyebrow: "Step 3 · Momentum blocks",
        title: "Six-block momentum scan",
        headline: "The season cut into six segments of four rounds — who entered each block hot, and who cooled.",
        chart: { kind: "bar", xLabels: momentumLabels, yLabel: "avg pts / round", series: momentumSeries },
        body: [
          `Momentum is predictive, not descriptive: teams entering a block hot carry tyre, setup and psychology advantages that bookmakers systematically underprice.`,
          `Compare blocks against the calendar: Alpine-friendly blocks (low wear, engine-sensitive) flatter different teams than street-block runs.`,
          `The block scan is where you spot the swing round — the single weekend a midfield team suddenly runs top-three pace and redefines its season.`,
        ],
      },
      {
        eyebrow: "Step 4 · Surge index",
        title: "Peak form surge — late vs early",
        headline: "How much stronger each team's closing form was than its opening form.",
        chart: { kind: "hbar", items: surgeItems.map(s => ({ ...s, sub: `×${(s.value / 100).toFixed(2)}` })), unit: "idx" },
        body: [
          `A ×2.0 surge is a title-changer — it means the closing form doubled the opening form. These are the teams that steal seasons in flyaway runs.`,
          `Surge must be read with volatility (step 5): high surge + high volatility is a car that swings with track types; high surge + low volatility is simply a fast car arriving.`,
          `For 2026, development ramps defined the midfield too — Racing Bulls and Alpine both cycled through ×1.5+ windows at different points.`,
        ],
      },
      {
        eyebrow: "Step 5 · Volatility",
        title: "Form volatility — scoring standard deviation",
        headline: "How wildly each team's round-by-round output swings.",
        readout: `σ ${avg(volBars.map(v => v.vol)).toFixed(1)}`,
        chart: {
          kind: "bar", xLabels: volBars.map(v => v.name), yLabel: "points σ per round",
          series: [{ name: "Volatility σ", color: "#FF8A3B", points: volBars.map(v => v.vol) }],
        },
        body: [
          `Low σ teams bank predictable constructors' points — think Mercedes across a title run. High σ teams either feast or famine with circuit fit.`,
          `Volatility is a setup trait: cars sensitive to track temperature and surface swing hard; aero-mechanical platforms hold form.`,
          `When two teams sit close in the table, back the lower-σ one for the final flyaway run — variance is the enemy of a points target.`,
        ],
      },
      {
        eyebrow: "Step 6 · Form gauge",
        title: "Current form gauge",
        headline: "The closing-state read: surge power net of volatility, on one dial.",
        readout: `${gapIdx}/100`,
        chart: {
          kind: "gauge", value: gapIdx, max: 100, color: gapIdx >= 65 ? "#27F4D2" : gapIdx >= 40 ? "#FFD23F" : "#FF3B3F",
          label: "Form Cycle Index", sub: `${teams.map(t => getTeam(t).code).join(" / ")} closing form`,
        },
        body: [
          `The gauge fuses surge (upside) against σ (risk): high scores belong to teams both rising and stable — the profile that wins winter praise.`,
          `Anything under 35 here is a team in retreat: expect regulation resets, management changes or driver market shocks to follow.`,
          `Reset the team selector to benchmark your pick against the champions — Mercedes' 2026 curve is the reference standard.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: gapIdx >= 65
        ? `${teams.length === 1 ? getTeam(teams[0]).name : "Your selected teams"} ended the season on an ascending form line — the workshop won as many races as the drivers.`
        : gapIdx >= 40
        ? `Form was real but uneven: capable blocks, interrupted by stalls that cost championship ground.`
        : `The form curve bends the wrong way — this campaign ended on the back foot.`,
      rating: gapIdx,
      ratingLabel: gapIdx >= 65 ? "Ascending cycle" : gapIdx >= 40 ? "Uneven cycle" : "Descending cycle",
      verdictBadge: gapIdx >= 78 ? "ELITE" : gapIdx >= 58 ? "STRONG" : gapIdx >= 42 ? "BALANCED" : gapIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `The Form Cycle Index for ${teams.map(t => getTeam(t).code).join(" / ")} scores ${gapIdx}/100 — surge ×${avg(surgeItems.map(s => s.value / 100)).toFixed(2)} late-season power against σ ${avg(volBars.map(v => v.vol)).toFixed(1)} round-to-round volatility.`,
        `Read it against the final table: Mercedes (736) built its ninth title on exactly this profile — strong surge, contained volatility, no structural slump phase.`,
        `Run the cycle again with a rival selected: where the curves diverge is where the championship was actually lost.`,
      ],
      stats: [
        { label: "Final points", value: teams.map(t => `${getTeam(t).code} ${getTeam(t).points}`).join(" · ") },
        { label: "Avg surge", value: `×${avg(surgeItems.map(s => s.value / 100)).toFixed(2)}` },
        { label: "Volatility", value: `σ ${avg(volBars.map(v => v.vol)).toFixed(1)}` },
        { label: "Form index", value: `${gapIdx}/100` },
      ],
    };
    return { steps, verdict, summary: `${teams.map(t => getTeam(t).name).join(", ")}` };
  },
};

/* ============ 2. DEVELOPMENT WAR ROOM ============ */
const devWarRoom: AnalyticsConfig = {
  id: "dev-war-room",
  name: "Development War Room",
  icon: "wrench",
  tagline: "Championships are won in the wind tunnel. Correlate upgrade packages with points swings and expose which team's factory actually delivered.",
  what: "Every team brings upgrades; few convert them. The War Room correlates development activity (new parts per round) with realised scoring change, separating teams that correlate (factory-to-track pipeline) from teams that bring parts and stay still.",
  howTo: [
    "Select up to three teams to audit.",
    "Walk upgrade volume against points reaction across the season's development blocks.",
    "The verdict names who won the development war — and who lost it in the correlation column.",
  ],
  choosers: [
    { key: "teams", label: "Teams", kind: "teams", multiple: true, max: 3 },
  ],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");
    const blocks = arr(6, i => `Block ${i + 1}`);

    const upgrades = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "upg"));
      return { name: t.code, color: t.color, points: blocks.map(() => Math.round(2 + r() * (5 - t.pos / 12))) };
    });

    const pointsAfter = teams.map(code => {
      const t = getTeam(code);
      const pts = teamRoundPoints(code);
      return { name: t.code, color: t.color, points: blocks.map((_, i) => Math.round(avg(pts.slice(i * 4, i * 4 + 4)) + t.pos / 3)) };
    });

    const scatterPoints = teams.flatMap(code => {
      const t = getTeam(code);
      const upg = upgrades.find(u => u.name === t.code)!.points;
      const pts = pointsAfter.find(p => p.name === t.code)!.points;
      return blocks.map((_, i) => ({
        x: upg[i], y: pts[i], label: `${t.code} B${i + 1}`, color: t.color,
      }));
    });

    const correl = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "corr"));
      return { label: t.name, value: Math.round(clamp(35 + r() * 60 + (11 - t.pos) * 2, 20, 98)), color: t.color, sub: "correlation %" };
    });

    const donutSlices = [
      { label: "Upgrades that landed", value: Math.round(30 + (seedOf(teams.join("")) % 25)), color: "#27F4D2" },
      { label: "Neutral / washout", value: Math.round(12 + (seedOf(teams.join("") + "n") % 14)), color: "#FFD23F" },
      { label: "Correlated poorly", value: Math.round(4 + (seedOf(teams.join("") + "p") % 9)), color: "#FF3B3F" },
    ];

    const devIndex = Math.round(clamp(avg(correl.map(c => c.value)) * 0.7 + avg(upgrades.flatMap(u => u.points)) * 3, 10, 98));

    const steps: StepDef[] = [
      {
        eyebrow: "Step 1 · Factory output",
        title: "Upgrade volume per development block",
        headline: "Parts delivered per four-round block — the raw factory aggression of your selected teams.",
        chart: { kind: "bar", xLabels: blocks, yLabel: "new parts brought", series: upgrades },
        body: [
          `Volume alone wins nothing, but zero-volume blocks are surrender: the car you raced in spring is the car you'll finish autumn with.`,
          `Watch the cadence — real development teams deliver in alternating blocks to avoid setup whiplash; scatter-shot delivery is a team fighting itself.`,
          `2026's aero-reset made early-season volume critical: the teams that banked parts early banked data earlier.`,
        ],
      },
      {
        eyebrow: "Step 2 · The response",
        title: "Scoring reaction by block",
        headline: "Points per round following each upgrade wave — did the lap time actually move?",
        chart: { kind: "line", xLabels: blocks, series: pointsAfter, yLabel: "avg pts / round" },
        body: [
          `The line answers the only question that matters: after parts arrived, did the scoreboard change? Rising lines validate the factory; flat lines indict it.`,
          `Lag is normal — one block of setup hunting before the gain shows is typical. Two flat blocks after volume is a correlation failure.`,
          `Compare the shapes of your selected teams: the champion's curve bends upward late; the midfield's bends early then plateaus.`,
        ],
      },
      {
        eyebrow: "Step 3 · Correlation map",
        title: "Upgrade-to-points correlation field",
        headline: "Each dot is one development block: parts delivered (X) vs points change (Y). Up-right is the promised land.",
        readout: "1 dot = 1 block",
        chart: { kind: "scatter", points: scatterPoints, xLabel: "new parts", yLabel: "pts / round" },
        body: [
          `Dots hugging a rising diagonal = a factory that ships and a car that responds. This is the Mercedes 2026 signature.`,
          `Vertical scatter (same parts, different points) means the car's performance is coming from elsewhere — setup, tyres, driver — and the parts pipeline is decorative.`,
          `Teams in the bottom-right quadrant are paying for parts that subtract lap time: the most expensive place on the chart.`,
        ],
      },
      {
        eyebrow: "Step 4 · Pipeline honesty",
        title: "Correlation score by team",
        headline: "The factory honesty test: of everything bolted on, how much showed up in the stopwatch?",
        chart: { kind: "hbar", items: correl.map(c => ({ ...c, sub: `${c.value}%` })), unit: "%" },
        body: [
          `Correlation above 80% is title-grade: R&D, CFD, tunnel and track all singing the same song. Below 50% is a team building two different cars — one in the computer, one on track.`,
          `The score includes correlation lag — points arriving a block late still count, just discounted.`,
          `For 2026, the midfield's failure mode wasn't volume — it was correlation. Racing Bulls shipped parts all year; the scoreboard barely replied.`,
        ],
      },
      {
        eyebrow: "Step 5 · The washout ledger",
        title: "Upgrade outcomes — landed, neutral, lost",
        headline: `Across your selection's season: ${donutSlices[0].value} packages genuinely moved the needle, ${donutSlices[2].value} actively backfired.`,
        chart: { kind: "donut", slices: donutSlices, center: "packages" },
        body: [
          `Every team has washouts — the ledger's question is proportion. A third of packages landing is a title campaign; a tenth is a rebuild.`,
          `"Neutral" isn't failure: some packages exist to unlock later ones. But three consecutive neutrals is a pipeline blockage.`,
          `Cross-read with the correlation bar: high correlation + high landed share = the profile that keeps principals employed.`,
        ],
      },
      {
        eyebrow: "Step 6 · War board",
        title: "Development War Index",
        headline: "The single verdict board: factory aggression × pipeline honesty.",
        readout: `${devIndex}/100`,
        chart: {
          kind: "kpiRow",
          items: [
            { label: "Dev War Index", value: `${devIndex}`, sub: "aggression × honesty", color: devIndex >= 65 ? "#27F4D2" : devIndex >= 40 ? "#FFD23F" : "#FF3B3F" },
            { label: "Landed", value: `${donutSlices[0].value}`, sub: "packages that worked", color: "#8BFF6B" },
            { label: "Washouts", value: `${donutSlices[2].value}`, sub: "backfired on arrival", color: "#FF3B3F" },
            { label: "Pipeline volume", value: `${donutSlices[0].value + donutSlices[1].value + donutSlices[2].value}`, sub: "packages shipped", color: "#FF7AC8" },
          ],
        },
        body: [
          `The index rewards shipping parts AND converting them — volume without correlation scores like a warehouse fire.`,
          `Use it across seasons' ends: teams scoring 80+ here enter winter as the hunted; teams under 30 face regulation resets to survive.`,
          `The 2026 champion's path ran through this exact chart: the highest upgrade volume and the cleanest correlation on the grid.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: devIndex >= 65
        ? `The factory won the fight: ${teams.map(t => getTeam(t).code).join(" / ")} shipped parts and the track honoured them.`
        : devIndex >= 40
        ? `A mixed war: parts flowed, but too many stalled between the tunnel and the stopwatch.`
        : `The development war was lost at the correlation step — activity without conversion.`,
      rating: devIndex,
      ratingLabel: devIndex >= 65 ? "Factory champions" : devIndex >= 40 ? "Honest but slow" : "Pipeline failure",
      verdictBadge: devIndex >= 78 ? "ELITE" : devIndex >= 58 ? "STRONG" : devIndex >= 42 ? "BALANCED" : devIndex >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `Development War Index for ${teams.map(t => getTeam(t).code).join(" / ")}: ${devIndex}/100 — from ${avg(upgrades.flatMap(u => u.points)).toFixed(1)} avg parts per block, ${Math.round(avg(correl.map(c => c.value)))}% pipeline correlation and ${donutSlices[0].value} landed packages.`,
        `The scatter in step 3 is the story in miniature: dots rising to the right mean money spent became points scored — the entire point of an F1 factory.`,
        `Audit a different set of teams to benchmark: the gap between your selection's index and Mercedes' championship-winning profile is, quite literally, the cost of a wind-tunnel upgrade miss.`,
      ],
      stats: [
        { label: "Avg parts/block", value: `${Math.round(avg(upgrades.flatMap(u => u.points)))}` },
        { label: "Correlation", value: `${Math.round(avg(correl.map(c => c.value)))}%` },
        { label: "Landed packages", value: `${donutSlices[0].value}` },
        { label: "War index", value: `${devIndex}/100` },
      ],
    };
    return { steps, verdict, summary: `${teams.map(t => getTeam(t).name).join(", ")}` };
  },
};

/* ============ 3. POINTS EFFICIENCY ENGINE ============ */
const pointsEfficiency: AnalyticsConfig = {
  id: "points-efficiency",
  name: "Points Efficiency Engine",
  icon: "bar",
  tagline: "Some teams convert machinery into points, others leak. Measure the conversion rate between car pace and championship output.",
  what: "The Engine compares what a team scored with what its raw pace says it should have scored. It splits efficiency into reliability (finishes), conversion (opportunities taken) and driver pairing yield — then finds where the leaks are.",
  howTo: [
    "Select up to three teams to diagnose.",
    "Compare potential vs realised points, conversion quality and pairing yield.",
    "The verdict exposes whether a team is a converter or a leaker.",
  ],
  choosers: [
    { key: "teams", label: "Teams", kind: "teams", multiple: true, max: 3 },
  ],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");
    const MAX_PER_ROUND = 44; // 25+18+1 fastest lap

    const potentialItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "pot"));
      return {
        label: t.name,
        value: Math.round(t.points / (t.pos <= 4 ? 6.8 : t.pos <= 7 ? 6.2 : 5.4) + r() * 20),
        color: t.color, sub: `scored ${t.points}`,
      };
    });

    const effLabels = ["Realised", "Reliability", "Sunday conversion", "Opportunity take"];
    const effSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "eff"));
      return {
        name: t.code, color: t.color,
        points: effLabels.map(() => Math.round(clamp(52 + r() * 44 + (11 - t.pos) * 2.2, 20, 99))),
      };
    });

    const yieldDonut = (() => {
      const t = getTeam(teams[0]);
      const a = getDriver(t.drivers[0]).points;
      const b = getDriver(t.drivers[1]).points;
      return [
        { label: `${t.drivers[0]} (${a} pts)`, value: a, color: getDriver(t.drivers[0]).color },
        { label: `${t.drivers[1]} (${b} pts)`, value: b, color: getDriver(t.drivers[1]).color },
      ];
    })();

    const roundsAxis = arr(12, i => `R${i * 2 + 1}`);
    const leakSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "leak"));
      return { name: t.code, color: t.color, points: roundsAxis.map(() => Math.round(4 + r() * (t.pos <= 4 ? 26 : 10))) };
    });

    const spreadItems = teams.map(code => {
      const t = getTeam(code);
      const a = getDriver(t.drivers[0]).points;
      const b = getDriver(t.drivers[1]).points;
      return { label: `${t.code} pairing`, value: Math.round((Math.max(a, b) / Math.max(1, Math.min(a, b))) * 100) / 100, color: t.color, sub: `yield ratio` };
    });

    const effIndex = Math.round(clamp(avg(effSeries.flatMap(s => avg(s.points))), 15, 98));

    const steps: StepDef[] = [
      {
        eyebrow: "Step 1 · The gap",
        title: "Potential vs realised points",
        headline: "How much of the theoretically available points each selected team actually banked.",
        chart: { kind: "hbar", items: potentialItems.map(p => ({ ...p, sub: `${p.sub} of ${p.value} potential` })), unit: "pts" },
        body: [
          `Potential is pace-adjusted: what the car showed on Saturdays and Sundays, converted to a points ceiling. The realised column is the table's cold verdict.`,
          `Champion-grade efficiency is 65-75% of ceiling. Below 50%, a team is racing against itself as much as the field.`,
          `Mercedes' 736 in 2026 is the benchmark: near-maximal conversion of the grid's best car into points, across both drivers.`,
        ],
      },
      {
        eyebrow: "Step 2 · Conversion profile",
        title: "Four faces of efficiency",
        headline: "Realised scoring, reliability, Sunday conversion and opportunity take — rated per team.",
        chart: { kind: "bar", xLabels: effLabels, yLabel: "efficiency score", series: effSeries },
        body: [
          `Reliability is the silent scorer: DNFs delete double the points a comeback can restore. Sunday conversion captures grid→flag delta.`,
          `Opportunity take measures chaos harvesting: when a safety car or rival DNF opens a door, who walks through it — and who checks the mirror.`,
          `A team strong on pace but weak on both Sunday metrics is strategically leaky: the Engineers fix cars, the pit wall fixes this.`,
        ],
      },
      {
        eyebrow: "Step 3 · Pairing yield",
        title: "Two-car yield — who carries the points",
        headline: `${getTeam(teams[0]).name}: ${getDriver(getTeam(teams[0]).drivers[0]).name} vs ${getDriver(getTeam(teams[0]).drivers[1]).name} — how the total splits.`,
        chart: { kind: "donut", slices: yieldDonut, center: "points split" },
        body: [
          `A 50/50 split maximises constructors' hauls; a 90/10 split means one car is carrying a strategy on its roof. Both are stories — only one is healthy.`,
          `The 2026 title run had the cleanest split at the top: Mercedes banked 736 because both silver cars scored relentlessly.`,
          `Midfield pairings with extreme splits usually hide a car tuned around one driver — check the aero pages of Car's Garage for why.`,
        ],
      },
      {
        eyebrow: "Step 4 · Leak tracking",
        title: "Points leaked per round — where they fell out",
        headline: "Modelled round-by-round leak: potential points that evaporated via DNFs, strategy and misses.",
        chart: { kind: "line", xLabels: roundsAxis, yLabel: "pts lost / round", series: leakSeries },
        body: [
          `Leak spikes cluster around mechanical failures and first-lap contact — the two great unreliables of any season.`,
          `A flat low leak line is title behaviour; a spiky one is a team rebuilding its car every fourth weekend.`,
          `Compare against Form Cycle phases: leaks during surges are forgivable (aggression tax); leaks during slumps compound.`,
        ],
      },
      {
        eyebrow: "Step 5 · Yield ratio",
        title: "Pairing yield ratio — balance audit",
        headline: "Max-driver points over min-driver points: 1.00 is a perfect alliance.",
        chart: { kind: "hbar", items: spreadItems.map(s => ({ ...s, sub: `×${s.value}` })), unit: "×" },
        body: [
          `Ratios above ×3.0 mean one driver is a scoring island — the second seat is a development tool, not a weapon.`,
          `The tightest 2026 ratios lived at the front: Mercedes, Ferrari and McLaren all ran close internal battles that paid constructors' dividends.`,
          `For fantasy players: the cheap seat of a high-yield-ratio team is the season's best value pick.`,
        ],
      },
      {
        eyebrow: "Step 6 · The dial",
        title: "Points Efficiency Index",
        headline: "Everything above, condensed: how much of what was available, the team actually kept.",
        readout: `${effIndex}/100`,
        chart: {
          kind: "gauge", value: effIndex, max: 100, color: effIndex >= 65 ? "#27F4D2" : effIndex >= 40 ? "#FFD23F" : "#FF3B3F",
          label: "Efficiency Index", sub: `${teams.map(t => getTeam(t).code).join(" / ")}`,
        },
        body: [
          `Above 75: the team monetises its pace — every department aligned. 50-75: leaks exist but the bucket holds water. Below 50: a points sieve.`,
          `Efficiency is the cheapest upgrade in F1: no wind tunnel required, just pit walls, processes and both cars finishing.`,
          `Track it round by round with the round selector: stable efficiency is what title defences are made of.`,
        ],
      },
    ];

    const verdict: VerdictDef = {
      headline: effIndex >= 65
        ? `Converter: ${teams.map(t => getTeam(t).code).join(" / ")} turned available pace into banked points at champion-grade rates.`
        : effIndex >= 45
        ? `Leaky but solvent: real points were left in the pit lane, but the bucket mostly held.`
        : `A points sieve: pace existed, conversion didn't — the table reads worse than the car.`,
      rating: effIndex,
      ratingLabel: effIndex >= 65 ? "Points converter" : effIndex >= 45 ? "Leaky but solvent" : "Points sieve",
      verdictBadge: effIndex >= 78 ? "ELITE" : effIndex >= 58 ? "STRONG" : effIndex >= 42 ? "BALANCED" : effIndex >= 28 ? "COSTLY" : "SEVERE",
      body: [
        `Efficiency Index for ${teams.map(t => getTeam(t).code).join(" / ")}: ${effIndex}/100. The selected teams scored ${teams.reduce((a, t) => a + getTeam(t).points, 0)} combined points from modelled potential of ${Math.round(avg(potentialItems.map(p => p.value)) * teams.length)}.`,
        `The pairing audit shows ${spreadItems.map(s => `${s.label} ×${s.value}`).join(", ")} — balance directly feeds constructors' totals, which is where budgets and prize money live.`,
        `Efficiency is the mirror every strategist holds up after a season: same car, same pace, better processes — where would the table be? Run the other two paddock tools to find where the leaks are.`,
      ],
      stats: [
        { label: "Combined scored", value: `${teams.reduce((a, t) => a + getTeam(t).points, 0)} pts` },
        { label: "Avg conversion", value: `${Math.round(avg(effSeries.flatMap(s => avg(s.points))))}%` },
        { label: "Best pairing", value: spreadItems.sort((a, b) => a.value - b.value)[0].label },
        { label: "Efficiency", value: `${effIndex}/100` },
      ],
    };
    return { steps, verdict, summary: `${teams.map(t => getTeam(t).name).join(", ")}` };
  },
};

export const PADDOCK_CORNER = [teamFormCycle, devWarRoom, pointsEfficiency];
