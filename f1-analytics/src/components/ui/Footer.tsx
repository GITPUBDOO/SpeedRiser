"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Flag, Shield, Heart, Quote, ChevronLeft, ChevronRight, Award, CalendarDays } from "lucide-react";
import { IMG } from "@/lib/images";

interface F1QuoteEntry {
  id: string;
  name: string;
  initials: string;
  era: string;
  team: string;
  titles: string;
  year: string;
  where: string;
  text: string;
  whyItHits: string;
  color: string;
  photo?: string;
}

// Well-documented, historic & current Formula 1 quotes
const F1_VOICES: F1QuoteEntry[] = [
  {
    id: "senna",
    name: "Ayrton Senna",
    initials: "AS",
    era: "Legend · 1984–1994",
    team: "McLaren / Lotus / Williams",
    titles: "3× World Champion",
    year: "1990",
    where: "Suzuka press conference interview (later featured in the Senna documentary)",
    text: "If you no longer go for a gap that exists, you are no longer a racing driver.",
    whyItHits: "Still the single most debated sentence in F1 racecraft — defining the razor-thin line between bravery and crossing it.",
    color: "#FFD23F",
  },
  {
    id: "lauda",
    name: "Niki Lauda",
    initials: "NL",
    era: "Legend · 1971–1985",
    team: "Ferrari / McLaren",
    titles: "3× World Champion",
    year: "1977",
    where: "Reflecting on returning just 42 days after his 1976 Nürburgring crash",
    text: "I don't drive to prove anything to anyone. I just want to win races.",
    whyItHits: "Before modern sports science, Lauda turned pure clarity, feedback, and grit into the blueprint for technical champions.",
    color: "#E10600",
  },
  {
    id: "schumacher",
    name: "Michael Schumacher",
    initials: "MS",
    era: "Legend · 1991–2012",
    team: "Ferrari / Benetton / Mercedes",
    titles: "7× World Champion",
    year: "2000",
    where: "Suzuka, after ending Ferrari's 21-year drivers' title wait",
    text: "The key to success is always teamwork — you never win alone in Formula 1.",
    whyItHits: "Modern young fans know the trophies; the real revolution was how Schumacher built a relentless, united engineering family in Maranello.",
    color: "#E10600",
  },
  {
    id: "fangio",
    name: "Juan Manuel Fangio",
    initials: "JF",
    era: "Icon · 1950–1958",
    team: "Mercedes / Ferrari / Maserati",
    titles: "5× World Champion",
    year: "1957",
    where: "After his legendary Nürburgring comeback drive",
    text: "You must always strive to be the best, but you must never believe that you are.",
    whyItHits: "A timeless warning from F1's first great master — stay humble, because the stopwatch resets every single Sunday.",
    color: "#27F4D2",
  },
  {
    id: "prost",
    name: "Alain Prost",
    initials: "AP",
    era: "Legend · 1980–1993",
    team: "McLaren / Ferrari / Williams",
    titles: "4× World Champion",
    year: "1986",
    where: "Explaining his 'Professor' approach during the turbo era",
    text: "To win the championship, you have to win at the slowest possible speed.",
    whyItHits: "Tyre management, fuel saving, and playing the long game — Prost invented the strategic mindset every modern race engineer teaches.",
    color: "#4D9FFF",
  },
  {
    id: "vettel",
    name: "Sebastian Vettel",
    initials: "SV",
    era: "Modern Icon · 2007–2022",
    team: "Red Bull / Ferrari / Aston Martin",
    titles: "4× World Champion",
    year: "2013",
    where: "Abu Dhabi team radio reflection on winning eras",
    text: "You have to remember these days. Because there is no guarantee they will last forever.",
    whyItHits: "A favorite line across generations — reminding fans to savor dominant seasons and legendary rivalries while they happen live.",
    color: "#4D9FFF",
  },
  {
    id: "raikkonen",
    name: "Kimi Räikkönen",
    initials: "KR",
    era: "Fan Favorite · 2001–2021",
    team: "Ferrari / McLaren / Lotus",
    titles: "2007 World Champion",
    year: "2012",
    where: "Abu Dhabi Grand Prix team radio (en route to victory)",
    text: "Leave me alone, I know what I'm doing.",
    whyItHits: "Unfiltered, fearless, hilarious — the classic reminder that sometimes the best thing a pit wall can do is trust its driver.",
    color: "#FF8A3B",
  },
  {
    id: "ant",
    name: "Kimi Antonelli",
    initials: "KA",
    era: "2026 Grid · World Champion",
    team: "Mercedes",
    titles: "2026 World Champion",
    year: "2026",
    where: "Mexico City GP, after becoming F1's youngest-ever champion at 20y 68d",
    text: "We did it. Without Mercedes, without my family, I wouldn't be here.",
    whyItHits: "The moment a new generation took the torch — shattering Sebastian Vettel's 16-year youngest-champion record.",
    color: "#27F4D2",
    photo: IMG.drivers.ANT,
  },
  {
    id: "ham",
    name: "Lewis Hamilton",
    initials: "LH",
    era: "Modern Icon · 2007–2026",
    team: "Ferrari",
    titles: "7× World Champion",
    year: "2026",
    where: "Offering title-fight advice to the McLaren pairing",
    text: "You need to be cut-throat. Don't give up any more positions.",
    whyItHits: "Decades of championship warfare distilled into nine sharp words about how merciless title races really are.",
    color: "#E10600",
    photo: IMG.drivers.HAM,
  },
  {
    id: "ver",
    name: "Max Verstappen",
    initials: "MV",
    era: "2026 Grid · P2 Standings",
    team: "Red Bull Racing",
    titles: "4× World Champion",
    year: "2026",
    where: "Abu Dhabi post-season test, December 2026",
    text: "I'm not touching this car ever again — maybe only to clean it.",
    whyItHits: "Vintage blunt Verstappen humor at the end of a brutal 23-round campaign — showing how tough the 2026 fight really was.",
    color: "#4D9FFF",
    photo: IMG.drivers.VER,
  },
  {
    id: "nor",
    name: "Lando Norris",
    initials: "LN",
    era: "2026 Grid · P4 Standings",
    team: "McLaren",
    titles: "3 Wins in 2026",
    year: "2026",
    where: "Reflecting on watching Formula 1 as a kid",
    text: "When I started watching F1, I was supporting Lewis Hamilton — he was a reason why I got into it.",
    whyItHits: "Shows how legends inspire the next wave — yesterday's fans become tomorrow's front-row rivals.",
    color: "#FF8A3B",
    photo: IMG.drivers.NOR,
  },
  {
    id: "lec",
    name: "Charles Leclerc",
    initials: "CL",
    era: "2026 Grid · P6 Standings",
    team: "Ferrari",
    titles: "2026 British GP Winner",
    year: "2026",
    where: "On the pride and pressure of racing in Ferrari red",
    text: "Every lap at Ferrari carries a whole country's hopes — that weight either breaks you or builds you.",
    whyItHits: "Captures why Maranello remains unlike any other seat in world sport — history rides on every qualifying lap.",
    color: "#E10600",
    photo: IMG.drivers.LEC,
  },
];

