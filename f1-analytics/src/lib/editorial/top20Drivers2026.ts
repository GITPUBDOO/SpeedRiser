// ============================================================
// SPEEDRISER · RISER'S DESK — Top 20 F1 Drivers of 2026
// Original editorial ranking powered by official 2026 standings
// and verified race winners (f1data.ts + dataSources.ts),
// adjusted transparently for car strength and teammate delta.
// ============================================================
import { DRIVERS, TEAMS, type Driver, type Team } from "@/lib/f1data";
import { OFFICIAL_2026_RACES } from "@/lib/dataSources";

export interface Top20Entry {
  rank: number;
  championshipPos: number;
  deltaVsChamp: number; // + moved up vs standings, - dropped
  driver: Driver;
  team: Team;
  wins: number;
  teamSharePct: number;
  teammateCode: string | null;
  teammateName: string | null;
  teammatePtsDelta: number | null;
  scores: {
    output: number;       // 0-100 from official championship points
    carAdjusted: number;  // 0-100 rewarding outperforming machinery tier
    teammate: number;     // 0-100 head-to-head points margin vs teammate
    record: number;       // 0-100 wins & peak ceiling signal
    total: number;        // weighted Riser's Desk Index /100
  };
  tier: "S-Tier" | "A-Tier" | "B-Tier" | "C-Tier";
  badge: string;
  headline: string;
  verdict: string;
  definingMoment: string;
}

