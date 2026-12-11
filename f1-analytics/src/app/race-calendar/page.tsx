"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Compass, Sparkles, History, Rocket } from "lucide-react";
import { RACES_2026, SEASON_2026_INTRO, SEASON_2027, SEASON_2027_INTRO } from "@/lib/calendar";
import { RaceCard, FutureRaceCard } from "@/components/calendar/RaceAccordion";
import { TidbitPanel } from "@/components/ui/Tidbit";
import { useAssistant } from "@/components/ui/Assistant";
import { useEffect } from "react";

const CALENDAR_FACTS = [
  [
    "The 2026 calendar was planned for 24 rounds — the Saudi Arabian Grand Prix was cancelled, making it a 23-race championship.",
    "Bahrain found a home at Malaysia's Sepang circuit after postponement — the season's most dramatic calendar plot twist.",
    "Madrid replaced Barcelona as the Spanish GP host in 2026, and Imola left the calendar entirely.",
  ],
  [
    "The Azerbaijan GP ran on a Saturday in 2026 — a first for the modern calendar, honouring the nation's Remembrance Day.",
    "Cadillac became the grid's 11th team in 2026 — the first new American F1 entry in decades.",
    "Aston Martin entered the exclusive Honda works era in 2026; Audi arrived as a full works team from the season's first lights.",
  ],
];

export default function RaceCalendarPage() {
  const [season, setSeason] = useState<"y2026" | "y2027">("y2026");
  const { say } = useAssistant();

  useEffect(() => {
    const t = setTimeout(() => say(
      "The calendar is built as a living component. 2026 shows all 23 completed chapters with six accordion sections each. 2027's shell is wired — the moment data flows, cards light up automatically. Same component, future-proof!",
      "teal"
    ), 2400);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.96), rgba(7,12,24,0.98))" }}>
        <motion.span className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, #FF7AC828, transparent 70%)" }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 6, repeat: Infinity }} />
        <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7AC8]/40 bg-[#FF7AC8]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FF7AC8]">
              <CalendarDays className="h-3 w-3" /> The 23-chapter season
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6 }}
              className="mt-4 font-display text-[34px] font-black leading-[1.05] tracking-tight text-white sm:text-[52px]">
              Race <span className="text-gradient">Calendar</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/60">
              Every 2026 Grand Prix as a six-section story: how it ran, the strategy, key moments, how it ended,
              its championship impact — and paddock trivia. Tap any section to open, read, close, and wander to the next.
              And 2027? The same reusable component is already wired for the future.
            </motion.p>
            <div className="glass mt-6 rounded-2xl p-5">
              <p className="flex items-center gap-2 font-display text-[10.5px] font-bold uppercase tracking-[0.26em] text-[#FF7AC8]">
                <Compass className="h-3.5 w-3.5" /> How to use it
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {[
                  "Switch seasons with the 2026 / 2027 tabs above the grid.",
                  "Open any Grand Prix card and tap through its six accordion sections.",
                  "Verified rounds carry a teal badge — headline facts are official.",
                ].map((h, i) => (
                  <div key={i} className="flex gap-2.5">
                    <span className="font-mono text-[12px] font-bold text-[#FF7AC8]">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-[12px] leading-snug text-white/60">{h}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35, duration: 0.7 }}
            className="relative lg:col-span-2">
            <div className="anim-float relative overflow-hidden rounded-3xl border border-white/12" style={{ boxShadow: "0 24px 70px rgba(0,0,0,0.5), 0 0 50px rgba(255,122,200,0.14)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/eef02426b296.jpeg" alt="F1 cars battling" className="h-64 w-full object-cover sm:h-80" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-white/85">23 rounds · 1 history</p>
                <span className="rounded-full bg-[#FF7AC8] px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-black">Calendar</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* season switcher */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div className="glass inline-flex rounded-2xl p-1.5">
          {([["y2026", "🏁 2026 Season — completed", History], ["y2027", "🚀 2027 Season — wired", Rocket]] as const).map(([key, label, Icon]) => (
            <button key={key} onClick={() => setSeason(key)}
              className={`relative flex items-center gap-1.5 rounded-xl px-4 py-2.5 font-head text-[13px] font-bold transition ${season === key ? "text-black" : "text-white/60 hover:text-white"}`}>
              {season === key && (
                <motion.span layoutId="seasonPill" className="absolute inset-0 rounded-xl"
                  style={{ background: key === "y2026" ? "linear-gradient(90deg,#FFD23F,#FF8A3B)" : "linear-gradient(90deg,#27F4D2,#4D9FFF)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              <Icon className="relative h-3.5 w-3.5" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={season} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-md text-right text-[12px] leading-relaxed text-white/45">
            {season === "y2026"
              ? `${SEASON_2026_INTRO.label} — ${SEASON_2026_INTRO.rounds} rounds. ${SEASON_2026_INTRO.note}`
              : SEASON_2027_INTRO.note}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* grid */}
      <AnimatePresence mode="wait">
        <motion.div key={season} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4 }}
          className="mt-6">
          {season === "y2026" ? (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {RACES_2026.map(r => <RaceCard key={r.id} race={r} />)}
              </div>
              <div className="mt-10">
                <TidbitPanel facts={CALENDAR_FACTS[0]} accent="#FF7AC8" label="Calendar tidbit" />
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {SEASON_2027.map(s => <FutureRaceCard key={s.id} slot={s} />)}
              </div>
              <div className="mt-10">
                <TidbitPanel facts={CALENDAR_FACTS[1]} accent="#27F4D2" label="Future-wired tidbit" />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* data honesty note */}
      <p className="mx-auto mt-8 max-w-2xl text-center text-[11px] leading-relaxed text-white/30">
        Rounds marked <span className="text-[#27F4D2]">VERIFIED</span> carry officially reported facts (formula1.com, FIA, season coverage).
        Unmarked rounds present high-level narrative and circuit context; round-by-round visuals across SPEEDRISE are modelled from official totals.
      </p>
    </div>
  );
}
