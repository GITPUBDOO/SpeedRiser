"use client";

import AnalyticsPage, { type PageConfig } from "@/components/analytics/AnalyticsPage";
import { CARS_GARAGE } from "@/lib/analytics/cars-garage";
import { IMG, QUOTES } from "@/lib/images";

const config: PageConfig = {
  title: "Car's Garage",
  eyebrow: "Machine Analytics · 3 products",
  accent: "#4D9FFF",
  heroImage: IMG.battleAlt,
  what: "The Car's Garage lifts the bodywork: aero packages (grip vs drag), 2026's new-generation power units (with Ford back and Audi in), and the invisible setup choices that make cars sing or sulk. Three engineering analytics products explain why the machinery performed the way it did — and what that means for the next era.",
  why: "Engineering, decoded",
  how: [
    "Select up to three cars in each product — pit works entries against customers, champions against midfield.",
    "Compare efficiency bars, radar fingerprints and survival curves as the steps animate.",
    "Finish at the verdict gauge — the engineering report card for your selection.",
  ],
  modules: CARS_GARAGE,
  quote: {
    photo: IMG.pitAlt,
    quote: QUOTES.RUS.text,
    who: "George Russell",
    where: QUOTES.RUS.where,
    chip: "Garage voice",
    drivers: ["RUS", "PIA"],
  },
  facts: [
    [
      "At 300 km/h, an F1 car generates more downforce than its own weight — it could theoretically drive upside down in a tunnel.",
      "2026 brought sustainable fuel to F1 — the fuel is nearly fossil-free, one of the sport's biggest technical revolutions.",
      "An F1 power unit is the most thermally efficient engine in motoring — over 50% of fuel energy becomes motion.",
    ],
    [
      "Ford returned to F1 in 2026 with Red Bull Powertrains — the Blue Oval's first works presence since 2004.",
      "A single F1 chassis costs upward of $15 million before the engine — and teams build several per season.",
      "The halo can withstand 125 kN — roughly twelve tonnes of static load — in titanium-armoured safety.",
    ],
  ],
};

export default function Page() { return <AnalyticsPage config={config} />; }
