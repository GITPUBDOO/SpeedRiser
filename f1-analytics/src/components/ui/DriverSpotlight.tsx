"use client";

import { createContext, useContext, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy, MapPin, Hash, Quote, Flag, TrendingUp, Users } from "lucide-react";
import { getDriver, getTeam, DRIVERS, driverRoundPoints, cumulative, MODEL_NOTE } from "@/lib/f1data";
import { IMG, QUOTES } from "@/lib/images";

const Ctx = createContext<{ open: (code: string) => void }>({ open: () => {} });
export const useSpotlight = () => useContext(Ctx);

// feather-light sparkline — the season's cumulative points curve
function Sparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points, 1);
  const w = 260, h = 64;
  const d = points.map((p, i) =>
    `${i === 0 ? "M" : "L"} ${(i / (points.length - 1)) * w} ${h - (p / max) * (h - 6) - 3}`,
  ).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full">
      <defs>
        <linearGradient id={`sp-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill={`url(#sp-${color.replace("#", "")})`} stroke="none" />
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: "easeOut" }}
        style={{ filter: `drop-shadow(0 0 6px ${color}80)` }} />
    </svg>
  );
}

export function SpotlightProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState<string | null>(null);
  const d = code ? getDriver(code) : null;
  const t = d ? getTeam(d.teamCode) : null;
  const quote = d ? QUOTES[d.code] : null;
  const img = d ? IMG.drivers[d.code] : null;
  const curve = d ? cumulative(driverRoundPoints(d.code)) : [];
  const wins = d?.code === "ANT" ? 10 : d?.code === "VER" ? 5 : null;
  const teammate = d ? DRIVERS.find(x => x.teamCode === d.teamCode && x.code !== d.code) : null;

  return (
    <Ctx.Provider value={{ open: setCode }}>
      {children}

      <AnimatePresence>
        {d && t && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#030509]/80 p-[4vw] backdrop-blur-xl"
            onClick={() => setCode(null)}
          >
            {/* the 85 × 85 glassy dossier */}
            <motion.div
              initial={{ scale: 0.92, y: 44, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.94, y: 26, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 24 }}
              onClick={e => e.stopPropagation()}
              className="relative flex h-[85vh] w-[85vw] flex-col overflow-hidden rounded-[26px] border border-white/15"
              style={{ background: `linear-gradient(155deg, rgba(14,22,40,0.985), rgba(7,12,24,0.99))`, boxShadow: `0 40px 120px rgba(0,0,0,0.75), 0 0 90px ${d.color}1f` }}
            >
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: `linear-gradient(90deg, ${d.color}, transparent 72%)` }} />

              {/* header strip */}
              <div className="flex items-center gap-3 border-b border-white/8 px-5 py-3 sm:px-7">
                <span className="rounded-xl px-2.5 py-1 font-mono text-[13px] font-bold text-black" style={{ background: d.color }}>#{d.num ?? "--"}</span>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-[17px] font-black text-white sm:text-xl">
                    {d.name.split(" ").slice(0, -1).join(" ")} <span style={{ color: d.color }}>{d.name.split(" ").slice(-1)}</span>
                  </h3>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-white/40">{d.nation} · {t.name} · {t.engine}</p>
                </div>
                <button onClick={() => setCode(null)}
                  className="ml-auto flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/60 transition hover:bg-white/15 hover:text-white">
                  <X className="h-3.5 w-3.5" /> Close dossier
                </button>
              </div>

              {/* scrollable dossier body */}
              <div className="nice-scroll grid min-h-0 flex-1 gap-0 overflow-y-auto lg:grid-cols-5">
                {/* portrait rail */}
                <div className="relative min-h-[240px] lg:col-span-2">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={d.name} className="absolute inset-0 h-full w-full object-cover object-top" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center" style={{ background: `linear-gradient(160deg, ${d.color}2e, #0A1120 75%)` }}>
                      <Flag className="h-20 w-20 text-white/10" />
                    </div>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-[#0A1120] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { l: "Standings", v: `P${d.pos}`, i: Trophy },
                        { l: "Points", v: `${d.points}`, i: Flag },
                        { l: wins ? "Wins" : "Car #", v: wins ? `${wins}` : (d.num ?? "--"), i: Hash },
                      ].map(s => (
                        <div key={s.l} className="glass rounded-xl px-3 py-2.5 text-center">
                          <p className="flex items-center justify-center gap-1 text-[8.5px] uppercase tracking-[0.16em] text-white/45"><s.i className="h-3 w-3" /> {s.l}</p>
                          <p className="mt-0.5 font-mono text-[16px] font-bold" style={{ color: d.color }}>{s.v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* dossier content */}
                <div className="space-y-4 p-5 sm:p-6 lg:col-span-3">
                  <div className="glass rounded-2xl p-4">
                    <p className="flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: d.color }}>
                      <TrendingUp className="h-3.5 w-3.5" /> 2026 season curve · {d.points} pts
                    </p>
                    <Sparkline points={curve} color={d.color} />
                    <p className="text-[9.5px] leading-snug text-white/30">{MODEL_NOTE}</p>
                  </div>

                  {quote && (
                    <div className="rounded-2xl border p-4" style={{ borderColor: `${d.color}44`, background: `linear-gradient(120deg, ${d.color}10, transparent)` }}>
                      <Quote className="h-4 w-4" style={{ color: d.color }} />
                      <p className="mt-2 font-head text-[14.5px] italic leading-relaxed text-white/85">&ldquo;{quote.text}&rdquo;</p>
                      <p className="mt-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-white/40"><MapPin className="h-3 w-3" /> {quote.where}</p>
                    </div>
                  )}

                  {teammate && (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">
                        <Users className="h-3.5 w-3.5" /> garage neighbour
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="font-mono text-[13px] font-bold" style={{ color: teammate.color }}>{teammate.code}</span>
                        <span className="text-[12px] text-white/70">{teammate.name}</span>
                        <span className="ml-auto rounded-full bg-white/6 px-2.5 py-0.5 font-mono text-[11px] text-white/60">
                          {d.points} : {teammate.points} pts
                        </span>
                      </div>
                    </div>
                  )}

                  <p className="text-[12.5px] leading-relaxed text-white/55">
                    {d.code === "ANT"
                      ? "The 2026 World Champion — the youngest in F1 history at 20y 68d, the first Italian title since Ascari (1953), with 10 wins, 18 podiums and 7 poles. Clinched in Mexico City with four rounds to spare."
                      : d.code === "VER"
                      ? "The 2026 runner-up: five wins including the Sepang round, and the sport's fiercest Sunday predator — 316 points and a Las Vegas rivalry that defined the season."
                      : d.code === "HAM"
                      ? "Ferrari's veteran headline act — 275 points in his second red season, bringing the fight to the very top of the table."
                      : d.code === "RUS"
                      ? "The champion's wingman: 282 points, podiums aplenty and the quiet consistency that powered Mercedes' ninth constructors' crown."
                      : `Racing the ${t.name} ${t.engine} package in ${t.hq} colours, P${d.pos} in the 2026 standings with ${d.points} points.`}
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
