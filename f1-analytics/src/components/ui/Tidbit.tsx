"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Quote } from "lucide-react";

const GLOBAL_FACTS = [
  "F1's carbon brakes glow above 500°C — cold brakes are the sport's cruellest trap.",
  "A Formula 1 gearbox shifts in under 50 milliseconds — faster than a hummingbird's wingbeat.",
  "DRS can add 15-20 km/h on a straight — the difference between a procession and a duel.",
  "An F1 driver loses up to 3kg of body fluid per hot race — Singapore is the annual weigh-in horror story.",
  "The halo can withstand the weight of a double-decker bus — a safety revolution in titanium.",
  "F1 fuel flows at under 100kg/hour in race trim — the era of refuelling mid-pit-stop is long gone.",
];

// ------------------------------------------------------------
// TITBITS — the rotating fact strip. Dark glass, accent-coded,
// auto-cycling with click dots. Placed between sections so no
// scroll feels empty.
// ------------------------------------------------------------
export function Titbits({ facts, accent = "#27F4D2", label = "Titbits" }: { facts?: string[]; accent?: string; label?: string }) {
  const list = facts?.length ? facts : GLOBAL_FACTS;
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI(v => (v + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, margin: "-40px", amount: 0.25 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl border border-white/10"
      style={{ background: `linear-gradient(100deg, rgba(255,255,255,0.045), transparent 55%), linear-gradient(180deg, rgba(10,17,32,0.9), rgba(7,12,24,0.94))` }}
    >
      <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: `linear-gradient(180deg, ${accent}, transparent)` }} />
      <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 0.07 }} className="pointer-events-none absolute inset-y-0 right-8"
        style={{ background: `radial-gradient(200px 120px at 90% 50%, ${accent}, transparent)` }} />
      <div className="relative flex flex-wrap items-center gap-3 px-5 py-4 sm:px-7">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
          <Sparkles className="h-4 w-4" style={{ color: accent }} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[9.5px] font-bold uppercase tracking-[0.3em]" style={{ color: accent }}>{label}</p>
          <div className="mt-1 min-h-[40px] flex-1 sm:min-h-[24px]">
            <AnimatePresence mode="wait">
              <motion.p key={i}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="flex min-h-[24px] items-center text-[13px] leading-snug text-white/75">
                {list[i]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <div className="flex gap-1.5">
          {list.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className="h-1.5 rounded-full transition-all"
              style={{ width: k === i ? 20 : 8, background: k === i ? accent : "rgba(255,255,255,0.18)" }} aria-label={`fact ${k + 1}`} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/** backward-compatible alias */
export const TidbitPanel = Titbits;

// ------------------------------------------------------------
// WHITE QUOTE PANEL — the striking light-mode moment on the
// navy page. A white editorial card floating over race
// photography, which bleeds out beneath it as a coloured
// shadow. Used for driver & champion quotes.
// ------------------------------------------------------------
export function WhiteQuotePanel({
  photo, quote, who, where, chip, accent = "#E10600",
}: {
  photo: string; quote: string; who: string; where: string; chip?: string; accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: "-40px", amount: 0.25 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative py-5"
    >
      {/* race photography as the shadow */}
      <div className="absolute inset-x-4 top-9 -z-0 overflow-hidden rounded-3xl opacity-45 blur-[2px] sm:inset-x-8"
        style={{ transform: "rotate(-1.6deg) scale(1.02)", boxShadow: `0 34px 70px rgba(0,0,0,0.55), 0 0 60px ${accent}30` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" className="h-40 w-full object-cover sm:h-44" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(120deg, ${accent}55, rgba(7,12,24,0.72) 70%)` }} />
      </div>

      {/* the white panel */}
      <motion.div
        initial={{ scale: 0.97, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
        className="relative rounded-3xl bg-[#F5F7FB] p-6 shadow-[0_28px_80px_rgba(3,6,14,0.6)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{ background: `linear-gradient(140deg, ${accent}, ${accent}BB)`, boxShadow: `0 8px 22px ${accent}55` }}>
            <Quote className="h-5 w-5 text-white" strokeWidth={2.6} />
          </span>
          {chip && (
            <span className="rounded-full px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#0A0F1C]"
              style={{ background: accent }}>{chip}</span>
          )}
        </div>
        <p className="mt-4 font-head text-[17px] font-medium italic leading-relaxed text-[#101828] sm:text-[19px]">
          &ldquo;{quote}&rdquo;
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#0A0F1C]/10 pt-4">
          <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.16em] text-[#0A0F1C]">{who}</p>
          <p className="text-[11px] text-[#0A0F1C]/55">{where}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ------------------------------------------------------------
// STAT DROP — a big-number panel: one headline figure that
// falls into place, with a supporting line. Fills small gaps
// between sections with something worth reading.
// ------------------------------------------------------------
export function StatDrop({ value, label, sub, accent = "#27F4D2" }: { value: string; label: string; sub?: string; accent?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: "-40px", amount: 0.3 }} transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass relative overflow-hidden rounded-2xl px-6 py-5"
    >
      <motion.span
        initial={{ scale: 0.8, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.1 }}
        className="block font-mono text-[34px] font-bold leading-none" style={{ color: accent }}>
        {value}
      </motion.span>
      <p className="mt-2 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">{label}</p>
      {sub && <p className="mt-1 text-[11.5px] leading-snug text-white/50">{sub}</p>}
      <span className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${accent}44, transparent 70%)` }} />
    </motion.div>
  );
}
