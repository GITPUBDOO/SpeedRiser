"use client";

import AnalyticsPage, { type PageConfig } from "@/components/analytics/AnalyticsPage";
import { PADDOCK_CORNER } from "@/lib/analytics/paddock-corner";
import { IMG, QUOTES } from "@/lib/images";

const config: PageConfig = {
  title: "Paddock Corner",
  eyebrow: "Team Analytics · 3 products",
  accent: "#FFD23F",
  heroImage: IMG.pitAlt,
  what: "Paddock Corner is the team-ops room: how championship campaigns breathe (form cycles), how factories convert upgrades into points (the development war), and how much of a car's pace actually becomes championship currency (points efficiency). The 2026 constructors' fight — Mercedes 736, Ferrari 545, Red Bull 485, McLaren 484 — gets decoded here.",
  why: "Team HQ decoded",
  how: [
    "Select up to three teams in each product's customizer — favourites, rivals or underdogs.",
    "Follow the animated steps: season curves, momentum blocks, correlation maps and efficiency gauges.",
    "Export the verdict PDF as your team's end-of-season report card.",
  ],
  modules: PADDOCK_CORNER,
  quote: {
    photo: IMG.pit,
    quote: QUOTES.VER.text,
    who: "Max Verstappen",
    where: QUOTES.VER.where,
    chip: "Paddock voice",
    drivers: ["VER", "HAD"],
  },
  facts: [
    [
      "A modern F1 team designs, builds and re-tests a car across the season — some parts live for one weekend only.",
      "Wind tunnel time is rationed by championship position: the leading team gets the least — rules designed to close the field.",
      "F1 teams transport around 40 tonnes of equipment to every flyaway race — the paddock is a travelling city.",
    ],
    [
      "The 2026 constructors' top four were covered by just 252 points — tighter than the raw table suggests.",
      "Prize money in F1 is distributed by constructors' position — every place is worth tens of millions over a season.",
      "A single upgrade package can cost more than a luxury sports car — and add a tenth of a second.",
    ],
  ],
};

export default function Page() { return <AnalyticsPage config={config} />; }