const EDITORIAL_NOTES: Record<string, { badge: string; headline: string; verdict: string; moment: string }> = {
  ANT: {
    badge: "Youngest Champion Ever",
    headline: "A generational debut crowned four rounds early.",
    verdict: "At 20 years and 68 days, Kimi Antonelli didn't just inherit the quickest car — he bent the entire 2026 season around his composure. Double-digit wins and a 148-point margin over George Russell make this one of the most complete title campaigns in modern F1.",
    moment: "Clinching the 2026 World Championship at Mexico City with four rounds to spare.",
  },
  VER: {
    badge: "Maximum Extraction",
    headline: "Relentless grit kept Red Bull in the fight to Abu Dhabi.",
    verdict: "Even without Mercedes' peak package, Max Verstappen dragged the Red Bull-Ford to P2 in the standings and closed the year with a crushing late-season surge. His 211-point gap over Isack Hadjar remains the fiercest benchmark on the grid.",
    moment: "Back-to-back brilliance through Sepang, Singapore, Mexico City, Las Vegas, and Abu Dhabi.",
  },
  RUS: {
    badge: "Clinical Front-Runner",
    headline: "Three wins, rock-solid Sundays, and a title-grade baseline.",
    verdict: "George Russell delivered P3 in the championship and helped lock up Mercedes' ninth constructors' crown. While Antonelli found the extra gear on championship Sundays, Russell's Saturday sharpness and error-free consistency set an elite standard.",
    moment: "Opening the 2026 campaign with victory in Melbourne and adding Baku to his tally.",
  },
  NOR: {
    badge: "Precision Racer",
    headline: "McLaren's spearhead who kept the fight fiercely alive.",
    verdict: "Lando Norris outscored Oscar Piastri by 84 points while taking three marquee wins — Hungary, Zandvoort, and Interlagos. On raw race execution, Norris consistently pulled McLaren into battles their car barely had rights to win.",
    moment: "A commanding wet-and-dry masterclass to win the São Paulo Grand Prix.",
  },
  HAM: {
    badge: "Ferrari Resurgence",
    headline: "Proving class is permanent in Maranello red.",
    verdict: "Lewis Hamilton topped Ferrari's internal battle by 21 points and delivered a vintage Spanish-crowd triumph in Barcelona. Across a demanding 23-round year, his racecraft and tyre sensitivity remained among the sharpest in the paddock.",
    moment: "Claiming victory at the Barcelona-Catalunya Grand Prix in Ferrari red.",
  },
  LEC: {
    badge: "Qualifying Artist",
    headline: "Blistering one-lap speed and a classic Silverstone triumph.",
    verdict: "Charles Leclerc kept Ferrari's garage razor close all season long, falling just 21 points shy of Hamilton. Whenever the Ferrari window opened on Saturday, Leclerc turned it into pure spectacle on Sunday.",
    moment: "Standing on the top step at Silverstone after mastering the British Grand Prix.",
  },
  PIA: {
    badge: "Ice-Cold Closer",
    headline: "Quietly banking points when chaos hits everyone else.",
    verdict: "Oscar Piastri may not always dominate the highlight reel, but 200 points and clutch podiums — including P2 in Abu Dhabi — underlined why McLaren trusts him in high-pressure fights.",
    moment: "Closing the finale with a calm runner-up finish under the Yas Marina lights.",
  },
  HAD: {
    badge: "Breakout Sophomore",
    headline: "Holding his nerve beside the toughest teammate in F1.",
    verdict: "Stepping into the second Red Bull seat is the hardest job in motorsport. Isack Hadjar scored 130 points, banked key podiums, and helped Red Bull beat McLaren by a single constructors' point.",
    moment: "Podium pace in São Paulo and topping post-season testing in Abu Dhabi.",
  },
  LAW: {
    badge: "Midfield Leader",
    headline: "Turning Racing Bulls into best-of-the-rest contenders.",
    verdict: "Liam Lawson spearheaded Racing Bulls with 91 points — more than double his nearest garage rival — consistently punching well inside the top ten and keeping the team firmly P5 in the standings.",
    moment: "Sustaining relentless midfield scoring to anchor P5 for Faenza.",
  },
  GAS: {
    badge: "Alpine Anchor",
    headline: "Calm, opportunistic, and relentless in the midfield scrap.",
    verdict: "Pierre Gasly delivered 54 of Alpine's 89 points, dragging the Enstone package out of traffic and capitalizing on every messy Sunday.",
    moment: "Outscoring teammate Colapinto across the full 23-round campaign.",
  },
  LIN: {
    badge: "Rookie Spark",
    headline: "Fearless racecraft straight out of the gate.",
    verdict: "Arvid Lindblad banked 38 points in a demanding midfield battle — a sharp, confident first-year statement that signals genuine future upside inside the Red Bull family.",
    moment: "Multiple calm top-ten finishes against seasoned F1 veterans.",
  },
  COL: {
    badge: "Fearless Racer",
    headline: "Close enough to keep Gasly honest every weekend.",
    verdict: "With 35 points alongside an established leader in Pierre Gasly, Franco Colapinto proved he belongs on the permanent grid with sharp overtaking and tidy race pace.",
    moment: "Matching Alpine's lead car on pure Sunday rhythm through the flyaways.",
  },
  BEA: {
    badge: "Haas Standard-Bearer",
    headline: "Carrying three-quarters of Haas's season haul.",
    verdict: "Oliver Bearman racked up 24 of Haas's 32 constructor points, outperforming his teammates by a wide margin and consistently finding Q2/Q3 pace others left behind.",
    moment: "Leading the Haas charge all season with fearless wheel-to-wheel poise.",
  },
  BOR: {
    badge: "Audi Pioneer",
    headline: "Edge over a veteran benchmark in Audi's debut year.",
    verdict: "Edging Nico Hulkenberg 15–14 in Audi's very first works season is no small feat. Gabriel Bortoleto blended patience with sharp opportunism to put Audi firmly on the board.",
    moment: "Beating a fiercely experienced teammate across a full debut campaign.",
  },
  HUL: {
    badge: "Steady Hand",
    headline: "Essential feedback for Audi's long-term climb.",
    verdict: "Nico Hulkenberg contributed 14 points and invaluable development direction as Audi settled into life as a full Formula 1 manufacturer.",
    moment: "Turning tricky midfield qualifying sessions into crucial inaugural Audi points.",
  },
  SAI: {
    badge: "Grove Builder",
    headline: "Leading Williams through a rebuilding season.",
    verdict: "Carlos Sainz outscored Alexander Albon 11–5 while guiding Williams' technical reset — extracting points whenever the track layout suited Grove's package.",
    moment: "Delivering crucial double-digit points leadership for Williams.",
  },
  OCO: {
    badge: "Gritty Fighter",
    headline: "Hard-earned points in the tightest midfield pack.",
    verdict: "Esteban Ocon battled through a choppy campaign to add 7 points, never backing down in dense DRS trains and low-margin Sundays.",
    moment: "Clawing back critical points in high-attrition weekends.",
  },
  ALO: {
    badge: "Ageless Benchmark",
    headline: "Scoring 100% of Aston Martin's 2026 points.",
    verdict: "When a car only yields 7 points all year and one driver scores every single one of them, the numbers speak loudly. Fernando Alonso's racecraft remains a masterclass in extraction.",
    moment: "Single-handedly carrying Aston Martin's entire 2026 constructor tally.",
  },
  ALB: {
    badge: "Team Player",
    headline: "Fighting for scraps in a tough Williams year.",
    verdict: "Alexander Albon picked up 5 points and stayed constructive through Williams' development cycle, pushing the team's weekend execution forward.",
    moment: "Banking vital points to keep Williams clear of Aston Martin and Cadillac.",
  },
  TSU: {
    badge: "Resilient Campaigner",
    headline: "A single point that still tells a story of grit.",
    verdict: "Despite limited opportunities in a shifting seat landscape, Yuki Tsunoda kept fighting for marginal gains and locked in a hard-earned top-twenty finish.",
    moment: "Refusing to stop pushing for top-ten returns every time he hit the track.",
  },
};

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

