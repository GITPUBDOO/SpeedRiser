"use client";

import { motion } from "framer-motion";
import { CalendarClock, Radio, BadgeCheck, ExternalLink } from "lucide-react";
import type { ProvisionalSlot } from "@/lib/calendar";
import { OFFICIAL_2026_RACES } from "@/lib/dataSources";

/* ---------- gorgeous circuit image placeholder ---------- */
function CircuitArt({ race }: { race: (typeof OFFICIAL_2026_RACES)[number] }) {
  return (
    <div className="relative h-40 overflow-hidden rounded-2xl border border-white/10 sm:h-44"
      style={{ background: `linear-gradient(135deg, ${race.color}30 0%, #0A1120 55%, ${race.color}14 100%)` }}>
      {/* speed lines */}
      {Array.from({ length: 7 }).map((_, i) => (
        <motion.span key={i}
          initial={{ x: "-30%", opacity: 0 }}
          animate={{ x: "130%", opacity: [0, 0.5, 0] }}
          transition={{ duration: 2.6, delay: i * 0.35, repeat: Infinity, ease: "easeIn" }}
          className="absolute h-[2px] w-1/3"
          style={{ top: `${10 + i * 12}%`, background: `linear-gradient(90deg, transparent, ${race.color}, transparent)` }}
        />
      ))}
      {/* grid pattern */}
      <span className="absolute inset-0 opacity-[0.13]"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
      {/* round watermark */}
      <span className="absolute right-3 top-1 font-display text-[88px] font-black leading-none text-white/[0.06]">
        {String(race.round).padStart(2, "0")}
      </span>
      {/* flag + circuit */}
      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
        <div>
          <p className="text-[30px] leading-none drop-shadow-lg">{race.flag}</p>
          <p className="mt-1.5 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-white/90">{race.venue}</p>
          <p className="text-[12px] text-white/80">{race.city} · {race.country}</p>
        </div>
        <span className="rounded-lg px-2 py-1 font-mono text-[12px] font-bold uppercase tracking-wider text-black" style={{ background: race.color }}>
          {race.date}
        </span>
      </div>
      {race.verified && (
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-[#27F4D2]/40 bg-[#052520]/80 px-2 py-0.5 text-[12px] font-bold uppercase tracking-widest text-[#27F4D2] backdrop-blur">
          <BadgeCheck className="h-3 w-3" /> Verified
        </span>
      )}
    </div>
  );
}

/* ---------- 2026 completed race card ---------- */
export function RaceCard({ race }: { race: (typeof OFFICIAL_2026_RACES)[number] }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="lift rounded-3xl border border-white/10 bg-[#0B1220]/85 p-4 shadow-[0_14px_44px_rgba(2,5,12,0.5)]"
    >
      <CircuitArt race={race} />

      {/* meta row */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <h3 className="mr-auto font-display text-[17px] font-black tracking-wide text-white">{race.name}</h3>
        <span className="rounded-full bg-white/6 px-2.5 py-1 font-mono text-[12px] text-white/85">{race.country}</span>
      </div>
      <div className="glass-teal mt-4 flex items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]/70">Official race winner</p>
          <p className="mt-1 font-display text-[16px] font-bold text-white">{race.winner}</p>
        </div>
        <BadgeCheck className="h-5 w-5 shrink-0 text-[#27F4D2]" />
      </div>
      <a href={race.source.href} target="_blank" rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 px-1 text-[12px] font-semibold text-white/80 transition hover:text-[#27F4D2]">
        Source · Formula 1 official calendar & results <ExternalLink className="h-3 w-3" />
      </a>
    </motion.article>
  );
}

/* ---------- 2027 future slot card (same component family) ---------- */
export function FutureRaceCard({ slot }: { slot: ProvisionalSlot }) {
  const upcoming = slot.status === "upcoming";
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="lift relative overflow-hidden rounded-3xl border border-dashed border-white/14 bg-[#0B1220]/70 p-4"
    >
      <div className="relative h-36 overflow-hidden rounded-2xl border border-white/8"
        style={{ background: upcoming ? "linear-gradient(135deg, #27F4D226, #0A1120 60%, #4D9FFF18)" : "linear-gradient(135deg, #1A2338, #0A1120 70%)" }}>
        {upcoming && Array.from({ length: 5 }).map((_, i) => (
          <motion.span key={i}
            initial={{ x: "-30%", opacity: 0 }} animate={{ x: "130%", opacity: [0, 0.6, 0] }}
            transition={{ duration: 2.2, delay: i * 0.4, repeat: Infinity }}
            className="absolute h-[2px] w-1/3" style={{ top: `${14 + i * 16}%`, background: "linear-gradient(90deg, transparent, #27F4D2, transparent)" }} />
        ))}
        <span className="absolute right-3 top-1 font-display text-[72px] font-black leading-none text-white/[0.05]">{String(slot.round).padStart(2, "0")}</span>
        <div className="absolute bottom-3 left-4">
          <p className="text-[26px] leading-none">{slot.flag}</p>
          <p className="mt-1 font-display text-[12.5px] font-bold uppercase tracking-[0.14em] text-white/85">{slot.name}</p>
          <p className="text-[12px] text-white/80">{slot.venue}</p>
        </div>
        {upcoming && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-[#27F4D2]/40 bg-[#052520]/70 px-2 py-0.5 text-[12px] font-bold uppercase tracking-widest text-[#27F4D2]">
            <CalendarClock className="h-3 w-3" /> Opener expected
          </span>
        )}
      </div>

      <div className="mt-4">
        <h3 className="font-display text-[16px] font-black tracking-wide text-white/90">{slot.name} {slot.status === "upcoming" ? "" : ""}</h3>
        <p className="mt-1 text-[12px] text-white/80">{slot.date}</p>
        <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.02] p-3.5">
          <p className="flex items-center gap-2 text-[12px] font-semibold text-white/85">
            <Radio className="h-3.5 w-3.5 text-[#27F4D2]" />
            {slot.note ?? "This slot lights up automatically the moment data flows in — strategy, moments, results, championship impact and trivia, exactly like the 2026 cards."}
          </p>
          <div className="mt-3 space-y-2">
            <div className="shimmer-line h-2.5 w-3/4 rounded-full" />
            <div className="shimmer-line h-2.5 w-1/2 rounded-full" />
            <div className="shimmer-line h-2.5 w-2/3 rounded-full" />
          </div>
          <p className="mt-3 text-[12px] uppercase tracking-[0.2em] text-white/75">Wired for future data · reusable component</p>
        </div>
      </div>
    </motion.article>
  );
}
