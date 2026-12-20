// ============================================================
// SPEEDRISER — Editorial & Journalism Reasoning Engine v3
// Diversified, non-templated writing using 5 distinct desk
// voices seeded deterministically per story slug. Weaves in
// REAL 2026 stats, exact GP wins, teammate gaps & quotes.
// ============================================================
import { DRIVERS, TEAMS, type Driver, type Team } from "@/lib/f1data";
import { OFFICIAL_2026_RACES } from "@/lib/dataSources";
import { QUOTES } from "@/lib/images";
import type { NewsDesk, VerifiedNewsItem } from "./newsPipeline";

export interface EditorialStatCard {
  label: string;
  value: string;
  sub: string;
  color: string;
}

export interface PitstopShot {
  num: string;
  kicker: string;
  title: string;
  body: string;
  color: string;
  linkedSlug?: string;
  linkedLabel?: string;
}

export interface EditorialArticle {
  slug: string;
  kicker: string;
  byline: string;
  voiceLabel: string;
  headline: string;
  deck: string;
  desk: NewsDesk;
  wordCount: number;
  readTimeMin: number;
  importanceScore: number;
  importanceLabel: "Must-Read" | "High Impact" | "Paddock Watch" | "Briefing";
  storyParagraphs: string[];
  featuredQuote?: { text: string; who: string; where: string; color: string };
  pitstopShots: PitstopShot[];
  thinLine: { stance: string; confidence: string; corroborated: boolean };
  watchNext: string[];
  stats: EditorialStatCard[];
  mentionedDrivers: Driver[];
  mentionedTeams: Team[];
  verificationLabel: VerifiedNewsItem["verificationLabel"];
  corroboratingSources: string[];
  publishedAt: string | null;
  sourceName: string;
  sourceUrl: string;
  productBridge: { slug: string; name: string; color: string; pitch: string };
}

const DESK_PRODUCT_MAP: Record<NewsDesk, { slug: string; name: string; color: string; pitch: string }> = {
  "Race Weekend": { slug: "race-pace-lab", name: "Race Pace Lab", color: "#E10600", pitch: "Strip away the headlines and check raw stint pace deltas." },
  Strategy: { slug: "tyre-decoder", name: "Tyre Decoder", color: "#FFD23F", pitch: "Model undercut windows, tyre cliff timing, and compound choices." },
  "Tech & Aero": { slug: "aero-balance-lab", name: "Aero Balance Lab", color: "#4D9FFF", pitch: "See how downforce efficiency and drag balance shift lap time." },
  "Drivers & Market": { slug: "driver-dna", name: "Driver DNA Print", color: "#27F4D2", pitch: "Compare racecraft, consistency, and qualifying profiles side by side." },
  "FIA & Stewards": { slug: "title-race-tracker", name: "Title Race Tracker", color: "#FF8A3B", pitch: "Trace how regulation and stewarding calls swing championship points." },
  "Formula 1": { slug: "team-form-cycle", name: "Team Form Cycle", color: "#B29BFF", pitch: "Track who actually holds momentum heading into the 2027 season." },
};

const VOICES = [
  { label: "Trackside Lens", byline: "Riser's Desk · Trackside Column" },
  { label: "Telemetry Read", byline: "Riser's Desk · Data & Pace Unit" },
  { label: "Pit-Wall Brief", byline: "Riser's Desk · Paddock Insider" },
  { label: "Straight Wire", byline: "Riser's Desk · Senior Correspondent" },
  { label: "2027 Radar", byline: "Riser's Desk · Strategy & Futures" },
] as const;

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(arr: readonly T[], seed: number, offset = 0): T {
  return arr[(seed + offset) % arr.length];
}

function detectDrivers(text: string): Driver[] {
  const lower = text.toLowerCase();
  return DRIVERS.filter(d => {
    const parts = d.name.toLowerCase().split(" ");
    const last = parts[parts.length - 1];
    return lower.includes(d.name.toLowerCase()) || (last.length >= 4 && new RegExp(`\\b${last}\\b`, "i").test(lower));
  }).slice(0, 3);
}

function detectTeams(text: string, matchedDrivers: Driver[]): Team[] {
  const lower = text.toLowerCase();
  const explicit = TEAMS.filter(t => {
    const short = t.name.toLowerCase().replace(" f1 team", "").replace(" racing", "");
    return lower.includes(t.name.toLowerCase()) || (short.length >= 4 && new RegExp(`\\b${short}\\b`, "i").test(lower));
  });
  const fromDrivers = matchedDrivers
    .map(d => TEAMS.find(t => t.code === d.teamCode))
    .filter((t): t is Team => Boolean(t));
  const seen = new Set<string>();
  return [...explicit, ...fromDrivers].filter(t => {
    if (seen.has(t.code)) return false;
    seen.add(t.code);
    return true;
  }).slice(0, 2);
}