export function buildTop20Drivers2026(): Top20Entry[] {
  const winCounts = new Map<string, number>();
  for (const r of OFFICIAL_2026_RACES) {
    winCounts.set(r.winner, (winCounts.get(r.winner) ?? 0) + 1);
  }

  const maxPts = Math.max(...DRIVERS.map(d => d.points), 1);

  const rawEntries = DRIVERS.slice(0, 20).map(driver => {
    const team = TEAMS.find(t => t.code === driver.teamCode)!;
    const wins = winCounts.get(driver.name) ?? 0;
    const teamSharePct = team.points > 0 ? Math.round((driver.points / team.points) * 100) : 0;

    // Identify primary teammate from team.drivers array
    const mateCode = team.drivers.find(c => c !== driver.code) ?? null;
    const mate = mateCode ? DRIVERS.find(d => d.code === mateCode) ?? null : null;
    const teammatePtsDelta = mate ? driver.points - mate.points : null;

    // 1. Output score (official points curve)
    const output = clamp(Math.round(Math.pow(driver.points / maxPts, 0.55) * 100));

    // 2. Car-adjusted score: rewards higher % share of team points + midfield overperformance
    const carTierFactor = team.pos <= 4 ? 0.92 : team.pos <= 6 ? 1.08 : 1.18;
    const carAdjusted = clamp(Math.round((Math.min(100, teamSharePct * 1.18) * 0.72 + (driver.points > 0 ? 28 : 8)) * carTierFactor));

    // 3. Teammate delta score (50 = even, up to 100 for dominant advantage)
    const teammate = mate
      ? clamp(Math.round(50 + ((driver.points - mate.points) / Math.max(driver.points + mate.points, 20)) * 55))
      : 55;

    // 4. Season record score (verified 2026 wins + championship standing ceiling)
    const record = clamp(Math.round(Math.min(60, wins * 8 + (wins > 0 ? 12 : 0)) + (1 - (driver.pos - 1) / 22) * 42));

    // Weighted Riser's Desk Index
    const total = clamp(
      Math.round(output * 0.34 + carAdjusted * 0.28 + teammate * 0.20 + record * 0.18),
    );

    const tier: Top20Entry["tier"] =
      total >= 86 ? "S-Tier" : total >= 72 ? "A-Tier" : total >= 58 ? "B-Tier" : "C-Tier";

    const note = EDITORIAL_NOTES[driver.code] ?? {
      badge: "2026 Contender",
      headline: `${driver.name}'s 2026 season in focus.`,
      verdict: `Finished P${driver.pos} with ${driver.points} points for ${team.name}.`,
      moment: `Consistent effort across the 23-round 2026 calendar.`,
    };

    return {
      championshipPos: driver.pos,
      driver,
      team,
      wins,
      teamSharePct,
      teammateCode: mate?.code ?? null,
      teammateName: mate?.name ?? null,
      teammatePtsDelta,
      scores: { output, carAdjusted, teammate, record, total },
      tier,
      badge: note.badge,
      headline: note.headline,
      verdict: note.verdict,
      definingMoment: note.moment,
    };
  });

  // Sort by Riser's Desk Index descending (tie-break by official points)
  rawEntries.sort((a, b) => b.scores.total - a.scores.total || b.driver.points - a.driver.points);

  return rawEntries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    deltaVsChamp: entry.championshipPos - (idx + 1),
  }));
}

export const RISERS_DESK_METHODOLOGY = [
  { label: "Championship Output", weight: "34%", color: "#27F4D2", desc: "Normalized official 2026 points haul on a diminishing curve so midfield standouts stay visible." },
  { label: "Car-Adjusted Share", weight: "28%", color: "#FFD23F", desc: "Weighted share of constructor points with a modest multiplier for teams outside the top four." },
  { label: "Teammate Benchmark", weight: "20%", color: "#FF7AC8", desc: "Internal garage points delta — the fairest equal-machinery comparison in Formula 1." },
  { label: "2026 Race Record", weight: "18%", color: "#E10600", desc: "Verified official 2026 Grand Prix victories combined with season-long classification strength." },
] as const;

