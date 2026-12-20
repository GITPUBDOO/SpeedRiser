"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Award, ChevronDown, Crown, Flame, Minus, Scale, Sparkles, Swords, Trophy,
} from "lucide-react";
import {
  buildTop20Drivers2026,
  RISERS_DESK_METHODOLOGY,
  type Top20Entry,
} from "@/lib/editorial/top20Drivers2026";
import { IMG } from "@/lib/images";
import { GlowReveal, Odometer } from "@/components/ui/MotionPrimitives";

const TIER_STYLE: Record<Top20Entry["tier"], string> = {
  "S-Tier": "border-[#FFD23F]/50 bg-[#FFD23F]/15 text-[#FFD23F]",
  "A-Tier": "border-[#27F4D2]/45 bg-[#27F4D2]/12 text-[#27F4D2]",
  "B-Tier": "border-[#4D9FFF]/40 bg-[#4D9FFF]/12 text-[#4D9FFF]",
  "C-Tier": "border-white/15 bg-white/[0.06] text-white/70",
};

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.14em]">
        <span className="text-white/85">{label}</span>
        <span className="font-mono text-white/85">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color, boxShadow: `0 0 10px ${color}66` }}
        />
      </div>
    </div>
  );
}

function DeltaPill({ delta }: { delta: number }) {
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#8BFF6B]/15 px-2 py-0.5 font-mono text-[12px] font-bold text-[#8BFF6B]">
        <ArrowUpRight className="h-3 w-3" /> +{delta} vs WDC
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FF5A4D]/15 px-2 py-0.5 font-mono text-[12px] font-bold text-[#FF6B62]">
        <ArrowDownRight className="h-3 w-3" /> {delta} vs WDC
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-white/8 px-2 py-0.5 font-mono text-[12px] font-bold text-white/85">
      <Minus className="h-3 w-3" /> Even vs WDC
    </span>
  );
}

