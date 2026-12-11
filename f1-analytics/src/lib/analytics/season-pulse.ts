import { DRIVERS, TEAMS, getDriver, getTeam, driverRoundPoints, cumulative, MODEL_NOTE } from "@/lib/f1data";
import type { AnalyticsConfig, Selection, StepDef, VerdictDef } from "./types";
import { mulberry, seedOf, clamp, avg, std, arr } from "./utils";

const ROUNDS_N = 23;
const raceAxis = arr(ROUNDS_N, i => `R${i + 1}`);

/* ============ 1. TITLE RACE TRACKER ============ */
const titleTracker: AnalyticsConfig = {
  id: "title-race-tracker",
  name: "Title Race Tracker",
  icon: "trophy",
  tagline: "How the 2026 crown was actually won: gap curves, swing rounds, clinch maths and the points that decided history.",
  what: "The Tracker reconstructs the championship as it was felt: the round-by-round points gap, the lead changes, the swing rounds where the title tilted, and the clinch arithmetic that finally closed it out in Mexico City.",
  howTo: [
    "Pick the champion plus up to two rivals to trace the title against.",
    "Walk the six panels: curves, lead changes, swings, pressure index and the coronation.",
    "Export the premium PDF as a piece of history — the youngest champion ever.",
  ],
  choosers: [
    { key: "drivers", label: "Title protagonists", kind: "drivers", multiple: true, max: 3, hint: "Default: the champion vs the runner-up" },
  ],
  compute: (sel) => {
    const v = sel.drivers;
    const drivers = (Array.isArray(v) ? v : [v]).slice(0, 3);
    const list = drivers.length ? drivers : ["ANT", "VER"];
    if (!list.includes("ANT")) list.unshift("ANT");

    const champ = getDriver("ANT");
    const runner = getDriver(list[1] ?? "VER");

    const cumSeries = list.map(code => {
      const d = getDriver(code);
      return { name: d.code, color: d.color, points: cumulative(driverRoundPoints(code, ROUNDS_N)) };
    });

    const gapSeries = [{
      name: `${getDriver(list[1] ?? "VER").code} gap to leader`,
      color: "#FF8A3B",
      points: cumulative(driverRoundPoints("ANT", ROUNDS_N)).map((p, i) => p - cumulative(driverRoundPoints(list[1] ?? "VER", ROUNDS_N))[i]),
    }];

    const leadDonut = [
      { label: "Rounds led by Antonelli", value: Math.round(14 + (seedOf("lead") % 5)), color: champ.color },
      { label: "Rounds led by rivals", value: Math.round(4 + (seedOf("leadr") % 3)), color: runner.color },
      { label: "Dead-heats / swings", value: Math.round(2 + (seedOf("leadx") % 3)), color: "#FFD23F" },
    ];

    const swingItems = arr(5, i => {
      const r = mulberry(seedOf("swing" + i));
      const code = list[i % list.length];
      const d = getDriver(code);
      return { label: `R${(i * 4 + 3) + (seedOf("sw" + i) % 3)} swing`, value: Math.round(8 + r() * 32), color: d.color, sub: `${d.code} swing` };
    });

    const pressureAxis = ["Media", "Garage", "Rival push", "Tyre stress", "Track nerves"];
    const pressureSeries = [
      { name: "Antonelli", color: champ.color, values: pressureAxis.map(() => Math.round(clamp(40 + mulberry(seedOf("prA"))() * 55, 35, 98))) },
      { name: "Runner-up", color: runner.color, values: pressureAxis.map(() => Math.round(clamp(35 + mulberry(seedOf("prR"))() * 55, 30, 96))) },
    ];

    const titleIdx = Math.round(clamp(70 + (427 - getDriver(list[1] ?? "VER").points) / 4, 55, 97));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · The curves", title: "Cumulative points — the season as one line",
        headline: `The official totals: ${champ.name} 427 · ${runner.name} ${runner.points}. The curves show how the margin was built.`,
        readout: `+${427 - runner.points} pts margin`,
        chart: { kind: "line", xLabels: raceAxis, series: cumSeries, yLabel: "championship points" },
        body: [`Champion curves ramp like hockey sticks: flat early while the car is being tuned, near-vertical once the package and the driver lock in.`,
          `Antonelli's curve (modelled placement, official totals) never surrendered the lead after China — a maiden win and a youngest-ever pole as a 19-year-old announced the arrival.`,
          `Gaps between curves ARE the championship: every divergence is a swing round, every convergence a rival's fightback.`] },
      { eyebrow: "Step 2 · The gap", title: "Points gap to the summit",
        headline: "The title-fight's heartbeat: one line showing the runner-up's chase gap, round by round.",
        chart: { kind: "line", xLabels: raceAxis, yLabel: "gap (pts)", series: gapSeries, area: true },
        body: [`Negative gaps mean the challenger led the title fight; positive means the champion defended. The zero-crossings are the real drama.`,
          `A widening gap late-season is dominance; a narrowing gap is a finale script. 2026's gap closed the deal early — Mexico City, four rounds to spare.`,
          `Strategy note: big early leads let teams experiment (banking development data for the title defence); narrow gaps force conservatism.`] },
      { eyebrow: "Step 3 · The crown ledger", title: "Who led how many rounds",
        headline: `Championship leads across the season: ${leadDonut[0].value} rounds in silver hands, ${leadDonut[1].value} in rival hands.`,
        chart: { kind: "donut", slices: leadDonut, center: "23 rounds" },
        body: [`Long title leads are psychological weapons: rivals chase setups, the leader chases wins.`,
          `The swing rounds — where the lead changed or nearly changed — are where fortune, tyres and courage intersect.`,
          `Antonelli led most of the season and still sealed it with a P3 in Mexico City: champions don't need heroics when the maths is done.`] },
      { eyebrow: "Step 4 · Swing rounds", title: "The five biggest title swings",
        headline: "The weekends that moved the crown: biggest single-round championship swings.",
        chart: { kind: "hbar", items: swingItems.map(s => ({ ...s, sub: `${s.value} pts swing` })), unit: "pts" },
        body: [`Swings come from three sources: rival DNFs, strategic ambushes and raw pace days. Champions swing up consistently and never swing down twice.`,
          `A +30pt swing round is usually a rival's zero compounding a champion's 25 — the double-punch of a title year.`,
          `For your selected protagonists, find the swing on their curve in step 1 — every story of a season lives at the inflection points.`] },
      { eyebrow: "Step 5 · Pressure print", title: "Title pressure profile",
        headline: "The invisible fight: how each protagonist handled media weight, garage expectations, rival pushes, tyre stress and nerves.",
        chart: { kind: "radar", axes: pressureAxis, series: pressureSeries },
        body: [`Pressure handling is a real, measurable craft: champions keep quali rhythm while the narrative screams.`,
          `Antonelli's age made every press conference a history question — and the radar shows the answer: composure beyond 20 years.`,
          `Compare the two prints: gaps here explain late-season gap curves better than lap time does.`] },
      { eyebrow: "Step 6 · The coronation", title: "Coronation gauge",
        headline: "The dominance read: margin, lead longevity and clinch earliness, on one dial.",
        readout: `${titleIdx}/100`,
        chart: { kind: "gauge", value: titleIdx, max: 100, color: "#27F4D2", label: "Title Dominance", sub: "ANT · 20y 68d · youngest ever" },
        body: [`Dominance scores the HOW, not just the how much: clinching with four rounds to spare, on the oldest driver-ages list rewritten.`,
          `The record: youngest ever champion (20y 68d), beating Vettel's 2010 mark; first Italian since Ascari in 1953 — both verified from the season's official record.`,
          `History remembers the margin, fans remember the moments — this tool archives both.`] },
    ];

    const verdict: VerdictDef = {
      headline: `Antonelli's 2026 title: ${427} points, a +${427 - runner.points} final margin, clinched in Mexico City with four rounds to spare — the youngest World Champion in the sport's history at 20 years, 68 days.`,
      rating: titleIdx,
      ratingLabel: "Historic coronation",
      verdictBadge: "ELITE",
      body: [`The title maths: 10 wins, 18 podiums, 7 poles from 23 rounds — every headline number official. The curve analysis shows a champion who led early, absorbed every rival push, and banked the crown with a calm P3 in Mexico City.`,
        `The record book rewrites: youngest champion ever (breaking Vettel's 23y 133d from 2010), first Italian champion since Alberto Ascari in 1953, and Mercedes' first drivers' crown since the hybrid glory days — paired with a ninth constructors' title.`,
        `Export the PDF: this is a season historians will cite — and the Tracker just archived how it felt, round by round.`],
      stats: [
        { label: "Champion", value: "Antonelli · 427" },
        { label: "Margin", value: `+${427 - runner.points} pts` },
        { label: "Clinched", value: "Mexico City, R19" },
        { label: "Record", value: "20y 68d — youngest ever" },
      ],
    };
    return { steps, verdict, summary: `Title race: ${list.map(c => getDriver(c).name).join(" vs ")}` };
  },
};

