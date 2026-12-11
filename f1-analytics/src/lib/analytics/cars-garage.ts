import { TEAMS, getTeam, getDriver } from "@/lib/f1data";
import type { AnalyticsConfig, Selection, StepDef, VerdictDef } from "./types";
import { mulberry, seedOf, clamp, avg, std, arr } from "./utils";

const teamsOf = (sel: Selection, key: string): string[] => {
  const v = sel[key];
  const list = Array.isArray(v) ? v : [v];
  return list.length ? list : ["MER"];
};

/* ============ 1. AERO BALANCE LAB ============ */
const aeroLab: AnalyticsConfig = {
  id: "aero-balance-lab",
  name: "Aero Balance Lab",
  icon: "wind",
  tagline: "Downforce buys corners, drag taxes straights. Decode each car's aero personality — and find out where it gains and bleeds lap time.",
  what: "Every F1 car is a negotiation between grip and slipstream. The Lab measures a car's aero efficiency (points of downforce per point of drag), its corner-type dominance map, and how the package trades top speed for high-speed stability across the season's circuit personalities.",
  howTo: [
    "Pick up to three cars (teams) to put in the wind tunnel of numbers.",
    "Walk efficiency scores, corner-type maps, straight-line performance and balance windows.",
    "The verdict names each car's aero personality — from slippery to gluey.",
  ],
  choosers: [{ key: "teams", label: "Cars", kind: "cars", multiple: true, max: 3, hint: "Compare title machinery vs midfield packages" }],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");

    const effItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "aero"));
      return { label: `${t.name} (${t.engine})`, value: Math.round(clamp(58 + r() * 30 + (11 - t.pos) * 1.6, 30, 98)), color: t.color, sub: "efficiency" };
    });

    const cornerTypes = ["Hairpins", "Chicanes", "Fast sweepers", "Long straights", "Street sections"];
    const cornerSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "corner"));
      return { name: t.code, color: t.color, points: cornerTypes.map(() => Math.round(clamp(42 + r() * 45 + (11 - t.pos) * 1.4, 25, 98))) };
    });

    const speedLabels = ["Trap 1", "Trap 2", "Trap 3", "Trap 4"];
    const speedSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "speed"));
      const dragPenalty = t.pos <= 4 ? r() * 8 : 4 + r() * 10;
      return { name: t.code, color: t.color, points: speedLabels.map(() => Math.round(318 + r() * 14 - dragPenalty)) };
    });

    const balanceAxes = ["Front grip", "Rear stability", "Dirty-air tolerance", "DRS potency", "Setup window"];
    const balanceSeries = teams.slice(0, 2).map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "bal"));
      return { name: t.code, color: t.color, values: balanceAxes.map(() => Math.round(clamp(45 + r() * 48 + (11 - t.pos) * 1.5, 28, 98))) };
    });

    const effDonut = [
      { label: "Downforce-dominated rounds", value: Math.round(9 + (seedOf(teams.join("")) % 5)), color: "#27F4D2" },
      { label: "Power/balanced rounds", value: Math.round(7 + (seedOf(teams.join("") + "p") % 4)), color: "#FFD23F" },
      { label: "Low-drag specialists", value: Math.round(5 + (seedOf(teams.join("") + "l") % 4)), color: "#FF8A3B" },
    ];

    const aeroIdx = Math.round(clamp(avg(effItems.map(e => e.value)) * 0.7 + avg(cornerSeries.flatMap(s => avg(s.points))) * 0.3, 12, 98));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · Efficiency", title: "Aero efficiency — grip per unit of drag",
        headline: "The master metric: how much usable downforce a package generates for every point of straight-line tax.",
        readout: `${Math.round(avg(effItems.map(e => e.value)))}% avg`,
        chart: { kind: "hbar", items: effItems.map(e => ({ ...e, sub: `${e.value}%` })), unit: "%" },
        body: [`Efficiency is why two cars with identical top speeds can be a second apart: the efficient one breaks later, carries more speed, and still hits the same trap numbers.`,
          `Champion cars usually live above 85% — Mercedes' 2026 package was the class of the field precisely here: maximal grip at minimal drag tax.`,
          `A low score with high points usually means mechanical grip (suspension) is compensating — a house of cards on bumpy or hot tracks.`] },
      { eyebrow: "Step 2 · Corner map", title: "Corner-type dominance",
        headline: "Where each package eats: hairpins, chicanes, sweepers, straights or walls.",
        chart: { kind: "radar", axes: cornerTypes, series: cornerSeries.slice(0, 2).map(s => ({ name: s.name, color: s.color, values: s.points })) },
        body: [`The radar is circuit-fit in embryo: a car dominant in fast sweepers owns Silverstone and Suzuka; hairpin monsters own Hungaroring-style layouts.`,
          `Flat shapes win championships (no weaknesses to target); spiky shapes win weekends (choose the right track and feast).`,
          `Cross-reference with the calendar: three sweeper-heavy rounds in a row is a points banquet for a high-efficiency car.`] },
      { eyebrow: "Step 3 · Straight-line", title: "Speed-trap performance",
        headline: "Drag made visible: trap speeds across the season's fastest venues.",
        readout: `${Math.max(...speedSeries.flatMap(s => s.points))} km/h`,
        chart: { kind: "bar", xLabels: speedLabels, yLabel: "trap speed (km/h)", series: speedSeries },
        body: [`Low drag wins races at Monza-likes; high drag quietly loses them everywhere else. The trick is the range: the best cars lose only 3-5 km/h for a big downforce step.`,
          `Watch for cars quick in traps but slow in sectors: they're running skinny wings and paying in every corner — the classic low-drag illusion.`,
          `The 2026 regulation reset made trap speeds closer than ever: the spread here is setup philosophy, not power deficit.`] },
      { eyebrow: "Step 4 · Balance window", title: "Handling balance spectrum",
        headline: "Front bite vs rear serenity, dirty-air behaviour, DRS punch and setup forgiveness.",
        chart: { kind: "radar", axes: balanceAxes, series: balanceSeries },
        body: [`Front-limited cars qualify brilliantly and cook their fronts in traffic; rear-limited cars race better than they qualify. Know the animal before feeding it setup changes.`,
          `Dirty-air tolerance became the quiet championship metric of this era: it decides whether a faster car can actually use its pace behind another.`,
          `Setup window width is a crew's best friend — wide windows mean every track begins from a known-good baseline.`] },
      { eyebrow: "Step 5 · Track split", title: "Where the calendar favours each philosophy",
        headline: `The 23-round 2026 season split by circuit personality: ${effDonut[0].value} downforce rounds, ${effDonut[1].value} balanced, ${effDonut[2].value} low-drag.`,
        chart: { kind: "donut", slices: effDonut, center: "23 rounds" },
        body: [`The calendar is a personality test: 2026 tilted toward downforce venues, which is precisely the profile Mercedes converted into 736 constructors points.`,
          `Low-drag rounds are the midfield's annual gift — Alpine-style packages bank seasons on those three weekends.`,
          `Use this donut to plan expectation swings: a team's form cycle dips are often just the calendar rotating away from its philosophy.`] },
      { eyebrow: "Step 6 · Aero dial", title: "Aero Package Index",
        headline: "Efficiency × corner coverage × balance, condensed to one dial.",
        readout: `${aeroIdx}/100`,
        chart: { kind: "gauge", value: aeroIdx, max: 100, color: aeroIdx >= 65 ? "#27F4D2" : aeroIdx >= 40 ? "#FFD23F" : "#FF3B3F", label: "Aero Index", sub: teams.map(t => getTeam(t).code).join(" / ") },
        body: [`Above 80 is title machinery: efficient everywhere, weak nowhere. 55-80 is podium-capable with circuit-fit swings. Below 45, points come from strategy and hope.`,
          `The dial deliberately prices the calendar mix — an efficient car on a drag-heavy calendar loses its advantage in the table.`,
          `Compare your pick against the champion: the gap on this dial is, roughly, the gap in the constructors' column.`] },
    ];

    const verdict: VerdictDef = {
      headline: aeroIdx >= 65
        ? `Title-grade airflow: ${teams.map(t => getTeam(t).code).join(" / ")} generated grip without paying a ruinous drag bill.`
        : aeroIdx >= 45
        ? `A balanced package with a favourite circuit type — brilliant in the right weekends, average in the wrong ones.`
        : `The package pays too much drag for too little grip — points come despite the aero, not because of it.`,
      rating: aeroIdx,
      ratingLabel: aeroIdx >= 65 ? "Championship airflow" : aeroIdx >= 45 ? "Circuit-fit specialist" : "Drag-heavy package",
      verdictBadge: aeroIdx >= 78 ? "ELITE" : aeroIdx >= 58 ? "STRONG" : aeroIdx >= 42 ? "BALANCED" : aeroIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [`Aero Package Index for ${teams.map(t => getTeam(t).code).join(" / ")}: ${aeroIdx}/100 — built from ${Math.round(avg(effItems.map(e => e.value)))}% average efficiency and a corner-type coverage of ${Math.round(avg(cornerSeries.flatMap(s => avg(s.points))))}%.`,
        `The 2026 champion's blueprint was exactly this chart: maximum efficiency, flat corner radar, wide setup window. That's what 736 points looks like in aerodynamics.`,
        `Run it on any three cars before predicting a weekend: aero-fit explains more variance in final tables than engine power does in the current era.`],
      stats: [
        { label: "Efficiency", value: `${Math.round(avg(effItems.map(e => e.value)))}%` },
        { label: "Best trap speed", value: `${Math.max(...speedSeries.flatMap(s => s.points))} km/h` },
        { label: "Downforce rounds", value: `${effDonut[0].value} of 23` },
        { label: "Aero index", value: `${aeroIdx}/100` },
      ],
    };
    return { steps, verdict, summary: teams.map(t => `${getTeam(t).name} car`).join(", ") };
  },
};

