"use client";

import { useState, type ElementType, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, Flag, Disc3, Zap, ListOrdered, Trophy, Sparkles, CalendarClock, Radio, BadgeCheck,
} from "lucide-react";
import type { RaceEntry, ProvisionalSlot } from "@/lib/calendar";

const ICONS: Record<string, ElementType> = {
  flag: Flag, disc: Disc3, zap: Zap, list: ListOrdered, trophy: Trophy, sparkles: Sparkles,
};

/* ---------- gorgeous circuit image placeholder ---------- */
function CircuitArt({ race }: { race: RaceEntry }) {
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
          <p className="text-[10.5px] text-white/45">{race.city} · {race.country}</p>
        </div>
        <span className="rounded-lg px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-black" style={{ background: race.color }}>
          {race.date}
        </span>
      </div>
      {race.verified && (
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-[#27F4D2]/40 bg-[#052520]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#27F4D2] backdrop-blur">
          <BadgeCheck className="h-3 w-3" /> Verified
        </span>
      )}
    </div>
  );
}

/* ---------- accordion section ---------- */
function AccordionSection({ icon, title, texts, open, onToggle, color }: {
  icon: string; title: string; texts: string[]; open: boolean; onToggle: () => void; color: string;
}) {
  const Icon = ICONS[icon] ?? Flag;
  return (
    <div className={`overflow-hidden rounded-xl border transition-colors ${open ? "border-white/20 bg-white/[0.055]" : "border-white/8 bg-white/[0.02] hover:border-white/16"}`}>
      <button onClick={onToggle} className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left ${open ? "acc-open" : ""}`}>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10" style={{ background: `${color}18` }}>
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </span>
        <span className="flex-1 font-head text-[13px] font-bold text-white/85">{title}</span>
        <ChevronDown className="acc-spin h-4 w-4 text-white/40" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="space-y-2.5 px-4 pb-4 pt-1">
              {texts.map((t, i) => (
                <motion.p key={i}
                  initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.07, duration: 0.35 }}
                  className="flex gap-2 text-[12.5px] leading-relaxed text-white/65">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ background: color }} />
                  {t}
                </motion.p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 2026 completed race card ---------- */
export function RaceCard({ race }: { race: RaceEntry }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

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
        {race.winner && (
          <span className="rounded-full border border-[#FFD23F]/30 bg-[#FFD23F]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFD23F]">
            🏆 {race.winner}
          </span>
        )}
        <span className="rounded-full bg-white/6 px-2.5 py-1 font-mono text-[10px] text-white/50">{race.laps} laps · {race.length}</span>
        <span className="rounded-full bg-white/6 px-2.5 py-1 text-[10px] text-white/50">{race.type}</span>
      </div>

      <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/55">{race.sections[0].text[0]}</p>

      {/* accordion */}
      <div className="mt-4 space-y-2">
        <p className="px-1 font-display text-[9.5px] font-bold uppercase tracking-[0.3em] text-white/35">
          How it ran & ended — 6 sections, tap to open
        </p>
        {race.sections.map((s, i) => (
          <AccordionSection key={i} icon={s.icon} title={s.title} texts={s.text}
            open={openIdx === i} onToggle={() => setOpenIdx(openIdx === i ? null : i)} color={race.color} />
        ))}
      </div>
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
          <p className="text-[10.5px] text-white/40">{slot.venue}</p>
        </div>
        {upcoming && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full border border-[#27F4D2]/40 bg-[#052520]/70 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#27F4D2]">
            <CalendarClock className="h-3 w-3" /> Opener expected
          </span>
        )}
      </div>

      <div className="mt-4">
        <h3 className="font-display text-[16px] font-black tracking-wide text-white/90">{slot.name} {slot.status === "upcoming" ? "" : ""}</h3>
        <p className="mt-1 text-[12px] text-white/45">{slot.date}</p>
        <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.02] p-3.5">
          <p className="flex items-center gap-2 text-[11.5px] font-semibold text-white/55">
            <Radio className="h-3.5 w-3.5 text-[#27F4D2]" />
            {slot.note ?? "This slot lights up automatically the moment data flows in — strategy, moments, results, championship impact and trivia, exactly like the 2026 cards."}
          </p>
          <div className="mt-3 space-y-2">
            <div className="shimmer-line h-2.5 w-3/4 rounded-full" />
            <div className="shimmer-line h-2.5 w-1/2 rounded-full" />
            <div className="shimmer-line h-2.5 w-2/3 rounded-full" />
          </div>
          <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-white/30">Wired for future data · reusable component</p>
        </div>
      </div>
    </motion.article>
  );
}
