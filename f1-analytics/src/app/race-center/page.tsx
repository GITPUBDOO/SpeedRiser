"use client";

import AnalyticsPage, { type PageConfig } from "@/components/analytics/AnalyticsPage";
import { RACE_CENTER } from "@/lib/analytics/race-center";
import { IMG, QUOTES } from "@/lib/images";

const config: PageConfig = {
  title: "Race Center",
  eyebrow: "Sunday Analytics · 3 products",
  accent: "#E10600",
  heroImage: IMG.pit,
  what: "The Race Center is where Grand Prix Sundays are dissected: tyre strategies that won races, raw race pace stripped of luck, and the overtaking art that decided position battles. Three deep analytics products run any round of the 2026 season through six animated steps to a graded verdict.",
  why: "Where races are won",
  how: [
    "Pick a product below — each one starts with a customizer: choose your round, drivers or compounds.",
    "Watch 6 steps decode the analytics with animated charts, then read the final verdict card.",
    "Happy with the verdict? Export it as a premium PDF report for your collection.",
  ],
  modules: RACE_CENTER,
  quote: {
    photo: IMG.battle,
    quote: QUOTES.ANT.text,
    who: "Kimi Antonelli",
    where: QUOTES.ANT.where,
    chip: "World Champion",
    drivers: ["ANT", "RUS"],
  },
  facts: [
    [
      "F1 tyres are designed to deliberately degrade — grip peaks for a handful of laps, then surrenders by design.",
      "The undercut works because fresh tyres can be worth over a second a lap — enough to pay off a 20-second pit lane visit in a few tours.",
      "Tyre blankets warm race rubber toward 70-90°C — outside that window, a compound behaves like a different, slower tyre.",
    ],
    [
      "Track temperature swings of 10°C can flip a race's dominant compound — the pit wall watches thermometers as closely as lap times.",
      "Slick tyres have no treads: every square centimetre is contact patch, which is why a damp track punishes them so violently.",
      "An F1 tyre's contact patch is roughly the size of an adult palm — four palms carry 5G of cornering force.",
    ],
  ],
};

export default function Page() { return <AnalyticsPage config={config} />; }