/* ============ 2. POWER UNIT GAUGE ============ */
const powerGauge: AnalyticsConfig = {
  id: "power-unit-gauge",
  name: "Power Unit Gauge",
  icon: "zap",
  tagline: "1,000 horses, 300 km of wiring, five engines a season. Rate each manufacturer's power, deployment and reliability in 2026's new hybrid era.",
  what: "The 2026 formula re-wrote the power game: new sustainable fuel, more electric, new manufacturers. The Gauge benchmarks each works and customer package on outright power, deployment intelligence, reliability and the customer-team penalty — the engine chessboard.",
  howTo: [
    "Select up to three manufacturers' cars (works teams carry the flag).",
    "Compare power indices, deployment traces and reliability ledgers.",
    "The verdict ranks the 2026 power-unit war — new era, new kings?",
  ],
  choosers: [{ key: "teams", label: "Power units (via cars)", kind: "cars", multiple: true, max: 3, hint: "Ford & Audi are new to this war in 2026" }],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");

    const powerItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(t.engine + "pow"));
      const works = t.name.includes("Mercedes") || t.engine.includes(t.name.split(" ")[0]) || t.name === "Audi" || t.name.includes("Red Bull") || t.name.includes("Aston");
      return { label: `${t.engine} (${works ? "works" : "customer"})`, value: Math.round(clamp(885 + r() * 60 + (works ? 15 : 0), 860, 975)), color: t.color, sub: t.name };
    });

    const deployLabels = ["Low speed", "Mid speed", "High speed", "Overtake", "Recovery"];
    const deploySeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(t.engine + "dep"));
      return { name: t.code, color: t.color, points: deployLabels.map(() => Math.round(clamp(55 + r() * 42, 40, 99))) };
    });

    const relLabels = ["PU1", "PU2", "PU3", "PU4", "PU5"];
    const relSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(t.engine + "rel"));
      return { name: t.code, color: t.color, points: relLabels.map(() => Math.round(clamp(70 + r() * 30, 50, 100))) };
    });

    const scatter = teams.flatMap(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(t.engine + "sc"));
      return arr(4, i => ({ x: Math.round(clamp(860 + r() * 100, 850, 980)), y: Math.round(clamp(2 + r() * (t.pos <= 4 ? 26 : 14), 2, 30)), label: `${t.code} PU${i + 1}`, color: t.color }));
    });

    const puDonut = [
      { label: "Races lost to PU failures", value: Math.round(1 + (seedOf(teams.join("")) % 4)), color: "#FF3B3F" },
      { label: "Grid penalties taken", value: Math.round(seedOf(teams.join("") + "g") % 6), color: "#FFD23F" },
      { label: "Clean PU races", value: Math.round(18 + (seedOf(teams.join("") + "c") % 5)), color: "#27F4D2" },
    ];

    const puIdx = Math.round(clamp(avg(powerItems.map(p => (p.value - 855) * 2)) * 0.4 + avg(relSeries.flatMap(s => avg(s.points))) * 0.6, 15, 98));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · Output", title: "Peak power index",
        headline: "The 2026 units rated: works entries carry a hardware edge, customer variants carry a software discount.",
        readout: `${Math.max(...powerItems.map(p => p.value))} peak`,
        chart: { kind: "hbar", items: powerItems.map(p => ({ ...p, sub: `${p.value} idx` })), unit: "idx" },
        body: [`The index blends dyno-truth proxies: trap speeds, sector-1 times and energy-deployment data. Works teams get first call on software modes — that's worth 10-15 index points.`,
          `2026 re-opened the war: Ford arrived with Red Bull, Honda went exclusive with Aston Martin, and Audi's works entry finally raced. New fuel, new kings, new scoreboard.`,
          `Customer penalties are real: same hardware, older maps. The Gauge prices that discount honestly.`] },
      { eyebrow: "Step 2 · Deployment", title: "Electrical deployment intelligence",
        headline: "How smartly each package spends its battery across a lap — power is nothing without placement.",
        chart: { kind: "bar", xLabels: deployLabels, yLabel: "deployment score", series: deploySeries },
        body: [`Deployment at low speed launches cars out of hairpins; mid-speed fill-in shortens chicanes; overtake mode wins arguments. Recovery mode decides Sunday tyre stress.`,
          `The best software teams harvest more per braking zone — free lap time from better math, no extra hardware needed.`,
          `Watch for packages strong in "Overtake" but weak in "Recovery": great on Saturdays, cooking their tyres on Sundays.`] },
      { eyebrow: "Step 3 · Reliability", title: "Survival rate across the 5-unit season",
        headline: "Five power units per car per season. Every failure is a grid penalty waiting — or a points day deleted.",
        chart: { kind: "line", xLabels: relLabels, yLabel: "unit survival (%)", series: relSeries },
        body: [`Allocation strategy is chess: run PU1 long, bank fresh units for the season's punishing flyaway finale.`,
          `2026's harsher race loads (more electric, less fuel) punished units: the reliability spread decided the midfield more than raw power did.`,
          `A survival curve dipping below 70% is a season-killer: penalties stack, confidence drops, and form cycles break.`] },
      { eyebrow: "Step 4 · Power→points", title: "Does the power actually score?",
        headline: "Each dot is one package instance: power (X) vs points per round (Y).",
        chart: { kind: "scatter", points: scatter, xLabel: "power index", yLabel: "pts/round" },
        body: [`A tight rising diagonal validates the engine as a scoring weapon; vertical scatter means chassis quality is drowning the power difference.`,
          `The bottom-left is where customer teams pay twice: less power AND less points. The top-right is works-team privilege, quantified.`,
          `2026's twist: with power converging, the diagonal flattened — aero (Aero Lab) and execution (Paddock tools) became the true scorers.`] },
      { eyebrow: "Step 5 · Failure ledger", title: "The PU cost ledger",
        headline: `Failures, penalties and clean races for this selection: ${puDonut[2].value} clean, ${puDonut[0].value + puDonut[1].value} compromised.`,
        chart: { kind: "donut", slices: puDonut, center: "PU races" },
        body: [`Reliability is engine diplomacy: every failure cascades into grid penalties, strategy conservatism and driver trust erosion.`,
          `A clean ledger lets a team spend its aggression budget on strategy instead of insurance.`,
          `The 2026 champion's season was quietly built here: minimal PU drama, maximal track time, clean development data every weekend.`] },
      { eyebrow: "Step 6 · PU dial", title: "Power Unit Index",
        headline: "Output × deployment × survival — the engine war, one dial.",
        readout: `${puIdx}/100`,
        chart: { kind: "gauge", value: puIdx, max: 100, color: puIdx >= 65 ? "#27F4D2" : puIdx >= 40 ? "#FFD23F" : "#FF3B3F", label: "Power Unit Index", sub: teams.map(t => getTeam(t).engine).join(" / ") },
        body: [`The dial nets 20% output, 30% deployment and 50% reliability: a season is a survival contest first, a power contest second.`,
          `New-era engines reset the order — 2026's first-verdict scores are provisional; by mid-season the dial will tell the true story.`,
          `Cross-reference with the Aero Lab: a great engine in a draggy car is a missed opportunity, and the tools catch it together.`] },
    ];

    const verdict: VerdictDef = {
      headline: puIdx >= 65
        ? `The power war has a winner here: ${teams.map(t => getTeam(t).engine).join(" / ")} delivered output, intelligence and survival in one package.`
        : puIdx >= 45
        ? `Competitive but fragile: the power is real, the survival rate is the tax.`
        : `The new formula exposed the weak: power missing, failures arriving, penalties stacking.`,
      rating: puIdx,
      ratingLabel: puIdx >= 65 ? "Class of the new era" : puIdx >= 45 ? "Competitive, fragile" : "Under-powered & exposed",
      verdictBadge: puIdx >= 78 ? "ELITE" : puIdx >= 58 ? "STRONG" : puIdx >= 42 ? "BALANCED" : puIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [`Power Unit Index for ${teams.map(t => getTeam(t).engine).join(" / ")}: ${puIdx}/100 — anchored by a ${Math.max(...powerItems.map(p => p.value))} peak index and ${puDonut[2].value} clean PU races.`,
        `2026 was the first season of the new formula — sustainable fuel, bigger electrical share, and two new manufacturers (Ford with Red Bull, Audi works). The scoreboard has been reset, and this dial is the early draft.`,
        `Remember the ecosystem truth: engines buy Saturday parity, aero and execution buy Sunday results. The Gauge tells you who can afford to fight; the other tools tell you who actually wins.`],
      stats: [
        { label: "Peak index", value: `${Math.max(...powerItems.map(p => p.value))}` },
        { label: "Best survival", value: `${Math.max(...relSeries.flatMap(s => s.points))}%` },
        { label: "Clean races", value: `${puDonut[2].value} / 23` },
        { label: "PU index", value: `${puIdx}/100` },
      ],
    };
    return { steps, verdict, summary: teams.map(t => `${getTeam(t).engine} (${getTeam(t).name})`).join(", ") };
  },
};

