"use client";

import { motion } from "framer-motion";
import { CalendarDays, Compass, ExternalLink } from "lucide-react";
import { RaceCalendarClient } from "@/components/calendar/RaceCalendarClient";
import { Titbits } from "@/components/ui/Tidbit";
import { useAssistant } from "@/components/ui/Assistant";
import { useEffect } from "react";
import { OFFICIAL_2026_RACES, DATA_SOURCES } from "@/lib/dataSources";
import { DataTrust } from "@/components/ui/DataTrust";

const CALENDAR_FACTS = [
  [
    "The official Formula 1 schedule lists 23 race weekends for the 2026 season.",
    "The Bahrain Grand Prix was held at Sepang, Malaysia, on 2–4 October.",
    "The season closed at Yas Marina, Abu Dhabi, on 4–6 December.",
  ],
  [
    "The official schedule includes two Spanish rounds: Barcelona-Catalunya and Madrid.",
    "The 2026 schedule and race winners link directly to Formula 1’s results archive.",
    "Season curves elsewhere in SPEEDRISER are illustrative models based on final totals.",
  ],
];

export default function RaceCalendarPage() {
  const { say } = useAssistant();

  useEffect(() => {
    const t = setTimeout(() => say(
      "The 2026 calendar view uses Formula 1's official race archive. Open any round to check its winner and source.",
      "teal"
    ), 2400);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* HERO (540px · 60% Image / 40% Text) */}
      <section className="sr-frame relative overflow-hidden rounded-[28px] border border-white/12 lg:grid lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px] lg:grid-cols-5"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.97), rgba(7,12,24,0.99))" }}>
        <motion.span className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, #FF7AC82e, transparent 70%)" }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 6, repeat: Infinity }} />

        {/* 40% Text */}
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:col-span-2">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FF7AC8]/45 bg-[#FF7AC8]/15 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.22em] text-[#FF7AC8]">
            <CalendarDays className="h-3.5 w-3.5" /> The 23-chapter season
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14, duration: 0.6 }}
            className="mt-4 font-display text-[32px] font-black leading-[1.04] tracking-tight text-white sm:text-[44px]">
            Race <span className="text-gradient">Calendar</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.24 }}
            className="mt-3 text-[14px] leading-relaxed text-white/70">
            A source-linked record of every 2026 Grand Prix and winner — built ready for the tight 24-race 2027 calendar.
          </motion.p>
          <div className="glass mt-5 rounded-2xl p-4">
            <p className="flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.22em] text-[#FF7AC8]">
              <Compass className="h-3.5 w-3.5" /> How to use it
            </p>
            <div className="mt-2.5 space-y-2">
              {[
                "Scan every round in official sequence.",
                "Spot winners, venues & dates at a glance.",
                "Open any card's source link for official FIA archives.",
              ].map((h, i) => (
                <div key={i} className="flex gap-2.5">
                  <span className="font-mono text-[12px] font-bold text-[#FF7AC8]">{String(i + 1).padStart(2, "0")}</span>
                  <p className="text-[12px] leading-snug text-white/65">{h}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 60% Bright Local Image */}
        <motion.div initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.85, ease: "easeOut" }}
          className="relative min-h-[260px] overflow-hidden lg:col-span-3 lg:h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/track-monaco.jpg"
            alt="Monaco Grand Prix circuit"
            className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/50 to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070C18]/75 to-transparent" />
          <span className="absolute bottom-5 right-5 rounded-full border border-[#FF7AC8]/55 bg-[#070C18]/70 px-3.5 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur">
            23 official rounds
          </span>
        </motion.div>
      </section>

      <RaceCalendarClient />

      <div className="mt-10"><Titbits facts={CALENDAR_FACTS[0]} accent="#FF7AC8" label="Calendar notes" /></div>

      {/* data honesty note */}
      <div className="mx-auto mt-8 max-w-2xl text-center text-[12px] leading-relaxed text-white/75">
        <DataTrust compact />
        <a className="mt-2 inline-flex items-center gap-1 text-[#27F4D2] hover:underline" href={DATA_SOURCES.fiaCalendar.href} target="_blank" rel="noreferrer">FIA calendar source <ExternalLink className="h-3 w-3" /></a>
      </div>
    </div>
  );
}
