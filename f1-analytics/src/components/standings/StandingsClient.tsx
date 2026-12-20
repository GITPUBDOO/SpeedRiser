"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Trophy,
  Users,
  Shield,
  ArrowUpRight,
  Sparkles,
  ChevronDown,
  MapPin,
  Cpu,
  Search,
  Swords,
} from "lucide-react";
import {
  DRIVERS,
  TEAMS,
  driverRoundPoints,
  cumulative,
  getTeam,
  type Driver,
  type Team,
} from "@/lib/f1data";
import { IMG } from "@/lib/images";
import { SplitHero } from "@/components/ui/SplitHero";
import { DriverChip, useSpotlight } from "@/components/ui/DriverSpotlight";

type Tab = "drivers" | "constructors" | "compare";

export default function StandingsClient() {
  const params = useSearchParams();
  const initialTab = (params.get("tab") as Tab) || "drivers";
  const [tab, setTab] = useState<Tab>(
    ["drivers", "constructors", "compare"].includes(initialTab) ? initialTab : "drivers",
  );
  const [query, setQuery] = useState("");
  const [expandedDriver, setExpandedDriver] = useState<string | null>("ANT");
  const [expandedTeam, setExpandedTeam] = useState<string | null>("MER");
  const [compareA, setCompareA] = useState("ANT");
  const [compareB, setCompareB] = useState("VER");
  const { open } = useSpotlight();

  const totalPts = useMemo(() => TEAMS.reduce((s, t) => s + t.points, 0), []);
  const leaderPts = DRIVERS[0].points;

  const filteredDrivers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DRIVERS;
    return DRIVERS.filter(
      d =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.team.toLowerCase().includes(q) ||
        d.nation.toLowerCase().includes(q),
    );
  }, [query]);

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TEAMS;
    return TEAMS.filter(
      t =>
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.engine.toLowerCase().includes(q) ||
        t.hq.toLowerCase().includes(q),
    );
  }, [query]);

  const donutData = useMemo(
    () => TEAMS.map(t => ({ name: t.name, value: t.points, color: t.color })),
    [],
  );

  const compareSeries = useMemo(() => {
    const dA = DRIVERS.find(d => d.code === compareA) ?? DRIVERS[0];
    const dB = DRIVERS.find(d => d.code === compareB) ?? DRIVERS[1];
    const cA = cumulative(driverRoundPoints(dA.code));
    const cB = cumulative(driverRoundPoints(dB.code));
    return {
      dA,
      dB,
      rows: cA.map((val, i) => ({
        round: `R${i + 1}`,
        [dA.code]: val,
        [dB.code]: cB[i],
      })),
    };
  }, [compareA, compareB]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-2 sm:px-6">
      <SplitHero
        imageSrc={IMG.hubs["drivers-lounge"]}
        imageAlt="2026 Formula 1 Championship Grid"
        accent="#FFD23F"
        imageBadge="25 Drivers · 11 Teams"
        imageBadgeColor="#FFD23F"
      >
        <span className="inline-flex w-fit items-center rounded-full border border-[#FFD23F]/45 bg-[#FFD23F]/12 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.2em] text-[#FFD23F]">
          2026 Championship Atlas
        </span>
        <h1 className="mt-4 font-display text-[30px] font-black leading-[1.06] tracking-tight text-white sm:text-[38px]">
          Every Driver &amp; Constructor,<br />
          <span className="text-gradient">Decoded.</span>
        </h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-white/80">
          Explore all 25 classified drivers and all 11 constructors with round-by-round curves, team share, engine lineage, and teammate deltas — or send any view straight into Chart Studio.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/chart-studio"
            className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" /> Customize in Chart Studio · $4
          </Link>
          <Link
            href="/risers-desk/top-20-2026"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-head text-[12.5px] font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
          >
            Riser&apos;s Desk Top 20 <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </SplitHero>

      {/* Tabs + Search Bar */}
      <section className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#0B1220]/90 p-1.5">
          {[
            { id: "drivers" as Tab, label: "All 25 Drivers", icon: Users, color: "#27F4D2" },
            { id: "constructors" as Tab, label: "All 11 Constructors", icon: Shield, color: "#FFD23F" },
            { id: "compare" as Tab, label: "Head-to-Head", icon: Swords, color: "#4D9FFF" },
          ].map(t => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 font-head text-[13px] font-bold transition ${
                  active ? "text-[#070C18]" : "text-white/80 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="standings-tab-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: t.color }}
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
                <t.icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {tab !== "compare" && (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={tab === "drivers" ? "Filter driver, team, nation..." : "Filter team, engine, HQ..."}
              className="w-full rounded-xl border border-white/15 bg-[#0B1220]/90 py-2.5 pl-10 pr-4 text-[13px] text-white placeholder:text-white/50 focus:border-[#27F4D2]/60 focus:outline-none"
            />
          </div>
        )}
      </section>

      <AnimatePresence mode="wait">
        {/* ================= DRIVERS TAB ================= */}
        {tab === "drivers" && (
          <motion.section
            key="drivers"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="mt-6 space-y-3"
          >
            {filteredDrivers.map(d => (
              <DriverRowCard
                key={d.code}
                driver={d}
                leaderPts={leaderPts}
                isOpen={expandedDriver === d.code}
                onToggle={() => setExpandedDriver(prev => (prev === d.code ? null : d.code))}
                onSpotlight={() => open(d.code)}
              />
            ))}
            {filteredDrivers.length === 0 && (
              <div className="sr-frame rounded-2xl bg-[#0B1220]/90 p-8 text-center text-[14px] text-white/75">
                No drivers match &ldquo;{query}&rdquo;. Try another name, team, or code.
              </div>
            )}
          </motion.section>
        )}

        {/* ================= CONSTRUCTORS TAB ================= */}
        {tab === "constructors" && (
          <motion.section
            key="constructors"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="mt-6 space-y-6"
          >
            {/* Full Grid Donut + Bar overview */}
            <div className="sr-frame grid gap-6 rounded-3xl bg-[#0B1220]/90 p-6 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFD23F]">
                  Full Grid Share · 11 Teams
                </p>
                <div className="relative mt-2 h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData.filter(x => x.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="56%"
                        outerRadius="86%"
                        paddingAngle={2}
                        stroke="rgba(10,10,12,0.85)"
                        strokeWidth={2}
                      >
                        {donutData
                          .filter(x => x.value > 0)
                          .map(e => (
                            <Cell key={e.name} fill={e.color} />
                          ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "rgba(10,10,14,0.96)",
                          border: "1px solid rgba(255,210,63,0.45)",
                          borderRadius: 12,
                          color: "#F5F5F7",
                          fontSize: 12.5,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-num text-[26px] font-bold text-white">{totalPts.toLocaleString()}</span>
                    <span className="font-mono text-[12px] font-bold uppercase tracking-widest text-white/75">Total Pts</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-3">
                <div>
                  <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">
                    Points Distribution
                  </p>
                  <div className="mt-3 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={TEAMS} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="code" tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                        <YAxis tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            background: "rgba(10,10,14,0.96)",
                            border: "1px solid rgba(39,244,210,0.45)",
                            borderRadius: 12,
                            color: "#F5F5F7",
                            fontSize: 12.5,
                          }}
                        />
                        <Bar dataKey="points" radius={[8, 8, 0, 0]}>
                          {TEAMS.map(t => (
                            <Cell key={t.code} fill={t.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <span className="text-[12.5px] text-white/80">
                    Want this chart with your own colors, title, and selected teams?
                  </span>
                  <Link
                    href="/chart-studio?template=constructors-share"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD23F] px-3.5 py-1.5 font-head text-[12px] font-black text-[#070C18] transition hover:brightness-110"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Open in Chart Studio · $4
                  </Link>
                </div>
              </div>
            </div>

            {/* Detailed Team Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              {filteredTeams.map(t => (
                <TeamDetailCard
                  key={t.code}
                  team={t}
                  totalPts={totalPts}
                  isOpen={expandedTeam === t.code}
                  onToggle={() => setExpandedTeam(prev => (prev === t.code ? null : t.code))}
                />
              ))}
            </div>
          </motion.section>
        )}

        {/* ================= HEAD-TO-HEAD COMPARE TAB ================= */}
        {tab === "compare" && (
          <motion.section
            key="compare"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="mt-6"
          >
            <div className="sr-frame rounded-3xl bg-[#0B1220]/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[22px] font-black text-white">Driver Head-to-Head Curve</h2>
                  <p className="mt-1 text-[13px] text-white/75">
                    Pick any two drivers from the 2026 grid to compare cumulative points across all 23 rounds.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={compareA}
                    onChange={e => setCompareA(e.target.value)}
                    className="rounded-xl border border-white/20 bg-[#101014] px-3 py-2 font-head text-[13px] font-bold text-white focus:border-[#27F4D2] focus:outline-none"
                  >
                    {DRIVERS.map(d => (
                      <option key={d.code} value={d.code}>
                        P{d.pos} · {d.name} ({d.points})
                      </option>
                    ))}
                  </select>
                  <span className="font-mono text-[12px] font-bold text-white/60">VS</span>
                  <select
                    value={compareB}
                    onChange={e => setCompareB(e.target.value)}
                    className="rounded-xl border border-white/20 bg-[#101014] px-3 py-2 font-head text-[13px] font-bold text-white focus:border-[#4D9FFF] focus:outline-none"
                  >
                    {DRIVERS.map(d => (
                      <option key={d.code} value={d.code}>
                        P{d.pos} · {d.name} ({d.points})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[compareSeries.dA, compareSeries.dB].map(d => (
                  <div
                    key={d.code}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                    style={{ borderColor: `${d.color}55` }}
                  >
                    <div>
                      <p className="font-mono text-[12px] font-bold uppercase tracking-widest" style={{ color: d.color }}>
                        P{d.pos} · {d.team}
                      </p>
                      <p className="font-display text-[20px] font-black text-white">{d.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-num text-[26px] font-bold" style={{ color: d.color }}>
                        {d.points}
                      </p>
                      <p className="font-mono text-[12px] text-white/70">PTS</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={compareSeries.rows} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cmpA" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={compareSeries.dA.color} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={compareSeries.dA.color} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="cmpB" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={compareSeries.dB.color} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={compareSeries.dB.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="round" tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <YAxis tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,14,0.96)",
                        border: "1px solid rgba(255,210,63,0.45)",
                        borderRadius: 12,
                        color: "#F5F5F7",
                        fontSize: 12.5,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={compareSeries.dA.code}
                      stroke={compareSeries.dA.color}
                      strokeWidth={3}
                      fill="url(#cmpA)"
                    />
                    <Area
                      type="monotone"
                      dataKey={compareSeries.dB.code}
                      stroke={compareSeries.dB.color}
                      strokeWidth={3}
                      fill="url(#cmpB)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <p className="text-[12.5px] text-white/80">
                  Gap: <span className="font-bold text-[#FFD23F]">{Math.abs(compareSeries.dA.points - compareSeries.dB.points)} pts</span> across 23 rounds.
                </p>
                <Link
                  href="/chart-studio?template=head-to-head"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-4 py-2 font-head text-[12.5px] font-black text-[#070C18] transition hover:brightness-110"
                >
                  <Sparkles className="h-4 w-4" /> Customize &amp; Export in Studio · $4
                </Link>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function DriverRowCard({
  driver: d,
  leaderPts,
  isOpen,
  onToggle,
  onSpotlight,
}: {
  driver: Driver;
  leaderPts: number;
  isOpen: boolean;
  onToggle: () => void;
  onSpotlight: () => void;
}) {
  const team = getTeam(d.teamCode);
  const gap = d.points - leaderPts;
  const share = team && team.points > 0 ? Math.round((d.points / team.points) * 100) : 0;
  const series = useMemo(() => {
    const cum = cumulative(driverRoundPoints(d.code));
    return cum.map((pts, i) => ({ r: `R${i + 1}`, pts }));
  }, [d.code]);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/90 transition hover:border-white/25">
      <button
        onClick={onToggle}
        className="relative flex w-full items-center gap-3 px-4 py-3.5 text-left sm:gap-4"
      >
        <span
          className="pointer-events-none absolute inset-y-0 left-0 opacity-20"
          style={{
            width: `${(d.points / leaderPts) * 100}%`,
            background: `linear-gradient(90deg, ${d.color}45, transparent)`,
          }}
        />
        <span className="relative z-10 w-7 text-center font-num text-[15px] font-bold text-white/85">
          {d.pos}
        </span>
        <span
          className="relative z-10 h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: d.color, boxShadow: `0 0 10px ${d.color}` }}
        />
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-head text-[15.5px] font-bold text-white">{d.name}</span>
            {d.num !== undefined && (
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] font-bold text-white/80">
                #{d.num}
              </span>
            )}
            <span className="hidden text-[12px] text-white/65 sm:inline">· {d.nation}</span>
          </div>
          <p className="text-[12.5px] text-white/75">{d.team}</p>
        </div>
        <div className="relative z-10 hidden sm:block">
          <DriverChip code={d.code} size="sm" />
        </div>
        <div className="relative z-10 text-right">
          <span className="block font-num text-[17px] font-bold" style={{ color: d.color }}>
            {d.points}
          </span>
          <span className="block font-mono text-[12px] text-white/65">
            {gap === 0 ? "LEADER" : `${gap} pts`}
          </span>
        </div>
        <ChevronDown
          className={`relative z-10 h-4 w-4 shrink-0 text-white/70 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 bg-[#070C18]/75"
          >
            <div className="grid gap-5 p-5 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-white/70">
                  Season Cumulative Points Curve (R1–R23)
                </p>
                <div className="mt-2 h-[170px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={series} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id={`drv-${d.code}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={d.color} stopOpacity={0.45} />
                          <stop offset="95%" stopColor={d.color} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                      <XAxis dataKey="r" tick={{ fill: "#CBD5E1", fontSize: 12 }} interval={3} />
                      <YAxis tick={{ fill: "#CBD5E1", fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(10,10,14,0.96)",
                          border: `1px solid ${d.color}`,
                          borderRadius: 10,
                          color: "#F5F5F7",
                          fontSize: 12,
                        }}
                      />
                      <Area type="monotone" dataKey="pts" stroke={d.color} strokeWidth={2.5} fill={`url(#drv-${d.code})`} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 lg:col-span-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[12px] text-white/65">Team Share</p>
                    <p className="mt-0.5 font-num text-[20px] font-bold text-white">{share}%</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[12px] text-white/65">Engine</p>
                    <p className="mt-0.5 truncate font-head text-[14px] font-bold text-white">{team?.engine ?? "—"}</p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="flex items-center gap-1.5 text-[12px] text-white/65">
                      <MapPin className="h-3.5 w-3.5" /> Team HQ
                    </p>
                    <p className="mt-0.5 font-head text-[14px] font-bold text-white">{team?.hq ?? "—"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={onSpotlight}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-2 font-head text-[12px] font-bold text-white transition hover:bg-white/10"
                  >
                    <Trophy className="h-3.5 w-3.5 text-[#FFD23F]" /> Open Spotlight
                  </button>
                  <Link
                    href="/chart-studio?template=drivers-top"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD23F] px-3 py-2 font-head text-[12px] font-black text-[#070C18] transition hover:brightness-110"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Customize · $4
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TeamDetailCard({
  team: t,
  totalPts,
  isOpen,
  onToggle,
}: {
  team: Team;
  totalPts: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const share = totalPts > 0 ? Math.round((t.points / totalPts) * 1000) / 10 : 0;
  const teamDrivers = DRIVERS.filter(d => t.drivers.includes(d.code));

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/90 transition hover:border-white/25"
      style={{ borderTop: `3px solid ${t.color}` }}
    >
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-3 p-5 text-left">
        <div className="min-w-0">
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: t.color }}>
            P{t.pos} · {t.code} · {share}% of Grid
          </p>
          <h3 className="mt-0.5 font-display text-[20px] font-black text-white">{t.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12.5px] text-white/75">
            <span className="inline-flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5" /> {t.engine}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {t.hq}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <span className="block font-num text-[26px] font-bold" style={{ color: t.color }}>
            {t.points}
          </span>
          <span className="block font-mono text-[12px] text-white/65">PTS</span>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/10 bg-[#070C18]/75 p-4"
          >
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-white/65">
              2026 Driver Lineup Breakdown
            </p>
            <div className="mt-2.5 space-y-2">
              {teamDrivers.map(d => {
                const dShare = t.points > 0 ? Math.round((d.points / t.points) * 100) : 0;
                return (
                  <div key={d.code} className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-head text-[14px] font-bold text-white">{d.name}</span>
                      <span className="font-num text-[14px] font-bold" style={{ color: d.color }}>
                        {d.points} pts ({dShare}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${dShare}%`, background: d.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