function cleanRssExcerpt(raw: string): string {
  const stripped = raw.replace(/^RSS excerpt from .*?\. Open the original article to read more\.$/i, "").trim();
  if (!stripped) return "";
  if (stripped.endsWith("…") || stripped.endsWith("...")) {
    const noDots = stripped.replace(/(?:…|\.{3})$/, "").trim();
    const lastSentence = noDots.lastIndexOf(".");
    if (lastSentence > noDots.length * 0.45) return noDots.slice(0, lastSentence + 1).trim();
    const lastSpace = noDots.lastIndexOf(" ");
    return lastSpace > 20 ? `${noDots.slice(0, lastSpace).trim()}.` : `${noDots}.`;
  }
  return /[.!?]$/.test(stripped) ? stripped : `${stripped}.`;
}

function winsOf(driverName: string): { count: number; venues: string[] } {
  const won = OFFICIAL_2026_RACES.filter(r => r.winner === driverName);
  return { count: won.length, venues: won.map(r => r.name.replace(" GP", "")) };
}

function findConnectedStory(
  item: VerifiedNewsItem,
  allItems: VerifiedNewsItem[],
  drivers: Driver[],
  teams: Team[],
): VerifiedNewsItem | null {
  const keywords = new Set<string>();
  drivers.forEach(d => keywords.add(d.name.split(" ").slice(-1)[0].toLowerCase()));
  teams.forEach(t => keywords.add(t.name.toLowerCase().replace(" f1 team", "").replace(" racing", "")));

  const others = allItems.filter(a => a.slug !== item.slug);
  if (keywords.size > 0) {
    const hit = others.find(a => {
      const text = `${a.title} ${a.summary}`.toLowerCase();
      return [...keywords].some(k => k.length >= 4 && text.includes(k));
    });
    if (hit) return hit;
  }
  return others.find(a => a.desk === item.desk) ?? others[0] ?? null;
}

function computeImportance(item: VerifiedNewsItem, drivers: Driver[], teams: Team[]): {
  score: number;
  label: EditorialArticle["importanceLabel"];
} {
  let score = 55;
  if (item.sourceKind === "official_body" || item.sourceKind === "series_official") score += 14;
  if (item.corroboratingSources.length > 0) score += 11;
  if (item.desk === "Tech & Aero" || item.desk === "FIA & Stewards" || item.desk === "Strategy") score += 7;
  if (drivers.some(d => d.pos <= 5)) score += 8;
  if (teams.some(t => t.pos <= 4)) score += 6;
  if (/resign|sack|sign|title|champion|ban|penalty|2027|regulation|upgrade|reveal/i.test(item.title)) score += 8;
  score = Math.min(98, Math.max(46, score));
  const label: EditorialArticle["importanceLabel"] =
    score >= 86 ? "Must-Read" : score >= 74 ? "High Impact" : score >= 62 ? "Paddock Watch" : "Briefing";
  return { score, label };
}