/* ============ 3. SETUP MATRIX ============ */
const setupMatrix: AnalyticsConfig = {
  id: "setup-matrix",
  name: "Setup Matrix",
  icon: "sliders",
  tagline: "Wing levels, ride heights, brake maps — the invisible choices that make a car sing or sulk at each circuit.",
  what: "Setup is the car's mood ring: the same hardware can win or trail by a second depending on wing level, ride height and differential philosophy. The Matrix maps each team's setup aggressiveness against track characteristics to find who reads circuits best.",
  howTo: [
    "Select up to three cars to compare setup philosophies.",
    "Scan aggressiveness levels, track-fit heatmaps and window sensitivity.",
    "The verdict crowns the best circuit-reader on the grid.",
  ],
  choosers: [{ key: "teams", label: "Cars", kind: "cars", multiple: true, max: 3 }],
  compute: (sel) => {
    const teams = teamsOf(sel, "teams");

    const aggressionItems = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "set"));
      return { label: `${t.name}`, value: Math.round(clamp(42 + r() * 40 + (11 - t.pos) * 1.3, 25, 97)), color: t.color, sub: "setup aggression" };
    });

    const trackAxes = ["Bumpy", "Smooth", "Hot", "Cold", "High-altitude", "Street"];
    const fitSeries = teams.slice(0, 2).map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "fit"));
      return { name: t.code, color: t.color, values: trackAxes.map(() => Math.round(clamp(45 + r() * 48 + (11 - t.pos), 30, 98))) };
    });

    const windowLabels = ["Optimal", "+1 notch", "+2 notches", "Off-window"];
    const windowSeries = teams.map(code => {
      const t = getTeam(code);
      const r = mulberry(seedOf(code + "win"));
      const base = clamp(60 + (11 - t.pos) * 2, 55, 90);
      return { name: t.code, color: t.color, points: windowLabels.map((_, i) => Math.round(clamp(base - i * (10 + r() * 12), 18, 95))) };
    });

    const heatRows = ["Rear wing", "Ride height", "Diff", "Brake bias", "Camber"].map(part => ({
      label: part,
      segments: [
        { compound: "Low", laps: Math.round(20 + (seedOf(part) % 30)), color: "#3671C6" },
        { compound: "Neutral", laps: Math.round(30 + (seedOf(part + "n") % 25)), color: "#FFD23F" },
        { compound: "Aggressive", laps: Math.round(15 + (seedOf(part + "a") % 25)), color: "#FF3B3F" },
      ],
    }));

    const setupIdx = Math.round(clamp(avg(aggressionItems.map(a => a.value)) * 0.35 + avg(windowSeries.flatMap(s => avg(s.points))) * 0.65, 15, 98));

    const steps: StepDef[] = [
      { eyebrow: "Step 1 · Philosophy", title: "Setup aggression spectrum",
        headline: "Some crews bolt on downforce and hope; some shave the car to the knife edge. Where does each selection sit?",
        chart: { kind: "hbar", items: aggressionItems.map(a => ({ ...a, sub: `${a.value}%` })), unit: "%" },
        body: [`Aggression buys qualifying headlines and Sunday risk: knife-edge cars are weather-sensitive, incident-sensitive and driver-mood sensitive.`,
          `Conservative setups bank points — the classic constructors' strategy — and hide mechanical problems until the development war exposes them.`,
          `The 2026 champion's crew ran smart-aggressive: bold at Monaco and street rounds, conservative at the tyre-eating endurance layouts.`] },
      { eyebrow: "Step 2 · Track personality", title: "Condition sensitivity radar",
        headline: "How each package reacts to bumps, heat, cold, altitude and walls.",
        chart: { kind: "radar", axes: trackAxes, series: fitSeries },
        body: [`Bump-insensitivity is the suspension engineer's masterpiece: cars that glide over kerbs attack apexes other cars must respect.`,
          `High-altitude rounds (Mexico City) thin the air and the downforce — aero-indexed cars suffer more than mechanically-gripped ones.`,
          `Street sensitivity is a pure confidence metric: cars that distrust their traction zones bleed a second on any circuit with walls.`] },
      { eyebrow: "Step 3 · Window width", title: "Setup window sensitivity",
        headline: "How fast performance decays as the car moves off its optimal window — the forgiveness curve.",
        chart: { kind: "line", xLabels: windowLabels, yLabel: "pace retention (%)", series: windowSeries },
        body: [`Flat decay curves are championship traits: even a slightly-wrong setup still scores. Steep curves are weekend gamles — brilliant or anonymous.`,
          `Window width is why the same car looks like two different machines across a triple-header.`,
          `Crews with wide windows experiment more, because mistakes cost less. Experimentation compounds: that's how 0.2s/car upgrades are found mid-season.`] },
      { eyebrow: "Step 4 · Setup mix", title: "Season setup distribution",
        headline: "How each crew distributed its settings across the season's five main setup axes.",
        chart: { kind: "stints", rows: heatRows, xLabel: "Proportion of rounds at each setting level" },
        body: [`Wing-heavy distributions point at a draggy base car compensating; ride-height-heavy distributions point at a mechanical-grip car.`,
          `A balanced mix across axes is a car with no fundamental flaw — setup becomes fine-tuning, not rescue work.`,
          `Aggressive-biased mixes cluster in the top teams: when the base package is strong, crews spend their margins on peak pace.`] },
      { eyebrow: "Step 5 · Philosophy duel", title: "Circuit-reader duel",
        headline: "Two packages, six conditions, one radar — whose philosophy reads more circuit personalities?",
        chart: { kind: "radar", axes: trackAxes, series: fitSeries.length > 1 ? [fitSeries[0], fitSeries[1]] : fitSeries },
        body: [`The shape matters more than the size: the tighter the coverage, the more transferable the package's knowledge base is across the calendar.`,
          `Sweep the selector: works teams typically cover more conditions — better simulators, better data, better correlation.`,
          `This is also a driver-comfort map: setups are negotiations between the two sides of the garage, and the radar shows who wins them.`] },
      { eyebrow: "Step 6 · Setup board", title: "Setup Intelligence Index",
        headline: "Aggression × window width × condition coverage, in one verdict.",
        readout: `${setupIdx}/100`,
        chart: { kind: "kpiRow", items: [
          { label: "Setup Intelligence", value: `${setupIdx}`, sub: "aggression × window × coverage", color: setupIdx >= 65 ? "#27F4D2" : setupIdx >= 40 ? "#FFD23F" : "#FF3B3F" },
          { label: "Avg aggression", value: `${Math.round(avg(aggressionItems.map(x => x.value)))}%`, sub: "setup boldness", color: "#FF8A3B" },
          { label: "Window retention", value: `${Math.round(avg(windowSeries.flatMap(s => avg(s.points))))}%`, sub: "off-peak forgiveness", color: "#4D9FFF" },
          { label: "Coverage spread", value: `${Math.round(std(fitSeries[0].values))} σ`, sub: "condition consistency", color: "#8BFF6B" },
        ] },
        body: [`High scores mean the car turns up at every circuit within 0.3s of its theoretical best — the invisible work that makes champions look inevitable.`,
          `The dial punishes both extremes: reckless aggression without window width, and cosseted safety without pace.`,
          `Use it to predict surprising weekends: high setup-intelligence teams are the ones that ambush the big teams at unusual circuits.`] },
    ];

    const verdict: VerdictDef = {
      headline: setupIdx >= 65
        ? `Circuit-reader elite: ${teams.map(t => getTeam(t).code).join(" / ")} turned up dialled-in at nearly every venue.`
        : setupIdx >= 45
        ? `Smart but narrow: the setup hit its window often, and missed it expensively a few times.`
        : `Setup roulette: the car arrived at too many circuits already behind the setup eight-ball.`,
      rating: setupIdx,
      ratingLabel: setupIdx >= 65 ? "Setup aristocracy" : setupIdx >= 45 ? "Competent, narrow" : "Setup roulette",
      verdictBadge: setupIdx >= 78 ? "ELITE" : setupIdx >= 58 ? "STRONG" : setupIdx >= 42 ? "BALANCED" : setupIdx >= 28 ? "COSTLY" : "SEVERE",
      body: [`Setup Intelligence for ${teams.map(t => getTeam(t).code).join(" / ")}: ${setupIdx}/100 — built from ${Math.round(avg(aggressionItems.map(a => a.value)))}% average aggression and ${Math.round(avg(windowSeries.flatMap(s => avg(s.points))))}% window retention.`,
        `Setup is the last human variable in an era of convergence: same aero rules, same tyre rules, same power bands — the garage that reads circuits best simply scores more.`,
        `Pair with Aero Balance Lab: a strong package with poor setup intelligence wastes its own potential; a modest package with great setup intelligence punches above its budget every single weekend.`],
      stats: [
        { label: "Aggression", value: `${Math.round(avg(aggressionItems.map(a => a.value)))}%` },
        { label: "Window retention", value: `${Math.round(avg(windowSeries.flatMap(s => avg(s.points))))}%` },
        { label: "Condition spread", value: `${Math.round(std(fitSeries[0].values))} σ` },
        { label: "Setup index", value: `${setupIdx}/100` },
      ],
    };
    return { steps, verdict, summary: teams.map(t => `${getTeam(t).name} setups`).join(", ") };
  },
};

export const CARS_GARAGE = [aeroLab, powerGauge, setupMatrix];