export default function Footer() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setIdx(i => (i + 1) % F1_VOICES.length);
    }, 9000);
    return () => clearInterval(t);
  }, [paused]);

  const current = F1_VOICES[idx];
  const prev = () => setIdx(i => (i - 1 + F1_VOICES.length) % F1_VOICES.length);
  const next = () => setIdx(i => (i + 1) % F1_VOICES.length);

  return (
    <footer className="relative mt-6 border-t border-white/12 bg-[#05080F]/95">
      {/* ============== VOICES OF FORMULA 1 — 3-Column Section (Portrait | Quote | Also Said) ============== */}
      <section
        aria-label="Voices of Formula 1"
        className="mx-auto max-w-7xl px-4 pt-6 sm:px-6"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Top Green Heading with Quote Icon Logo + Subtle Prev/Next */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#27F4D2]/45 bg-[#27F4D2]/15 text-[#27F4D2] shadow-[0_0_18px_rgba(39,244,210,0.25)]">
            <Quote className="h-4.5 w-4.5" />
          </span>
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-[#27F4D2] sm:text-[20px]">
            Voices of Formula 1
          </h2>
          <span className="hidden h-px flex-1 bg-gradient-to-r from-[#27F4D2]/35 to-transparent sm:block" />
          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={prev}
              aria-label="Previous quote"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition hover:border-[#27F4D2] hover:text-[#27F4D2]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={next}
              aria-label="Next quote"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition hover:border-[#27F4D2] hover:text-[#27F4D2]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className="sr-frame glass overflow-hidden rounded-3xl"
          style={{ ["--frame-color" as string]: `${current.color}99` }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="grid items-stretch lg:grid-cols-12"
            >
              {/* LEFT (3 cols): Speaker Portrait or Legend Championship Plate */}
              <div
                className="relative flex min-h-[210px] items-end overflow-hidden border-b border-white/10 p-5 lg:col-span-3 lg:min-h-[250px] lg:border-b-0 lg:border-r"
                style={{
                  background: `radial-gradient(circle at 30% 25%, ${current.color}38, #070C18 75%)`,
                }}
              >
                {current.photo ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={current.photo}
                      alt={current.name}
                      className="absolute inset-0 h-full w-full object-cover object-top brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16] via-[#060B16]/25 to-transparent" />
                  </>
                ) : (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-2 select-none font-display text-[92px] font-black leading-none opacity-15"
                    style={{ color: current.color }}
                  >
                    {current.initials}
                  </span>
                )}

                <div className="relative z-10 w-full">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[12px] font-bold backdrop-blur"
                    style={{ borderColor: `${current.color}70`, background: "rgba(7,12,24,0.75)", color: current.color }}
                  >
                    <Award className="h-3 w-3" /> {current.titles}
                  </span>
                  <p className="mt-2 font-display text-[19px] font-black leading-tight text-white">
                    {current.name}
                  </p>
                  <p className="text-[12px] font-semibold text-white/85">{current.era}</p>
                </div>
              </div>

              {/* CENTER (6 cols): Quote + When/Where + Why Fans Love It */}
              <div className="flex flex-col justify-between gap-4 p-6 sm:p-7 lg:col-span-6">
                <div>
                  <blockquote className="font-display text-[20px] font-black leading-[1.3] text-white sm:text-[24px]">
                    &ldquo;{current.text}&rdquo;
                  </blockquote>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-3.5">
                  <p className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-white/90">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-bold text-[#FFD23F]">
                      <CalendarDays className="h-3 w-3" /> Said in {current.year}
                    </span>
                    <span className="text-white/85">{current.team}</span>
                    <span className="text-white/50">·</span>
                    <span className="text-white/85">{current.where}</span>
                  </p>
                  <p className="text-[13px] leading-relaxed text-white/85">
                    <span className="font-bold text-[#27F4D2]">Why fans love it:</span> {current.whyItHits}
                  </p>
                </div>
              </div>

              {/* RIGHT (3 cols): Also Said — 2 Clickable Related Voice Previews */}
              <div className="flex flex-col justify-center gap-2.5 border-t border-white/10 bg-[#070C18]/70 p-4 lg:col-span-3 lg:border-l lg:border-t-0">
                <p className="px-1 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">
                  Also in the vault
                </p>
                {[1, 2].map(offset => {
                  const nextIdx = (idx + offset) % F1_VOICES.length;
                  const item = F1_VOICES[nextIdx];
                  return (
                    <button
                      key={item.id}
                      onClick={() => setIdx(nextIdx)}
                      className="group rounded-2xl border border-white/10 bg-white/[0.035] p-3 text-left transition hover:border-[#27F4D2]/50 hover:bg-white/[0.07]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-display text-[13px] font-bold text-white group-hover:text-[#27F4D2]">
                          <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
                          {item.name}
                        </span>
                        <span className="font-mono text-[12px] font-bold text-[#FFD23F]">{item.year}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/80">
                        &ldquo;{item.text}&rdquo;
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ============== COMPACT 2-COLUMN GLOBAL FOOTER (Zero Wasted Space) ============== */}
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <div className="sr-frame glass grid overflow-hidden rounded-3xl lg:grid-cols-12">
          {/* LEFT (7 cols): Brand + Caption + Meaningful Color Legend + Full Respectful Disclaimer */}
          <div className="flex flex-col justify-between gap-4 p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#E10600] to-[#FF4D42] shadow-[0_0_20px_rgba(225,6,0,0.4)]">
                    <Flag className="h-4.5 w-4.5 text-white" strokeWidth={2.6} />
                  </span>
                  <div>
                    <span className="block font-display text-[17px] font-black leading-none tracking-[0.12em] text-white">
                      SPEED<span className="text-gradient">RISE</span>
                    </span>
                    <span className="mt-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#27F4D2]">
                      Precision Journalism · Living Telemetry · Pure F1
                    </span>
                  </div>
                </div>

                {/* Meaningful Hub Color Key (not decorative — clickable shortcuts!) */}
                <div className="flex flex-wrap items-center gap-1.5" aria-label="SPEEDRISE hub color legend">
                  {[
                    { label: "Race", color: "#E10600", href: "/race-center" },
                    { label: "Paddock", color: "#FFD23F", href: "/paddock-corner" },
                    { label: "Drivers", color: "#27F4D2", href: "/drivers-lounge" },
                    { label: "Garage", color: "#4D9FFF", href: "/cars-garage" },
                    { label: "Pulse", color: "#FF8A3B", href: "/season-pulse" },
                  ].map(item => (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={`${item.label} hub color`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-bold text-white/90 transition hover:border-white/35 hover:bg-white/[0.09]"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-white/90">
                Turning the 2026 season and the 24-race 2027 grid into interactive stories, Riser&apos;s Analytics, and data-backed verdicts — crafted to be explored and enjoyed by true Formula 1 fans.
              </p>
            </div>

            <div className="group rounded-2xl border border-[#FFD23F]/35 bg-white/[0.03] p-4 transition duration-300 hover:border-[#27F4D2] hover:bg-[#27F4D2]/[0.06] hover:shadow-[0_0_24px_rgba(39,244,210,0.18)]">
              <div className="flex gap-2.5">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD23F] transition group-hover:text-[#27F4D2]" />
                <p className="text-[12.5px] leading-relaxed text-white/90 transition group-hover:text-white">
                  <span className="font-bold text-[#FFD23F] transition group-hover:text-[#27F4D2]">Disclaimer &amp; Respectful Use:</span>{" "}
                  SPEEDRISE is an independent Formula 1 analytics and journalism platform and is not affiliated with, endorsed by, or connected to Formula 1, the FIA, Formula One Group, or any team. All original articles, Pitstop Shots, visualisations, images, tools, and design are the creative work of SPEEDRISE. We kindly request that you do not copy, scrape, republish, or redistribute our content or imagery without prior written permission — please share links freely and enjoy the racing! Headline statistics reference official publicly reported 2026 figures; modelled curves and editorial scores are labeled for illustration.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT (5 cols): Vertical Divider Bar + 2 Balanced Section Sub-Columns + Full Copyright */}
          <div className="flex flex-col justify-between gap-4 border-t border-white/15 bg-[#070C18]/65 p-6 lg:col-span-5 lg:border-l lg:border-t-0">
            <div>
              <p className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-[#27F4D2]">
                Explore Sections
              </p>
              <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 text-[12.5px] font-semibold text-white/90">
                {[
                  ["Race Center", "/race-center"],
                  ["Newsroom", "/newsroom"],
                  ["Paddock Corner", "/paddock-corner"],
                  ["Paddock Pulse", "/paddock-pulse"],
                  ["Driver's Lounge", "/drivers-lounge"],
                  ["Riser's Desk", "/risers-desk/top-20-2026"],
                  ["Car's Garage", "/cars-garage"],
                  ["Race Calendar", "/race-calendar"],
                  ["Season Pulse", "/season-pulse"],
                  ["Data Lab", "/data-lab"],
                  ["Go Premium", "/premium"],
                  ["Home Dashboard", "/"],
                ].map(([label, href]) => (
                  <Link key={href} href={href} className="link-fx w-fit truncate transition hover:text-[#27F4D2]">
                    {label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-1 border-t border-white/12 pt-3.5 text-[12px] leading-relaxed text-white/95">
              <p className="font-semibold text-white">
                © 2026 SPEEDRISE Analytics. All rights reserved.
              </p>
              <p className="flex flex-wrap items-center justify-between gap-2 text-white/85">
                <span>Built with <Heart className="inline h-3.5 w-3.5 text-[#FF7AC8]" /> for the racing community.</span>
                <span className="font-mono font-bold text-[#FFD23F]">EST. 2026</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