export function buildEditorialArticle(item: VerifiedNewsItem, allItems: VerifiedNewsItem[] = []): EditorialArticle {
  const seed = hashStr(item.slug);
  const voice = VOICES[seed % VOICES.length];

  const combined = `${item.title} ${item.summary}`;
  const mentionedDrivers = detectDrivers(combined);
  const mentionedTeams = detectTeams(combined, mentionedDrivers);
  const primaryDriver = mentionedDrivers[0] ?? null;
  const secondaryDriver = mentionedDrivers[1] ?? null;
  const primaryTeam = mentionedTeams[0] ?? null;
  const connected = findConnectedStory(item, allItems, mentionedDrivers, mentionedTeams);
  const { score, label } = computeImportance(item, mentionedDrivers, mentionedTeams);
  const productBridge = DESK_PRODUCT_MAP[item.desk];
  const leadExcerpt = cleanRssExcerpt(item.summary);
  const winData = primaryDriver ? winsOf(primaryDriver.name) : { count: 0, venues: [] };

  const mateCode = primaryDriver && primaryTeam
    ? primaryTeam.drivers.find(c => c !== primaryDriver.code) ?? null
    : null;
  const mate = mateCode ? DRIVERS.find(d => d.code === mateCode) ?? null : null;
  const mateDelta = primaryDriver && mate ? primaryDriver.points - mate.points : null;

  const subjectName = primaryDriver?.name ?? primaryTeam?.name ?? "the 2027 grid";
  const rivalTeam = primaryTeam
    ? TEAMS.find(t => t.pos === (primaryTeam.pos === 1 ? 2 : primaryTeam.pos - 1)) ?? TEAMS[0]
    : TEAMS[1];

  // Pull a real sourced quote when a quoted star is involved
  const quotedEntry = primaryDriver && QUOTES[primaryDriver.code]
    ? {
        text: QUOTES[primaryDriver.code].text,
        who: primaryDriver.name,
        where: QUOTES[primaryDriver.code].where,
        color: primaryDriver.color,
      }
    : undefined;

  // ---------- DIVERSIFIED OPENING PARAGRAPH (5 distinct structures) ----------
  const p1 = pick([
    leadExcerpt
      ? `${leadExcerpt} Read it twice and you see why the paddock is buzzing — it says less about December noise and more about how teams are positioning for March 2027.`
      : `Every winter has a storyline that refuses to stay quiet. Around ${subjectName}, this one cuts straight to the question that will dominate early 2027 testing.`,
    leadExcerpt
      ? `Strip away the headlines and the core fact stays simple: ${leadExcerpt} With 24 Grands Prix packed into 2027, small ripples right now turn into championship swings by May.`
      : `${subjectName} just handed the paddock a talking point worth dissecting — not for drama, but for what it signals on the stopwatch.`,
    leadExcerpt
      ? `Here is why this matters beyond a quick scroll. ${leadExcerpt} In Formula 1, winter timing rarely lies; teams that speak loudly now usually know where their next hurdle sits.`
      : `When ${subjectName} enters the conversation under ${item.desk}, smart observers skip the soundbite and check the baseline data first.`,
    leadExcerpt
      ? `${leadExcerpt} On paper, it feels contained. In reality, heading into a relentless 24-round 2027 calendar, operational and psychological edges add up fast.`
      : `Beneath the surface chatter, this ${item.desk.toLowerCase()} note touches the exact lever deciding close midfield and podium fights in 2027.`,
    leadExcerpt
      ? `Quick reality check: ${leadExcerpt} What separates signal from off-season speculation is whether the underlying 2026 numbers back up the narrative.`
      : `Forget the exaggerated headlines around ${subjectName}. Put the actual 2026 record next to this news and a far clearer story emerges.`,
  ], seed, 0);

  // ---------- DIVERSIFIED DATA & TEAM CONTEXT ----------
  const winPhrase = winData.count > 0
    ? `including ${winData.count} official ${winData.count === 1 ? "victory" : "victories"} (${winData.venues.slice(0, 3).join(", ")}${winData.venues.length > 3 ? " & more" : ""})`
    : "still chasing a first 2026-era Sunday win";

  const p2 = primaryDriver && secondaryDriver
    ? `Put the pairing side by side and the contrast sharpens. ${primaryDriver.name} ended 2026 in P${primaryDriver.pos} on ${primaryDriver.points} points (${winPhrase}), while ${secondaryDriver.name} closed P${secondaryDriver.pos} on ${secondaryDriver.points}. Whether the headline leans toward praise or pressure, those exact tallies frame how both enter 2027.`
    : primaryTeam
      ? `Look at the numbers inside ${primaryTeam.hq}. ${primaryTeam.name} closed 2026 P${primaryTeam.pos} with ${primaryTeam.points} constructors' points on ${primaryTeam.engine} power — ${
          primaryTeam.pos === 1
            ? `holding a commanding ${primaryTeam.points - TEAMS[1].points}-point cushion over ${TEAMS[1].name}.`
            : `${Math.abs(rivalTeam.points - primaryTeam.points)} points ${primaryTeam.points < rivalTeam.points ? "behind" : "ahead of"} ${rivalTeam.name}.`
        } ${pick([
          "In a field this compressed, every uninterrupted week inside the factory is worth free tenths on Saturday.",
          "With 24 races ahead, teams that lock down direction early rarely get caught playing development catch-up.",
          "Those prize-money margins explain why leadership and clarity matter just as much as peak aero numbers.",
        ], seed, 1)}`
      : `For context, the 2026 constructors' table left Mercedes way out front on 736 points, Ferrari second on 545, and Red Bull edging McLaren 485 to 484 — literally a single point separating third and fourth. That razor margin explains why every winter move gets magnified.`;

  // ---------- DIVERSIFIED THIRD PARAGRAPH ----------
  const p3 = primaryDriver
    ? pick([
        `Zoom into ${primaryDriver.name}'s individual ledger: P${primaryDriver.pos}, ${primaryDriver.points} points, ${winPhrase}${mate && mateDelta !== null ? `, and ${mateDelta >= 0 ? "+" : ""}${mateDelta} points against ${mate.name}` : ""}. Those are the benchmarks every claim gets measured against when the lights go out in 2027.`,
        `For ${primaryDriver.name}, context beats hot takes. Finishing P${primaryDriver.pos} (${primaryDriver.points} pts${mate && mateDelta !== null ? `, ${mateDelta >= 0 ? "+" : ""}${mateDelta} vs ${mate.code}` : ""}) sets a firm expectation floor — anything short of building on it early next spring invites fresh scrutiny.`,
        `${primaryDriver.name} arrives at 2027 carrying real 2026 evidence: ${winPhrase} and ${primaryDriver.points} points in the bank. Reputation moves fast in this paddock, but stopwatch consistency over 23–24 Sundays always wins the argument.`,
      ], seed, 2)
    : pick([
        `The real test for any ${item.desk.toLowerCase()} story is simple: does it shift qualifying confidence, tyre thermal life, or pit-wall execution? If it touches one of those three, remember it when pre-season testing starts.`,
        `Off-track stories win winter headlines; Friday long runs win championships. Keeping track of how narratives connect across teams prevents reacting to every isolated quote.`,
        `Across a 24-race calendar, fatigue and execution errors punish teams with internal noise. That is the quiet edge this storyline points toward.`,
      ], seed, 3);

  // ---------- DIVERSIFIED CLOSING PARAGRAPH ----------
  const p4 = pick([
    `Bottom line? Bookmark the headline, skip the panic, and re-check this thread after the first five rounds of 2027. Real pace always tells on winter narratives.`,
    `The smart read is patience. Watch how ${subjectName} converts talk into clean Friday-to-Sunday execution once Melbourne and the early flyaways arrive.`,
    `Next checkpoint: pre-season testing mileage and long-run balance. Until the stopwatch turns green, treat quotes as clues — not verdicts.`,
    `Keep an eye on the ripple effects over the next few weeks. In modern Formula 1, the real advantage is almost always won quietly before Round 1.`,
  ], seed, 4);

  const storyParagraphs = [p1, p2, p3, p4];
  const wordCount = storyParagraphs.join(" ").split(/\s+/).filter(Boolean).length;

  // ---------- 6 DIVERSIFIED PITSTOP SHOTS ----------
  const pitstopShots: PitstopShot[] = [
    {
      num: "01",
      kicker: pick(["The Hook", "Quick Take", "In One Line"], seed, 0),
      title: pick(["What just happened", "The real headline", "Core storyline"], seed, 1),
      body: leadExcerpt ? leadExcerpt.slice(0, 145) : `${subjectName} just sparked a notable ${item.desk.toLowerCase()} debate heading into 2027.`,
      color: "#E10600",
    },
    {
      num: "02",
      kicker: "Earlier on the Grid",
      title: connected ? "Connected storyline" : "Season backdrop",
      body: connected
        ? `${connected.displayTitle ?? connected.title} — tied to the same unfolding ${connected.desk.toLowerCase()} thread.`
        : "Follows a fierce 2026 campaign where 1 point separated Red Bull (485) and McLaren (484).",
      color: "#4D9FFF",
      linkedSlug: connected?.slug,
      linkedLabel: connected ? "Open connected story" : undefined,
    },
    {
      num: "03",
      kicker: "The Receipt",
      title: "Verified 2026 numbers",
      body: primaryDriver
        ? `${primaryDriver.name}: P${primaryDriver.pos}, ${primaryDriver.points} pts, ${winData.count} win${winData.count === 1 ? "" : "s"}${mate && mateDelta !== null ? ` (${mateDelta >= 0 ? "+" : ""}${mateDelta} vs ${mate.code})` : ""}.`
        : primaryTeam
          ? `${primaryTeam.name}: P${primaryTeam.pos} WCC · ${primaryTeam.points} pts · ${primaryTeam.engine} power.`
          : "2026 table: MER 736 · FER 545 · RBR 485 · MCL 484.",
      color: "#27F4D2",
    },
    {
      num: "04",
      kicker: pick(["Unspoken Angle", "Between the Lines", "Hidden Clue"], seed, 2),
      title: pick(["What nobody's saying", "The quieter story", "Look one layer deeper"], seed, 3),
      body: pick([
        "Winter comments often serve as contract leverage or internal messaging — always check race-trim data first.",
        "Headlines love peak speed. Podiums are quietly banked on traction, braking stability, and pit-wall calm.",
        "Small cultural or directional shifts in January show up as big consistency gaps by Round 6.",
      ], seed, 1),
      color: "#FF7AC8",
    },
    {
      num: "05",
      kicker: "Grid Ripple",
      title: "Who feels the heat",
      body: primaryTeam
        ? `${rivalTeam.name} and midfield rivals will watch closely whether this sharpens or distracts ${primaryTeam.name} before March.`
        : "Every triple-header in the 24-race 2027 calendar rewards teams that keep noise out of the garage.",
      color: "#FF8A3B",
    },
    {
      num: "06",
      kicker: "The Call",
      title: "SPEEDRISER 2027 prediction",
      body: primaryTeam && primaryTeam.pos === 1
        ? `Prediction: ${primaryTeam.name} starts 2027 as the target — rivals must close the gap by mid-season.`
        : primaryTeam
          ? `Prediction: Judge ${primaryTeam.name}'s real answer by Round 5. A clean spring swing flips the whole narrative.`
          : "Prediction: This thread turns from opinion into hard numbers the moment 2027 testing goes green.",
      color: "#FFD23F",
    },
  ];

  const thinLine = {
    stance: `${voice.label}: Judge ${subjectName} on repeatable 2027 race pace, not winter volume.`,
    confidence:
      item.corroboratingSources.length > 0
        ? `Cross-checked across ${item.corroboratingSources.length + 1} wires (${item.sourceName}, ${item.corroboratingSources.join(", ")})`
        : `${item.verificationLabel} · single wire (${item.sourceName})`,
    corroborated: item.corroboratingSources.length > 0 || item.sourceKind !== "reputable_publisher",
  };

  const watchNext = [
    primaryTeam
      ? `Track ${primaryTeam.name}'s reliability mileage and stint consistency in early 2027 testing.`
      : "Watch which teams hit clean aero correlation straight out of the garage in testing.",
    primaryDriver
      ? `Compare ${primaryDriver.name}'s opening 5-round qualifying gap and Sunday output vs 2026.`
      : "Check Melbourne's opening qualifying margins for who turned winter prep into tenths.",
    item.desk === "FIA & Stewards"
      ? "Monitor for any clarifying FIA technical directive ahead of Round 1."
      : "Revisit this call once official 2027 timing sheets replace speculation with stopwatch truth.",
  ];

  const stats: EditorialStatCard[] = [
    { label: "Impact Score", value: `${score}/100`, sub: item.desk, color: score >= 80 ? "#E10600" : "#27F4D2" },
  ];
  if (primaryDriver) {
    stats.push({ label: primaryDriver.name, value: `P${primaryDriver.pos} · ${primaryDriver.points} pts`, sub: `${winData.count} win${winData.count === 1 ? "" : "s"} in 2026`, color: primaryDriver.color });
  }
  if (primaryTeam) {
    stats.push({ label: primaryTeam.name, value: `P${primaryTeam.pos} · ${primaryTeam.points} pts`, sub: `${primaryTeam.engine} power`, color: primaryTeam.color });
  }
  stats.push({ label: "Desk Voice", value: voice.label, sub: `${wordCount} words`, color: "#FFD23F" });

  return {
    slug: item.slug,
    kicker: `SPEEDRISER Journal · ${item.desk}`,
    byline: voice.byline,
    voiceLabel: voice.label,
    headline: item.displayTitle ?? item.title,
    deck: `A crisp ${wordCount}-word read in our ${voice.label} voice — backed by 2026 receipts, 6 Pitstop Shots, and a clear 2027 call.`,
    desk: item.desk,
    wordCount,
    readTimeMin: Math.max(2, Math.round(wordCount / 180)),
    importanceScore: score,
    importanceLabel: label,
    storyParagraphs,
    featuredQuote: quotedEntry,
    pitstopShots,
    thinLine,
    watchNext,
    stats: stats.slice(0, 4),
    mentionedDrivers,
    mentionedTeams,
    verificationLabel: item.verificationLabel,
    corroboratingSources: item.corroboratingSources,
    publishedAt: item.publishedAt,
    sourceName: item.sourceName,
    sourceUrl: item.link,
    productBridge,
  };
}