export function Top20Client() {
  const entries = useMemo(() => buildTop20Drivers2026(), []);
  const [sortMode, setSortMode] = useState<"risers" | "wdc">("risers");
  const [openCode, setOpenCode] = useState<string>(entries[0]?.driver.code ?? "ANT");

  const sorted = useMemo(() => {
    if (sortMode === "risers") return entries;
    return [...entries].sort((a, b) => a.championshipPos - b.championshipPos);
  }, [entries, sortMode]);

  const podium = entries.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* FLAGSHIP PUBLICATION HERO (540px · 60% Bright Image / 40% Text) */}
      <section
        className="sr-frame relative overflow-hidden rounded-[28px] border border-white/12 lg:grid lg:min-h-[calc(100svh-84px)] lg:grid-cols-5"
        style={{ background: "linear-gradient(125deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}
      >
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD23F]/45 bg-[#FFD23F]/15 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.22em] text-[#FFD23F]">
              <Crown className="h-3 w-3" /> Riser&apos;s Desk
            </span>
            <span className="rounded-full border border-[#27F4D2]/35 bg-[#27F4D2]/10 px-3 py-1 font-head text-[12px] font-bold uppercase tracking-[0.16em] text-[#27F4D2]">
              2026 F1 Edition
            </span>
          </div>

          <h1 className="mt-4 font-display text-[32px] font-black leading-[1.04] tracking-tight text-white sm:text-[44px]">
            Top 20 F1 Drivers <span className="text-gradient-warm">of 2026.</span>
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-white/70">
            Scored across official points, car-adjusted share, teammate delta, and verified GP wins — strictly Formula 1.
          </p>

          {/* view toggle */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-full border border-white/12 bg-[#070C18]/75 p-1">
              {[
                { key: "risers" as const, label: "Desk Rank" },
                { key: "wdc" as const, label: "2026 Standings" },
              ].map(tab => {
                const active = sortMode === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setSortMode(tab.key)}
                    className={`relative rounded-full px-3.5 py-1.5 font-head text-[12px] font-bold tracking-wide transition ${
                      active ? "text-[#070C18]" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="top20-sort-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/newsroom"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-2 font-head text-[12px] font-bold text-white/75 transition hover:border-[#27F4D2]/40 hover:text-white"
            >
              Newsroom <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 60% Bright Local Podium Image */}
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="relative min-h-[260px] overflow-hidden lg:col-span-3 lg:h-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/drivers-grid-podium.jpg"
            alt="2026 F1 Drivers Podium"
            className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/55 to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070C18]/80 to-transparent" />
          <span className="absolute bottom-5 right-5 rounded-full border border-[#FFD23F]/55 bg-[#070C18]/70 px-3.5 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFD23F] backdrop-blur">
            Annual Publication
          </span>
        </motion.div>
      </section>

      {/* PODIUM SHOWCASE */}
      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {podium.map((entry, idx) => {
          const medalColor = idx === 0 ? "#FFD23F" : idx === 1 ? "#C7D2FE" : "#FF8A3B";
          const img = IMG.drivers[entry.driver.code];
          return (
            <GlowReveal key={entry.driver.code} color={medalColor} delay={idx * 0.09} className="rounded-3xl">
              <button
                onClick={() => {
                  setOpenCode(entry.driver.code);
                  document.getElementById(`driver-${entry.driver.code}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className="lift glass flex h-full w-full flex-col overflow-hidden rounded-3xl p-5 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[12px] font-bold uppercase tracking-[0.22em]" style={{ color: medalColor }}>
                      #{entry.rank} · {entry.tier}
                    </span>
                    <h2 className="mt-1 font-display text-[20px] font-black leading-tight text-white">
                      {entry.driver.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-white/85">
                      {entry.team.name} · {entry.team.engine}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[28px] font-bold leading-none" style={{ color: medalColor }}>
                      <Odometer value={entry.scores.total} />
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold uppercase tracking-[0.2em] text-white/80">Desk Index</p>
                  </div>
                </div>

                {img && (
                  <div className="relative mt-4 h-36 w-full overflow-hidden rounded-2xl border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={entry.driver.name} className="h-full w-full object-cover object-top transition duration-500 hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#070C18]/90 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[12px] font-bold text-white/90 backdrop-blur">
                      {entry.driver.points} pts · {entry.wins} win{entry.wins === 1 ? "" : "s"}
                    </span>
                  </div>
                )}

                <p className="mt-3 text-[12.5px] font-semibold leading-snug text-white/85">{entry.headline}</p>
              </button>
            </GlowReveal>
          );
        })}
      </section>

      {/* METHODOLOGY */}
      <section className="glass mt-10 rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Scale className="h-4.5 w-4.5 text-[#27F4D2]" />
          <h2 className="font-display text-[14px] font-black uppercase tracking-[0.22em] text-white">
            Riser&apos;s Desk Scoring Methodology
          </h2>
          <span className="ml-auto text-[12px] text-white/80">
            Transparent rubric · official 2026 standings &amp; winners
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RISERS_DESK_METHODOLOGY.map(m => (
            <div key={m.label} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-head text-[12.5px] font-bold text-white">{m.label}</p>
                <span className="font-mono text-[15px] font-bold" style={{ color: m.color }}>{m.weight}</span>
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-white/85">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FULL TOP 20 INTERACTIVE RANKING */}
      <section className="mt-10 space-y-3">
        <div className="mb-4 flex items-center gap-3">
          <Trophy className="h-4.5 w-4.5 text-[#FFD23F]" />
          <h2 className="font-display text-[16px] font-black uppercase tracking-[0.2em] text-white">
            Complete Top 20 · {sortMode === "risers" ? "Riser's Desk Order" : "Official Championship Order"}
          </h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
        </div>

        {sorted.map((entry, idx) => {
          const isOpen = openCode === entry.driver.code;
          const displayNum = sortMode === "risers" ? entry.rank : entry.championshipPos;
          return (
            <motion.article
              key={entry.driver.code}
              id={`driver-${entry.driver.code}`}
              layout
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-25px" }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.02, 0.2) }}
              className={`glass overflow-hidden rounded-2xl transition ${
                isOpen ? "border-white/25 shadow-[0_20px_60px_rgba(0,0,0,0.5)]" : "hover:border-white/20"
              }`}
            >
              <button
                onClick={() => setOpenCode(isOpen ? "" : entry.driver.code)}
                className="flex w-full flex-wrap items-center gap-4 p-4 text-left sm:p-5"
              >
                {/* rank */}
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-[18px] font-black"
                  style={{
                    background: `${entry.driver.color}22`,
                    border: `1px solid ${entry.driver.color}55`,
                    color: entry.driver.color,
                  }}
                >
                  {String(displayNum).padStart(2, "0")}
                </span>

                {/* identity */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[16px] font-black text-white sm:text-[18px]">
                      {entry.driver.name}
                    </h3>
                    <span className={`rounded-full border px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider ${TIER_STYLE[entry.tier]}`}>
                      {entry.tier}
                    </span>
                    <DeltaPill delta={entry.deltaVsChamp} />
                  </div>
                  <p className="mt-0.5 text-[12px] text-white/85">
                    {entry.team.name} · {entry.team.engine} ·{" "}
                    <span className="font-mono text-white/75">{entry.driver.points} pts</span> ·{" "}
                    {entry.wins > 0 ? `${entry.wins} win${entry.wins === 1 ? "" : "s"}` : "0 wins"} ·{" "}
                    {entry.teamSharePct}% of team haul
                  </p>
                </div>

                {/* score + chevron */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono text-[24px] font-bold leading-none text-white">
                      {entry.scores.total}
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold uppercase tracking-[0.18em] text-white/80">/100</p>
                  </div>
                  <ChevronDown
                    className={`h-4.5 w-4.5 text-white/80 transition-transform duration-300 ${isOpen ? "rotate-180 text-[#27F4D2]" : ""}`}
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="overflow-hidden border-t border-white/8 bg-[#070C18]/55"
                  >
                    <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-5">
                      {/* editorial take */}
                      <div className="lg:col-span-3">
                        <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.22em]" style={{ color: entry.driver.color }}>
                          <Award className="h-3.5 w-3.5" /> {entry.badge}
                        </p>
                        <h4 className="mt-2 font-display text-[18px] font-bold leading-snug text-white">
                          {entry.headline}
                        </h4>
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/70">
                          {entry.verdict}
                        </p>
                        <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-[12px] text-white/70">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#FFD23F]">
                            <Flame className="h-3.5 w-3.5" /> Defining 2026 moment:
                          </span>{" "}
                          {entry.definingMoment}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link
                            href="/analytics/driver-dna"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#27F4D2]/35 bg-[#27F4D2]/10 px-3.5 py-2 font-head text-[12px] font-bold text-[#27F4D2] transition hover:bg-[#27F4D2]/20"
                          >
                            <Sparkles className="h-3.5 w-3.5" /> Open Driver DNA Print
                          </Link>
                          <Link
                            href="/analytics/teammate-duel"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 font-head text-[12px] font-bold text-white/75 transition hover:border-white/30 hover:text-white"
                          >
                            <Swords className="h-3.5 w-3.5" /> Teammate Duel
                          </Link>
                        </div>
                      </div>

                      {/* metrics breakdown */}
                      <div className="space-y-3.5 rounded-2xl border border-white/8 bg-white/[0.025] p-4 lg:col-span-2">
                        <p className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-white/85">
                          Metric Breakdown
                        </p>
                        <MetricBar label="Championship Output" value={entry.scores.output} color="#27F4D2" />
                        <MetricBar label="Car-Adjusted Share" value={entry.scores.carAdjusted} color="#FFD23F" />
                        <MetricBar label="Teammate Benchmark" value={entry.scores.teammate} color="#FF7AC8" />
                        <MetricBar label="2026 Race Record" value={entry.scores.record} color="#E10600" />
                        {entry.teammateName && entry.teammatePtsDelta !== null && (
                          <p className="border-t border-white/8 pt-3 font-mono text-[12px] text-white/85">
                            vs {entry.teammateName}:{" "}
                            <span className={entry.teammatePtsDelta >= 0 ? "text-[#8BFF6B]" : "text-[#FF6B62]"}>
                              {entry.teammatePtsDelta >= 0 ? "+" : ""}
                              {entry.teammatePtsDelta} pts
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          );
        })}
      </section>

      {/* EDITORIAL FOOTER */}
      <footer className="mt-12 border-t border-white/15 pt-5 text-[13px] leading-relaxed text-white">
        <p>
          Published by <span className="font-bold text-[#FFD23F]">Riser&apos;s Desk · SPEEDRISER</span>. All championship points,
          constructor totals, and Grand Prix winners reflect the <span className="text-[#27F4D2]">official 2026 Formula 1 standings archive</span>. The Riser&apos;s Desk Index
          is an original editorial rubric combining points output, car-adjusted share, teammate delta, and season wins.
        </p>
      </footer>
    </div>
  );
}