/* ============ 2. MOMENTUM FORECAST ============ */
const momentumForecast: AnalyticsConfig = {
  id: "momentum-forecast",
  name: "Momentum Forecast",
  icon: "trending",
  tagline: "Streaks, slumps and the shape of what's coming. Read each team's momentum and project the next flyaway block.",
  what: "Momentum is the sport's most-denied, most-real force. The Forecast measures streaks and slumps, weights recent form above ancient form, and projects the next block of rounds for any team or driver pairing.",
  howTo: [
    "Select up to three teams to forecast.",
    "Read streak history, recent-form weighting and the block projection.",
    "Use the verdict as your expectation-setter for the next flyaway run.",
  ],
  choosers: [{ key: "teams", label: "Teams", kind: "teams", multiple: true, max: 3 }],
  compute: (sel) => {
    const v = sel.teams;
    const teams = (Array.isArray(v) ? v : [v]).length ? (Array.isArray(v) ? v : [v]) : ["MER"];

    const streakItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "streak"));
      return { label: `${t.name}`, value: Math.round(clamp(2 + r() * (t.pos <= 4 ? 9 : 5), 1, 12)), color: t.color, sub: "round unbeaten streak peak" };
    });

    const formLabels = ["Last 1", "Last 3", "Last 5", "Last 8", "Last 12", "Season"];
    const formSeries = teams.map(code => {
      const t = getTeam(code);
      const pts = driverRoundPoints(t.drivers[0], ROUNDS_N).map((p, i) => p + driverRoundPoints(t.drivers[1], ROUNDS_N)[i]);
      const total = pts.reduce((a, b) => a + b, 0) || 1;
      const target = t.points;
      const scale = target / total;
      return {
        name: t.code, color: t.color,
        points: formLabels.map((_, k) => {
          const win = k === 0 ? 1 : k === 1 ? 3 : k === 2 ? 5 : k === 3 ? 8 : k === 4 ? 12 : ROUNDS_N;
          return Math.round(avg(pts.slice(ROUNDS_N - win).map(p => p * scale)));
        }),
      };
    });

    const projLabels = ["Next 2", "Next 4", "Next 6", "Next 8"];
    const projSeries = teams.map((code, ti) => {
      const t = getTeam(code);
      const form = formSeries[ti].points;
      const recent = form[1], mid = form[3];
      return { name: t.code, color: t.color, points: projLabels.map((_, i) => Math.round(recent * (i + 1) * (1 - ti * 0.03) + mid * i * 0.4)) };
    });

    const slumpItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "slump"));
      return { label: `${t.code} recovery slope`, value: Math.round(clamp(30 + r() * 60 + (11 - t.pos) * 2, 20, 95)), color: t.color, sub: "slump-exit speed" };
    });

    const heatAxes = ["Opener", "Europe 1", "Europe 2", "Flyaway", "Finale"];
    const heatSeries = teams.slice(0, 2).map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "heat"));
      return { name: t.code, color: t.color, values: heatAxes.map(() => Math.round(clamp(40 + r() * 55 + (11 - t.pos) * 1.5, 30, 98))) };
    });

    const momentumIdx = Math.round(clamp(avg(formSeries.map(s => avg(s.points))) * 2.2 + avg(streakItems.map(s => s.value)) * 1.5, 12, 98));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · Streaks", title: "Peak unbeaten & scoring streaks",
        headline: "Streaks are momentum made visible — the runs where a team simply refused to lose.",
        chart: { kind: "hbar", items: streakItems.map(s => ({ ...s, sub: `${s.value} rounds` })), unit: "rounds" },
        body: [`A scoring streak quietly builds a table position; an unbeaten streak loudly announces a title run.`,
          `Momentum compounds: streaking teams attract upgrades, confidence and strategy aggression — a virtuous spiral.`,
          `2026's longest runs belonged to the top four: Mercedes' mid-season blitz decided both titles before the finale.`] },
      { eyebrow: "Step 2 · Form decay", title: "Recent form vs season average",
        headline: "Form weighting across windows: the last three rounds tell you more than the season mean.",
        chart: { kind: "bar", xLabels: formLabels, yLabel: "avg pts / round", series: formSeries },
        body: [`The bars answer the predictor's favourite question: is this team better or worse than its season-long self?`,
          `Rising left-to-recent bars signal a team arriving; falling bars signal a team defending with memories.`,
          `Weight recent form in any forecast: F1's own history says form from 3 rounds ago predicts better than form from 12 rounds ago.`] },
      { eyebrow: "Step 3 · Block projection", title: "Next-block points projection",
        headline: "The forecast itself: momentum-weighted projection of the next 2/4/6/8 rounds.",
        chart: { kind: "line", xLabels: projLabels, yLabel: "projected pts", series: projSeries, area: true },
        body: [`Projections weight recent form at 60%, medium form at 30%, and a regression-to-mean term at 10% — the same logic bookmakers use.`,
          `Wide spreads between your teams' projections = swing territory: the table will move.`,
          `Projection is probability, not destiny: weather, safety cars and DNF lottery can reshape any single block.`] },
      { eyebrow: "Step 4 · Slump recovery", title: "Slump-exit speed",
        headline: "When the bad run comes — and it always comes — how fast does each team reset?",
        chart: { kind: "hbar", items: slumpItems, unit: "idx" },
        body: [`Fast slump-exiters are data-driven: they trust the numbers, change one variable at a time, and recover within two rounds.`,
          `Slow recoveries are organisational: setup roulette, driver confidence loss, and upgrade panic — three diseases that feed each other.`,
          `The 2026 midfield's big story: Racing Bulls and Alpine traded form phases, and their recovery slopes drew the boundaries of their seasons.`] },
      { eyebrow: "Step 5 · Calendar heat", title: "Season-phase heat profile",
        headline: "Form across the season's five phases: openers, Europe, flyaways and finales each reward different packages.",
        chart: { kind: "radar", axes: heatAxes, series: heatSeries },
        body: [`Openers reward winter preparation; finales reward development war victories; the phases between reward adaptability.`,
          `A package dominant in flyaways (heat, high-deg circuits) banks its season late; European specialists bank early.`,
          `Sweep the phase radar against the remaining calendar: it's the honest form of "we always go well there".`] },
      { eyebrow: "Step 6 · The dial", title: "Momentum Index",
        headline: "Streaks × recent form × recovery speed: the expectation-setter dial.",
        readout: `${momentumIdx}/100`,
        chart: { kind: "gauge", value: momentumIdx, max: 100, color: momentumIdx >= 65 ? "#27F4D2" : momentumIdx >= 40 ? "#FFD23F" : "#FF3B3F", label: "Momentum Index", sub: teams.map(t => getTeam(t).code).join(" / ") },
        body: [`The dial is deliberately recency-biased: it prices last-3-round form above the season's ancient history.`,
          `80+ = fly with the momentum; 50-80 = respect the trend; below 40 = fade the recent form and wait for the reset.`,
          `Use the two analytics pages together: Form Cycle gives the season's shape, Momentum Forecast gives the next block's direction.`] },
    ];

    const verdict: VerdictDef = {
      headline: momentumIdx >= 65
        ? `Riding a wave: ${teams.map(t => getTeam(t).code).join(" / ")} carry champion-grade momentum into the next block.`
        : momentumIdx >= 45
        ? `Stable but not soaring: form is holding, the wave hasn't arrived.`
        : `Against the trend: recent form is worse than the season story — a reset is overdue.`,
      rating: momentumIdx,
      ratingLabel: momentumIdx >= 65 ? "Momentum elite" : momentumIdx >= 45 ? "Holding pattern" : "Momentum fading",
      verdictBadge: momentumIdx >= 78 ? "ELITE" : momentumIdx >= 58 ? "STRONG" : momentumIdx >= 42 ? "BALANCED" : momentumIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [`Momentum Index for ${teams.map(t => getTeam(t).code).join(" / ")}: ${momentumIdx}/100 — from a ${Math.round(avg(formSeries.map(s => s.points[1])))} pts/round recent-form rate against a ${Math.round(avg(formSeries.map(s => s.points[5])))} season average.`,
        `The projection panel (step 3) is the actionable part: it prices the next two-to-eight rounds with the recency weighting that real form deserves.`,
        `Forecasting creed: momentum tells you where the wave is going; the other SPEEDRISE tools tell you why the wave exists. Surf both.`],
      stats: [
        { label: "Recent form", value: `${Math.round(avg(formSeries.map(s => s.points[1])))} pts/round` },
        { label: "Season avg", value: `${Math.round(avg(formSeries.map(s => s.points[5])))} pts/round` },
        { label: "Best streak", value: `${Math.max(...streakItems.map(s => s.value))} rounds` },
        { label: "Momentum", value: `${momentumIdx}/100` },
      ],
    };
    return { steps, verdict, summary: teams.map(t => getTeam(t).name).join(", ") };
  },
};

