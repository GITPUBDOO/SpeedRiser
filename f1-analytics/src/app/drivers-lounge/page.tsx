"use client";

import AnalyticsPage, { type PageConfig } from "@/components/analytics/AnalyticsPage";
import { DRIVERS_LOUNGE } from "@/lib/analytics/drivers-lounge";
import { IMG, QUOTES } from "@/lib/images";

const config: PageConfig = {
  title: "Driver's Lounge",
  eyebrow: "Driver Analytics · 3 products",
  accent: "#27F4D2",
  heroImage: IMG.battle,
  what: "The Driver's Lounge profiles the 2026 grid's personalities in numbers: DNA fingerprints (pace, aggression, tyre care, nerve), one-lap violence on Saturdays (Qualifying Mastery), and the sport's purest contest — the same-garage duel. Click driver chips anywhere on SPEEDRISE to open their glassy spotlight card with stats and real quotes.",
  why: "The grid, personified",
  how: [
    "Choose drivers in each customizer — compare a champion, a rival or a teammate pairing.",
    "Walk the radars, rhythm charts and duel scoreboards through their animated steps.",
    "Tap any driver chip (like ANT or VER) anywhere on the platform to open their spotlight card.",
  ],
  modules: DRIVERS_LOUNGE,
  quote: {
    photo: IMG.heroWide,
    quote: QUOTES.LEC.text,
    who: "Charles Leclerc",
    where: QUOTES.LEC.where,
    chip: "Lounge voice",
    drivers: ["LEC", "HAM"],
  },
  facts: [
    [
      "A driver reacts to overtakes in about 0.2 seconds — an F1 reflex is a physiological superpower.",
      "Champions' helmet paint schemes are trademarked — some designs are worth seven figures in merchandise.",
      "Rookie drivers historically lose ~2kg over a debut season just from stress sweating alone.",
    ],
    [
      "The youngest champion before 2026 was Vettel at 23y 133d — Antonelli beat the record by more than three years.",
      "An F1 driver takes roughly 2,500 gear shifts per street-circuit race — each one a decision.",
      "The 2026 top five finished within 152 points — the tightest front pack since the hybrid era began.",
    ],
  ],
};

export default function Page() { return <AnalyticsPage config={config} />; }
