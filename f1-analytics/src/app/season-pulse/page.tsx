"use client";

import AnalyticsPage, { type PageConfig } from "@/components/analytics/AnalyticsPage";
import { SEASON_PULSE } from "@/lib/analytics/season-pulse";
import { IMG, QUOTES } from "@/lib/images";

const config: PageConfig = {
  title: "Season Pulse",
  eyebrow: "Championship Analytics · 3 products",
  accent: "#FF8A3B",
  heroImage: IMG.heroWide,
  what: "Season Pulse is the history room: the 2026 title race reconstructed round by round (how a 20-year-old rewrote the record books), momentum forecasting for any team's next block, and the points pyramid showing where championships are actually banked. The youngest coronation in F1 history, archived in analytics.",
  why: "History, measured",
  how: [
    "Trace the champion and rivals in Title Race Tracker — curves, swings and the coronation gauge.",
    "Use Momentum Forecast to weight recent form and project the next block for any team.",
    "Decompose campaigns in Points Pyramid, then export premium PDFs of your favourite verdicts.",
  ],
  modules: SEASON_PULSE,
  quote: {
    photo: IMG.heroTall,
    quote: QUOTES.NOR.text,
    who: "Lando Norris",
    where: QUOTES.NOR.where,
    chip: "Season voice",
    drivers: ["NOR", "PIA"],
  },
  facts: [
    [
      "Antonelli clinched the 2026 title with four rounds to spare — a dominance margin in an era built for close racing.",
      "The 2026 constructors' fight ended 485 to 484 for third place — a single point between Red Bull and McLaren.",
      "Mercedes' ninth constructors' crown ties the sport's all-time great dynasties into a single silver thread.",
    ],
    [
      "Saudi Arabia's cancellation made 2026 a 23-round championship — the calendar's first geopolitical edit in years.",
      "The oldest record Antonelli broke — youngest champion — had stood since Vettel's 2010 heroics at Red Bull.",
      "A maximum-score season (win + fastest lap every round) is 695 points — 2026's champion banked 427 of them.",
    ],
  ],
};

export default function Page() { return <AnalyticsPage config={config} />; }
