"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

const GLOBAL_FACTS = [
  "F1's carbon brakes glow above 500°C — cold brakes are the sport's cruellest trap.",
  "A Formula 1 gearbox shifts in under 50 milliseconds — faster than a hummingbird's wingbeat.",
  "DRS can add 15-20 km/h on a straight — the difference between a procession and a duel.",
  "An F1 driver loses up to 3kg of body fluid per hot race — Singapore is the annual weigh-in horror story.",
  "The halo can withstand the weight of a double-decker bus — a safety revolution in titanium.",
  "F1 fuel flows at under 100kg/hour in race trim — the era of refuelling mid-pit-stop is long gone.",
];

export function TidbitPanel({ facts, accent = "#27F4D2", label = "Paddock Tidbit" }: { facts?: string[]; accent?: string; label?: string }) {
  const list = facts?.length ? facts : GLOBAL_FACTS;
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI(v => (v + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [list.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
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
