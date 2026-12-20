"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Trophy,
  Hash,
  Flag,
  TrendingUp,
  Users,
  ChevronDown,
  Quote,
  ShieldCheck,
  MapPin,
  Cpu,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { getDriver, getTeam, DRIVERS, driverRoundPoints, cumulative, MODEL_NOTE } from "@/lib/f1data";
import { IMG, QUOTES } from "@/lib/images";
import { DataTrust } from "@/components/ui/DataTrust";

const Ctx = createContext<{ open: (code: string) => void }>({ open: () => {} });
export const useSpotlight = () => useContext(Ctx);

type AccKey = "curve" | "team" | "bio" | "receipts";

export function SpotlightProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState<string | null>(null);
  const [openAcc, setOpenAcc] = useState<AccKey>("curve");

  const d = code ? getDriver(code) : null;
  const t = d ? getTeam(d.teamCode) : null;
  const img = d ? IMG.drivers[d.code] : null;
  const quote = d ? QUOTES[d.code] : null;
  const wins = d?.code === "ANT" ? 10 : d?.code === "VER" ? 5 : null;
  const teammate = d ? DRIVERS.find(x => x.teamCode === d.teamCode && x.code !== d.code) : null;

  const chartData = useMemo(() => {
    if (!d) return [];
    const cum = cumulative(driverRoundPoints(d.code));
    const mateCum = teammate ? cumulative(driverRoundPoints(teammate.code)) : null;
    return cum.map((pts, i) => ({
      round: `R${i + 1}`,
      [d.code]: pts,
      ...(teammate && mateCum ? { [teammate.code]: mateCum[i] } : {}),
    }));
  }, [d, teammate]);

  const openDriver = (nextCode: string) => {
    setCode(nextCode);
    setOpenAcc("curve");
  };

  const toggle = (key: AccKey) => setOpenAcc(prev => (prev === key ? "curve" : key));

  return (
    <Ctx.Provider value={{ open: openDriver }}>
      {children}

      <AnimatePresence>
        {d && t && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-[#030509]/85 backdrop-blur-xl sm:items-center sm:p-6"
            onClick={() => setCode(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 56, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.97, y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={e => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[28px] border-2 border-b-0 sm:max-h-[90vh] sm:rounded-[26px] sm:border-b-2"
              style={{
                borderColor: d.color,
                background: "linear-gradient(155deg, rgba(14,20,34,0.99), rgba(7,11,20,0.99))",
                boxShadow: `0 40px 120px rgba(0,0,0,0.8), 0 0 60px ${d.color}28`,
              }}
            >
              {/* Header Strip */}
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3.5 sm:px-6">
                <span
                  className="shrink-0 rounded-xl px-2.5 py-1 font-mono text-[13px] font-bold text-[#070C18]"
                  style={{ background: d.color }}
                >
                  #{d.num ?? "--"}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-[20px] font-bold text-white sm:text-[24px]">
                    {d.name.split(" ").slice(0, -1).join(" ")}{" "}
                    <span style={{ color: d.color }}>{d.name.split(" ").slice(-1)}</span>
                  </h3>
                  <p className="truncate font-mono text-[12px] uppercase tracking-[0.2em] text-white/75">
                    {d.nation} · {t.name} · {t.engine}
                  </p>
                </div>
                <button
                  onClick={() => setCode(null)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-head text-[12px] font-bold text-white transition hover:bg-white/15"
                >
                  <X className="h-3.5 w-3.5" /> Close
                </button>
              </div>

              {/* Body: 40% Clean Unobstructed Portrait | 60% KPIs + Accordions */}
              <div className="grid min-h-0 flex-1 lg:grid-cols-5">
                {/* LEFT — 100% CLEAN DRIVER PORTRAIT (zero overlays cropping the photo) */}
                <div className="relative min-h-[260px] overflow-hidden bg-[#0A0F1A] lg:col-span-2 lg:min-h-0">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={d.name}
                      className="h-full w-full object-cover object-top brightness-105 contrast-105 saturate-110"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center"
                      style={{ background: `linear-gradient(160deg, ${d.color}2e, #0A1120 75%)` }}
                    >
                      <Flag className="h-20 w-20 text-white/15" />
                    </div>
                  )}
                </div>

                {/* RIGHT — Top KPI Row + Scrollable Accordions */}
                <div className="nice-scroll flex flex-col gap-3.5 overflow-y-auto p-5 sm:p-6 lg:col-span-3">
                  {/* Moved KPIs here (top of text pane — NEVER on the photo!) */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { l: "Standings", v: `P${d.pos}`, i: Trophy, c: "#FF3B30" },
                      { l: "Points", v: `${d.points}`, i: Flag, c: "#22C55E" },
                      { l: wins ? "Wins" : "Car #", v: wins ? `${wins}` : `${d.num ?? "--"}`, i: Hash, c: "#FACC15" },
                    ].map(s => (
                      <div
                        key={s.l}
                        className="rounded-2xl border bg-white/[0.03] px-3 py-2.5 text-center"
                        style={{ borderColor: `${s.c}66` }}
                      >
                        <p className="flex items-center justify-center gap-1 font-mono text-[12px] uppercase tracking-[0.14em] text-white/80">
                          <s.i className="h-3 w-3" style={{ color: s.c }} /> {s.l}
                        </p>
                        <p className="mt-0.5 font-num text-[22px] font-bold leading-tight" style={{ color: s.c }}>
                          {s.v}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Accordion 1: 2026 Season Curve (Rich Interactive Recharts AreaChart) */}
                  <AccordionBlock
                    title={`2026 Season Curve · ${d.points} pts`}
                    icon={TrendingUp}
                    accent="#3B82F6"
                    isOpen={openAcc === "curve"}
                    onToggle={() => toggle("curve")}
                  >
                    <div className="h-[220px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                          <defs>
                            <linearGradient id={`spot-${d.code}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={d.color} stopOpacity={0.45} />
                              <stop offset="95%" stopColor={d.color} stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                          <XAxis dataKey="round" tick={{ fill: "#E5E7EB", fontSize: 12 }} interval={3} />
                          <YAxis tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                          <Tooltip
                            contentStyle={{
                              background: "rgba(10,12,18,0.96)",
                              border: `1px solid ${d.color}`,
                              borderRadius: 12,
                              color: "#FFFFFF",
                              fontSize: 12.5,
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey={d.code}
                            name={d.name}
                            stroke={d.color}
                            strokeWidth={3}
                            fill={`url(#spot-${d.code})`}
                            animationDuration={700}
                          />
                          {teammate && (
                            <Area
                              type="monotone"
                              dataKey={teammate.code}
                              name={teammate.name}
                              stroke="rgba(255,255,255,0.55)"
                              strokeWidth={2}
                              strokeDasharray="4 4"
                              fill="none"
                              animationDuration={700}
                            />
                          )}
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="mt-2 text-[12px] leading-snug text-white/70">{MODEL_NOTE}</p>
                  </AccordionBlock>

                  {/* Accordion 2: Garage Neighbour & Team Profile */}
                  <AccordionBlock
                    title="Garage Neighbour & Team Profile"
                    icon={Users}
                    accent="#22C55E"
                    isOpen={openAcc === "team"}
                    onToggle={() => toggle("team")}
                  >
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2.5 text-[12.5px]">
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                          <p className="flex items-center gap-1.5 text-[12px] text-white/65">
                            <Cpu className="h-3.5 w-3.5 text-[#3B82F6]" /> Power Unit
                          </p>
                          <p className="mt-0.5 font-head font-bold text-white">{t.engine}</p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                          <p className="flex items-center gap-1.5 text-[12px] text-white/65">
                            <MapPin className="h-3.5 w-3.5 text-[#F97316]" /> Team HQ
                          </p>
                          <p className="mt-0.5 font-head font-bold text-white">{t.hq}</p>
                        </div>
                      </div>

                      {teammate && (() => {
                        const pairTotal = Math.max(d.points + teammate.points, 1);
                        const myPct = Math.round((d.points / pairTotal) * 100);
                        const matePct = 100 - myPct;
                        return (
                          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                            <div className="flex items-center justify-between text-[13px] font-bold">
                              <span style={{ color: d.color }}>
                                {d.name} · {d.points} pts ({myPct}%)
                              </span>
                              <button
                                onClick={() => openDriver(teammate.code)}
                                className="text-white/80 underline-offset-2 transition hover:text-white hover:underline"
                              >
                                {teammate.name} · {teammate.points} pts ({matePct}%)
                              </button>
                            </div>
                            <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-white/10">
                              <div className="h-full" style={{ width: `${myPct}%`, background: d.color }} />
                              <div className="h-full bg-white/40" style={{ width: `${matePct}%` }} />
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </AccordionBlock>

                  {/* Accordion 3: Season Summary & Quote */}
                  <AccordionBlock
                    title="Season Summary & Quote"
                    icon={Quote}
                    accent="#FACC15"
                    isOpen={openAcc === "bio"}
                    onToggle={() => toggle("bio")}
                  >
                    {quote && (
                      <blockquote className="mb-3 rounded-xl border-l-2 border-[#FACC15] bg-white/[0.03] px-3.5 py-2.5">
                        <p className="font-display text-[15px] italic text-white">&ldquo;{quote.text}&rdquo;</p>
                        <p className="mt-1 font-mono text-[12px] text-[#FACC15]">— {quote.where}</p>
                      </blockquote>
                    )}
                    <p className="text-[13px] leading-relaxed text-white/85">
                      {d.code === "ANT"
                        ? "Top of the official 2026 drivers' table with 442 points — becoming the youngest World Champion in Formula 1 history."
                        : d.code === "VER"
                        ? "Second in the official 2026 drivers' standings with 341 points for Red Bull Racing."
                        : d.code === "HAM"
                        ? "Fifth in the official 2026 drivers' standings with 283 points in Ferrari red."
                        : d.code === "RUS"
                        ? "Third in the official 2026 drivers' standings with 294 points for Mercedes."
                        : `Racing the ${t.name} ${t.engine} package out of ${t.hq}, finishing P${d.pos} in the 2026 standings with ${d.points} points.`}
                    </p>
                  </AccordionBlock>

                  {/* Accordion 4: Data, With Receipts */}
                  <AccordionBlock
                    title="Data, With Receipts"
                    icon={ShieldCheck}
                    accent="#F97316"
                    isOpen={openAcc === "receipts"}
                    onToggle={() => toggle("receipts")}
                  >
                    <DataTrust compact />
                  </AccordionBlock>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

function AccordionBlock({
  title,
  icon: Icon,
  accent,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accent: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="overflow-hidden rounded-2xl border bg-white/[0.02] transition"
      style={{ borderColor: isOpen ? `${accent}80` : "rgba(255,255,255,0.12)" }}
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-white/[0.03]"
      >
        <span className="flex items-center gap-2 font-head text-[13px] font-bold uppercase tracking-[0.14em]" style={{ color: accent }}>
          <Icon className="h-4 w-4" style={{ color: accent }} /> {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white/75 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/8 px-4 pb-4 pt-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
      className={`group inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] font-mono font-bold transition-all hover:-translate-y-0.5 hover:border-white/30 ${size === "sm" ? "px-2 py-0.5 text-[12px]" : "px-2.5 py-1 text-[12px]"}`}
      style={{ color: d.color }}
      title={`Meet ${d.name}`}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color, boxShadow: `0 0 8px ${d.color}` }} />
      {d.code}
    </button>
  );
}
