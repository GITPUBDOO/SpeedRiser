"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BadgeCheck, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, ExternalLink, Flag, Plane, Sparkles, Trophy, X,
} from "lucide-react";
import {
  ENHANCED_2026_RACES,
  UPCOMING_2027_MONTHS,
  UPCOMING_2027_RACES,
  type EnhancedRace2026,
} from "@/lib/calendarEnhanced";
import { DATA_SOURCES } from "@/lib/dataSources";

export function RaceCalendarClient() {
  const [tab, setTab] = useState<"2026" | "2027">("2026");
  const [openRound, setOpenRound] = useState<number | null>(1);
  const [openMonth, setOpenMonth] = useState<string>("March");
  const [panelRace, setPanelRace] = useState<EnhancedRace2026 | null>(null);
  const [openPanelSec, setOpenPanelSec] = useState<number>(0);

  // Close slide-over panel with Escape
  useEffect(() => {
    if (!panelRace) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanelRace(null);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [panelRace]);

  const navigatePanel = (dir: -1 | 1) => {
    if (!panelRace) return;
    const idx = ENHANCED_2026_RACES.findIndex(r => r.round === panelRace.round);
    const next = ENHANCED_2026_RACES[idx + dir];
    if (next) {
      setPanelRace(next);
      setOpenPanelSec(0);
    }
  };

  return (
    <div className="mt-10 space-y-10">
      {/* SEASON SWITCHER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-white/15 bg-[#0A1120]/85 p-1 backdrop-blur">
          {[
            { key: "2026" as const, label: "2026 · Completed (23 Races)" },
            { key: "2027" as const, label: "2027 · Upcoming (24 Races)" },
          ].map(t => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative rounded-full px-4 py-2 font-head text-[12.5px] font-bold tracking-wide transition ${
                  active ? "text-[#070C18]" : "text-white/80 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="calendar-season-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF]"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        <a
          href={DATA_SOURCES.calendar.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#27F4D2] transition hover:text-white"
        >
          Official Formula 1 archive <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* ================ 2026 COMPLETED RACES (ACCORDION) ================ */}
      {tab === "2026" && (
        <section id="races-2026" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.22em] text-[#27F4D2]">
                <BadgeCheck className="h-3.5 w-3.5" /> Official 2026 Season · Verified Winners
              </p>
              <h2 className="mt-1 font-display text-[24px] font-black text-white sm:text-[28px]">
                2026 Completed Races
              </h2>
              <p className="mt-1 max-w-2xl text-[13.5px] text-white/80">
                Expand any Grand Prix to read how it ended, circuit specs, and global freight logistics — or open the full interactive Race Dossier panel.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {ENHANCED_2026_RACES.map(race => {
              const isOpen = openRound === race.round;
              return (
                <article
                  key={race.id}
                  className="sr-frame glass overflow-hidden rounded-2xl transition"
                >
                  <button
                    onClick={() => setOpenRound(isOpen ? null : race.round)}
                    className="flex w-full flex-wrap items-center gap-4 p-4 text-left sm:p-5"
                  >
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-[15px] font-black text-[#070C18]"
                      style={{ background: race.color }}
                    >
                      R{String(race.round).padStart(2, "0")}
                    </span>

                    <span className="text-[26px] leading-none">{race.flag}</span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-[16px] font-black text-white sm:text-[18px]">
                          {race.name}
                        </h3>
                        <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[12px] font-bold text-white/90">
                          {race.date}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-white/80">
                        {race.venue} · {race.city}, {race.country}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="hidden text-right sm:block">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD23F]">Winner</p>
                        <p className="font-display text-[13.5px] font-bold text-white">{race.winner}</p>
                      </div>
                      <ChevronDown className={`h-5 w-5 text-[#27F4D2] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden border-t border-white/10 bg-[#070C18]/70"
                      >
                        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-5">
                          {/* Left 60%: How it ended + Specs */}
                          <div className="space-y-3 lg:col-span-3">
                            <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">
                              <Trophy className="h-3.5 w-3.5" /> How the race ended
                            </p>
                            <p className="text-[14px] leading-relaxed text-white/90">{race.summary}</p>
                            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[12px]">
                              <span className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-white">
                                {race.laps} laps
                              </span>
                              <span className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-white">
                                {race.length}
                              </span>
                              <span className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[#FFD23F]">
                                {race.type}
                              </span>
                            </div>
                          </div>

                          {/* Right 40%: Logistics + Panel CTA */}
                          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:col-span-2">
                            <div>
                              <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-[#4D9FFF]">
                                <Plane className="h-3.5 w-3.5" /> Race Logistics
                              </p>
                              <p className="mt-2 text-[12.5px] leading-relaxed text-white/85">
                                {race.logistics[0]}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => { setPanelRace(race); setOpenPanelSec(0); }}
                                className="sweep inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF] px-4 py-2 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
                              >
                                Open Race Dossier <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                              <a
                                href={race.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-2 text-[12px] font-bold text-white/90 transition hover:border-[#27F4D2]"
                              >
                                F1 <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================ 2027 UPCOMING RACES (MONTH-WISE ACCORDION) ================ */}
      {tab === "2027" && (
        <section id="races-2027" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.22em] text-[#FFD23F]">
                <CalendarDays className="h-3.5 w-3.5" /> Provisional 2027 Schedule · 24 Grands Prix
              </p>
              <h2 className="mt-1 font-display text-[24px] font-black text-white sm:text-[28px]">
                2027 Upcoming Races · Month by Month
              </h2>
              <p className="mt-1 max-w-2xl text-[13.5px] text-white/80">
                Browse the upcoming 24-race calendar grouped by month — including expected returnees Portimão &amp; Istanbul Park, circuit character, and freight logistics.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {UPCOMING_2027_MONTHS.map(month => {
              const items = UPCOMING_2027_RACES.filter(r => r.month === month);
              const isOpen = openMonth === month;
              return (
                <div key={month} className="sr-frame glass overflow-hidden rounded-2xl">
                  <button
                    onClick={() => setOpenMonth(isOpen ? "" : month)}
                    className="flex w-full items-center justify-between gap-3 p-5 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD23F]/45 bg-[#FFD23F]/15 font-mono text-[13px] font-black text-[#FFD23F]">
                        {items.length}
                      </span>
                      <div>
                        <h3 className="font-display text-[19px] font-black uppercase tracking-[0.12em] text-white">
                          {month} 2027
                        </h3>
                        <p className="text-[12.5px] text-white/80">
                          {items.map(i => `${i.flag} ${i.gp.replace(" GP", "")}`).join("  ·  ")}
                        </p>
                      </div>
                    </div>
                    <ChevronDown className={`h-5 w-5 text-[#FFD23F] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden border-t border-white/10 bg-[#070C18]/65 p-5"
                      >
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {items.map(r => (
                            <div key={r.round} className="lift flex h-full flex-col rounded-2xl border border-white/12 bg-white/[0.03] p-4">
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-lg px-2 py-0.5 font-mono text-[12px] font-black text-[#070C18]" style={{ background: r.color }}>
                                  R{String(r.round).padStart(2, "0")}
                                </span>
                                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[12px] font-bold text-white/90">
                                  {r.tag}
                                </span>
                              </div>
                              <p className="mt-3 flex items-center gap-2 font-display text-[16px] font-black text-white">
                                <span>{r.flag}</span> {r.gp}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#27F4D2]">
                                <Clock className="h-3.5 w-3.5" /> {r.dates} · {r.venue}
                              </p>
                              <p className="mt-2.5 text-[13px] leading-relaxed text-white/85">{r.note}</p>
                              <p className="mt-auto border-t border-white/10 pt-3 text-[12px] text-white/75">
                                <span className="font-bold text-[#4D9FFF]">Logistics:</span> {r.logistics}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================ SLIDE-OVER RACE DOSSIER PANEL ================ */}
      <AnimatePresence>
        {panelRace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setPanelRace(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              onClick={e => e.stopPropagation()}
              className="nice-scroll flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l-2 border-[#FFD23F]/50 bg-[#080E1D] shadow-2xl"
            >
              {/* Panel Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/12 bg-[#080E1D]/95 px-6 py-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl px-2.5 py-1 font-mono text-[13px] font-black text-[#070C18]" style={{ background: panelRace.color }}>
                    R{String(panelRace.round).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-[18px] font-black text-white">
                      {panelRace.flag} {panelRace.name}
                    </h3>
                    <p className="text-[12px] text-white/80">{panelRace.venue} · {panelRace.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => navigatePanel(-1)}
                    disabled={panelRace.round === 1}
                    aria-label="Previous race"
                    className="rounded-xl border border-white/15 p-2 text-white/85 transition hover:border-[#27F4D2] disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => navigatePanel(1)}
                    disabled={panelRace.round === ENHANCED_2026_RACES.length}
                    aria-label="Next race"
                    className="rounded-xl border border-white/15 p-2 text-white/85 transition hover:border-[#27F4D2] disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPanelRace(null)}
                    aria-label="Close panel"
                    className="ml-1 rounded-xl border border-white/15 p-2 text-white/85 transition hover:border-[#E10600] hover:text-[#FF6B62]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Panel Content */}
              <div className="space-y-5 p-6">
                <div className="glass rounded-2xl p-4">
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFD23F]">
                    <Trophy className="h-3.5 w-3.5" /> Official Winner · {panelRace.winner}
                  </p>
                  <p className="mt-2 text-[14px] leading-relaxed text-white/95">{panelRace.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2 font-mono text-[12px]">
                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-white">{panelRace.laps} laps</span>
                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-white">{panelRace.length}</span>
                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[#27F4D2]">{panelRace.type}</span>
                  </div>
                </div>

                {/* Nested Accordion Sections */}
                <div className="space-y-2.5">
                  {[
                    { title: "Logistics & Global Freight", icon: Plane, color: "#4D9FFF", lines: panelRace.logistics },
                    ...panelRace.sections.map((s, idx) => ({
                      title: s.title,
                      icon: idx % 2 === 0 ? Sparkles : Flag,
                      color: idx % 3 === 0 ? "#27F4D2" : idx % 3 === 1 ? "#FFD23F" : "#FF8A3B",
                      lines: s.text,
                    })),
                  ].map((sec, i) => {
                    const open = openPanelSec === i;
                    return (
                      <div key={sec.title} className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.03]">
                        <button
                          onClick={() => setOpenPanelSec(open ? -1 : i)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                        >
                          <span className="flex items-center gap-2 font-display text-[13.5px] font-bold text-white">
                            <sec.icon className="h-4 w-4" style={{ color: sec.color }} />
                            {sec.title}
                          </span>
                          <ChevronDown className={`h-4 w-4 text-white/75 transition-transform ${open ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {open && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden border-t border-white/10 bg-[#050A14]/60 px-4 py-3.5"
                            >
                              <div className="space-y-2 text-[13.5px] leading-relaxed text-white/90">
                                {sec.lines.map((line, k) => <p key={k}>{line}</p>)}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                <a
                  href={panelRace.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#27F4D2] underline decoration-[#27F4D2]/40 underline-offset-2 transition hover:text-white"
                >
                  Official Formula 1 results archive <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

