"use client";

import { createContext, useContext, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy, MapPin, Hash, Quote, Flag } from "lucide-react";
import { getDriver, getTeam, DRIVERS } from "@/lib/f1data";
import { IMG, QUOTES } from "@/lib/images";

const Ctx = createContext<{ open: (code: string) => void }>({ open: () => {} });
export const useSpotlight = () => useContext(Ctx);

export function SpotlightProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState<string | null>(null);
  const d = code ? getDriver(code) : null;
  const t = d ? getTeam(d.teamCode) : null;
  const quote = d ? QUOTES[d.code] : null;
  const img = d ? IMG.drivers[d.code] : null;
  const wins = d?.code === "ANT" ? 10 : d?.code === "VER" ? 5 : null;

  return (
    <Ctx.Provider value={{ open: setCode }}>
      {children}

      <AnimatePresence>
        {d && t && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#030509]/75 p-4 backdrop-blur-md"
            onClick={() => setCode(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15"
              style={{ background: `linear-gradient(150deg, rgba(13,21,38,0.98), rgba(7,12,24,0.99))`, boxShadow: `0 30px 90px rgba(0,0,0,0.7), 0 0 60px ${d.color}22` }}
            >
              {/* accent bar */}
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${d.color}, transparent 70%)` }} />

              <div className="grid md:grid-cols-5">
                {/* image side */}
                <div className="relative min-h-[240px] md:col-span-2">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={d.name} className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${d.color}33, #0A1120 70%)` }}>
                      <Flag className="absolute inset-0 m-auto h-16 w-16 text-white/10" />
                    </div>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0A1120] via-transparent to-transparent md:bg-gradient-to-r" />
                  <span className="absolute right-4 top-4 rounded-xl px-2.5 py-1 font-mono text-[13px] font-bold text-black shadow-lg" style={{ background: d.color }}>
                    #{d.num ?? "--"}
                  </span>
                </div>

                {/* data side */}
                <div className="relative p-6 md:col-span-3 md:p-8">
                  <button onClick={() => setCode(null)} className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-white/60 transition hover:bg-white/15 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>

                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/40">{d.nation} · {t.name}</p>
                  <h3 className="mt-1 font-display text-[28px] font-black leading-tight text-white">
                    {d.name.split(" ").slice(0, -1).join(" ")} <span style={{ color: d.color }}>{d.name.split(" ").slice(-1)}</span>
                  </h3>

                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    {[
                      { l: "Championship", v: `P${d.pos}`, i: Trophy },
                      { l: "Points 2026", v: `${d.points}`, i: Flag },
                      { l: wins ? "Wins" : "Car", v: wins ? `${wins}` : t.engine, i: Hash },
                    ].map(s => (
                      <div key={s.l} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                        <p className="flex items-center gap-1 text-[9px] uppercase tracking-[0.18em] text-white/40"><s.i className="h-3 w-3" /> {s.l}</p>
                        <p className="mt-1 font-mono text-[15px] font-bold" style={{ color: d.color }}>{s.v}</p>
                      </div>
                    ))}
                  </div>

                  {quote && (
                    <div className="glass mt-4 rounded-2xl p-4" style={{ borderColor: `${d.color}44` }}>
                      <Quote className="h-4 w-4" style={{ color: d.color }} />
                      <p className="mt-2 text-[13px] italic leading-relaxed text-white/80">&ldquo;{quote.text}&rdquo;</p>
                      <p className="mt-2 flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-white/35"><MapPin className="h-3 w-3" /> {quote.where}</p>
                    </div>
                  )}

                  <p className="mt-4 text-[11px] leading-relaxed text-white/40">
                    {d.code === "ANT"
                      ? "The 2026 World Champion — the youngest in F1 history at 20y 68d, the first Italian since Ascari (1953), with 10 wins, 18 podiums and 7 poles."
                      : d.code === "VER"
                      ? "The 2026 runner-up: five wins including the Sepang round, and the sport's fiercest Sunday predator."
                      : `Racing the ${t.name} ${t.engine} package in ${t.hq} colours, P${d.pos} in the 2026 standings.`}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

/** Clickable driver chip that opens the spotlight */
export function DriverChip({ code, size = "md" }: { code: string; size?: "sm" | "md" }) {
  const { open } = useSpotlight();
  const d = DRIVERS.find(x => x.code === code);
  if (!d) return null;
  return (
    <button
      onClick={() => open(code)}
      className={`group inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] font-mono font-bold transition-all hover:-translate-y-0.5 hover:border-white/30 ${size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11.5px]"}`}
      style={{ color: d.color }}
      title={`Meet ${d.name}`}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color, boxShadow: `0 0 8px ${d.color}` }} />
      {d.code}
    </button>
  );
}