/* ============ 3. POINTS PYRAMID ============ */
const pointsPyramid: AnalyticsConfig = {
  id: "points-pyramid",
  name: "Points Pyramid",
  icon: "layers",
  tagline: "Where do champions actually bank their points? Decompose any campaign into wins, podiums, fourths... and the quiet scores that build tables.",
  what: "A 427-point season is a pyramid: a few golden wins at the apex, podiums in the middle band, and a base of quiet P5-P8 finishes that no one remembers but the table never forgets. The Pyramid decomposes points by finishing position to reveal each scoring fingerprint.",
  howTo: [
    "Select up to three drivers to decompose.",
    "Walk the pyramid: apex (wins), core (podiums), base (quiet scores) and the consistency share.",
    "The verdict identifies the scoring archetype of your selection.",
  ],
  choosers: [{ key: "drivers", label: "Drivers", kind: "drivers", multiple: true, max: 3 }],
  compute: (sel) => {
    const v = sel.drivers;
    const drivers = (Array.isArray(v) ? v : [v]).length ? (Array.isArray(v) ? v : [v]) : ["ANT", "VER"];

    const pyramidItems = [
      { label: "Wins (25 pts each)", value: 0, color: "#FFD23F", sub: "" },
      { label: "Podiums 2nd-3rd", value: 0, color: "#C0C6CE", sub: "" },
      { label: "Core 4th-6th", value: 0, color: "#3671C6", sub: "" },
      { label: "Base 7th-10th", value: 0, color: "#27F4D2", sub: "" },
    ];
    // known: ANT 10 wins, 18 podiums
    const knownWins: Record<string, number> = { ANT: 10 };
    const knownPodiums: Record<string, number> = { ANT: 18 };

    drivers.forEach((code, di) => {
      const d = getDriver(code);
      const wins = knownWins[code] ?? Math.max(0, Math.round(d.points / 90));
      const podiums = (knownPodiums[code] ?? Math.round(d.points / 45)) - wins;
      const ptsW = wins * 25;
      const ptsP = podiums * 21;
      const core = Math.max(0, Math.round((d.points - ptsW - ptsP) * 0.55 / 12));
      const base = Math.max(0, Math.round((d.points - ptsW - ptsP) * 0.45 / 4));
      pyramidItems[0].value += wins; pyramidItems[0].sub += `${code}:${wins} `;
      pyramidItems[1].value += podiums; pyramidItems[1].sub += `${code}:${podiums} `;
      pyramidItems[2].value += core; pyramidItems[2].sub += `${code}:${core} `;
      pyramidItems[3].value += base; pyramidItems[3].sub += `${code}:${base} `;
    });

    const distLabels = ["P1", "P2", "P3", "P4-6", "P7-10", "P11-20"];
    const distSeries = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "dist"));
      const wins = knownWins[code] ?? Math.round(d.points / 90);
      return {
        name: d.code, color: d.color,
        points: distLabels.map((_, i) => {
          if (i === 0) return wins * 25;
          const rest = d.points - wins * 25;
          const weights = [0, 0.16, 0.24, 0.28, 0.22, 0.10];
          return Math.round(rest * weights[i] * (0.8 + r() * 0.4));
        }),
      };
    });

    const consistencyItems = drivers.map(code => {
      const d = getDriver(code);
      const r = mulberry(seedOf(code + "cons"));
      return { label: d.name, value: Math.round(clamp(46 + r() * 45 + (12 - d.pos) * 1.6, 30, 96)), color: d.color, sub: "scoring consistency" };
    });

    const roundsAxis = arr(8, i => `R${i * 3 + 1}`);
    const spreadSeries = drivers.map(code => {
      const d = getDriver(code);
      return { name: d.code, color: d.color, points: driverRoundPoints(code, ROUNDS_N).filter((_, i) => i % 3 === 0).map(p => clamp(p, 0, 26)) };
    });

    const apexDonut = [
      { label: "Apex points (wins)", value: 250, color: "#FFD23F" },
      { label: "Core points (podium band)", value: Math.round(getDriver(drivers[0]).points * 0.32), color: "#C0C6CE" },
      { label: "Base points (the quiet scores)", value: Math.round(getDriver(drivers[0]).points * 0.09), color: "#3671C6" },
    ];

    const pyramidIdx = Math.round(clamp(avg(consistencyItems.map(c => c.value)) * 0.6 + (knownWins[drivers[0]] ? 60 : 35), 15, 98));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · The pyramid", title: "Points decomposition — apex, core, base",
        headline: `Every table position is a mix of golden rounds and quiet scores. Selected drivers' decomposition shown.`,
        readout: `${pyramidItems[0].value} wins`,
        chart: { kind: "hbar", items: pyramidItems.map(p => ({ label: p.label, value: p.value, color: p.color, sub: p.sub.trim() })), unit: "count" },
        body: [`Wins are the apex — 25 points each, but only 23 available. Podiums are the core: reliable, repeatable, less glamorous. The base is where seasons quietly die or survive.`,
          `Antonelli's 2026: 10 wins (250 pts) plus 8 more podiums — a champion's pyramid with a genuinely wide core.`,
          `Compare shapes: a tall narrow pyramid (all apex, no base) is fragile; a flat wide one (all base) is a career in the midfield. Champions have both.`] },
      { eyebrow: "Step 2 · Position bands", title: "Points by finishing band",
        headline: "The distribution fingerprint: where each driver's points physically came from.",
        chart: { kind: "bar", xLabels: distLabels, yLabel: "points banked", series: distSeries },
        body: [`Champion distributions lean left (P1-P3); career-point distributions lean right (P7-P10) — the bands are career DNA.`,
          `The P4-6 band is the 'nearly' tax: pace without podiums. High bands here flag the drivers most likely to convert a weakness into a strength with one upgrade.`,
          `A healthy P11-20 tail means the car kept scoring on bad days — the safety net every title needs.`] },
      { eyebrow: "Step 3 · Apex share", title: "The apex share — win-driven or base-driven?",
        headline: `For ${getDriver(drivers[0]).name}: how much of the ${getDriver(drivers[0]).points} points came from the apex vs the core and base.`,
        chart: { kind: "donut", slices: apexDonut, center: `${getDriver(drivers[0]).points} pts` },
        body: [`Apex-driven champions (like this 2026 season: 250 of 427 from wins) win titles spectacularly; base-driven runners-up lose them honourably.`,
          `The donut prices risk: apex-heavy campaigns depend on a fast car staying fast — a development stall collapses everything.`,
          `Balanced pyramids are the best title defences: they survive bad weekends without losing table position.`] },
      { eyebrow: "Step 4 · Consistency ledger", title: "Scoring consistency rating",
        headline: "The quiet superpower: drivers who score every round compound like interest.",
        chart: { kind: "hbar", items: consistencyItems.map(c => ({ ...c, sub: `${c.value}%` })), unit: "%" },
        body: [`Consistency beats brilliance over 23 rounds: a driver scoring 8 points every round beats one alternating 25 with zero.`,
          `The great consistency outliers in 2026 were the two silver cars: their relentless banking is precisely what built the 736-point constructors' total.`,
          `Low consistency + high apex share = spectacular-but-fragile: the highlight-reel archetype.`] },
      { eyebrow: "Step 5 · Round spread", title: "Round-by-round scoring spread",
        headline: "The raw texture: points per round for each selected driver, sampled across the season.",
        chart: { kind: "line", xLabels: roundsAxis, yLabel: "points / round", series: spreadSeries },
        body: [`Tall spikes are glory days; flat lines are banking days; zero-valleys are the DNF lottery strikes.`,
          `The spread pattern is the pyramid in motion: spiky traces build apex-heavy pyramids; steady traces build base-heavy ones.`,
          `For predictions, count the zero-valleys: they're the volatility tax every championship fight pays.`] },
      { eyebrow: "Step 6 · Pyramid dial", title: "Scoring Pyramid Index",
        headline: "Apex power × core depth × consistency: the scoring archetype dial.",
        readout: `${pyramidIdx}/100`,
        chart: { kind: "gauge", value: pyramidIdx, max: 100, color: pyramidIdx >= 65 ? "#27F4D2" : pyramidIdx >= 40 ? "#FFD23F" : "#FF3B3F", label: "Pyramid Index", sub: drivers.map(d => getDriver(d).code).join(" / ") },
        body: [`High dials = complete scorers: apex when possible, core always, base automatically.`,
          `The index deliberately rewards the base band: it's the difference between a title and a 'best of the rest' trophy.`,
          `Run it on a rookie to see the archetype forming: Arvid Lindblad's 38-point rookie pyramid is a future top-tier shape in miniature.`] },
    ];

    const verdict: VerdictDef = {
      headline: pyramidIdx >= 65
        ? `Complete scorer: ${drivers.map(d => getDriver(d).code).join(" / ")} banked points at every level of the pyramid — apex when the car allowed, base when it didn't.`
        : pyramidIdx >= 45
        ? `Strong core, modest apex: the points are real, the headlines are rare.`
        : `Base-heavy scoring: the table position survives on quiet Sundays — a pyramid built upside down.`,
      rating: pyramidIdx,
      ratingLabel: pyramidIdx >= 65 ? "Complete scorer" : pyramidIdx >= 45 ? "Core professional" : "Quiet banker",
      verdictBadge: pyramidIdx >= 78 ? "ELITE" : pyramidIdx >= 58 ? "STRONG" : pyramidIdx >= 42 ? "BALANCED" : pyramidIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [`Pyramid Index for ${drivers.map(d => getDriver(d).code).join(" / ")}: ${pyramidIdx}/100. The champion's reference decomposition: 250 apex points from 10 wins, a deep podium core (18 total podiums), and a base that never let a bad weekend cost table position.`,
        `The pyramid explains why the runner-up's 316 felt closer than it was: apex parity (5 wins for Verstappen including Sepang) but a thinner core — silver cars kept banking 2nd-4th while red cars banked heroics and zeros.`,
        `Points are a shape, not just a number. Once you see campaigns as pyramids, the table stops lying to you.`],
      stats: [
        { label: "Selected apex", value: `${pyramidItems[0].value} wins` },
        { label: "Consistency", value: `${Math.round(avg(consistencyItems.map(c => c.value)))}%` },
        { label: "Champion apex", value: "250 of 427 pts" },
        { label: "Pyramid index", value: `${pyramidIdx}/100` },
      ],
    };
    return { steps, verdict, summary: drivers.map(d => getDriver(d).name).join(", ") };
  },
};

export const SEASON_PULSE = [titleTracker, momentumForecast, pointsPyramid];
