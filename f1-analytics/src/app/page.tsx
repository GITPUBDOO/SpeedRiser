"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Trophy, Flag, Newspaper, ChevronRight, Sparkles, Activity, Swords, Wrench, Gauge, CalendarDays, Crown, ArrowUpRight, Zap, Users, FlaskConical,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from "recharts";
import { DRIVERS, NEWS, YOUNGEST_CHAMPS, driverRoundPoints, cumulative, TEAMS as T } from "@/lib/f1data";
import { IMG } from "@/lib/images";
import { Titbits } from "@/components/ui/Tidbit";
import { DriverChip, useSpotlight } from "@/components/ui/DriverSpotlight";
import { useAssistant } from "@/components/ui/Assistant";
import { DataTrust } from "@/components/ui/DataTrust";
import { DATA_SOURCES } from "@/lib/dataSources";
import { GlowReveal, Odometer } from "@/components/ui/MotionPrimitives";
import { PaddockPulseHome } from "@/components/social/PaddockPulseHome";
import { PaddockVortex } from "@/components/home/PaddockVortex";
import { TitleRaceLiveStage } from "@/components/home/TitleRaceLiveStage";
import { SeasonInfographicWall } from "@/components/charts/InfographicSuite";
import { SectionDial } from "@/components/charts/SectionDial";
import { PillProgressBars } from "@/components/charts/PillProgressBars";

const fadeUp = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.6, ease: "easeOut" as const } };

const PAGES = [
  { href: "/race-center", icon: Flag, name: "Race Center", desc: "Tyre Decoder, Race Pace Lab & Overtake Radar", color: "#FF3B30" },
  { href: "/paddock-corner", icon: Activity, name: "Paddock Corner", desc: "Form Cycles, Development War & Points Efficiency", color: "#FACC15" },
  { href: "/drivers-lounge", icon: Swords, name: "Driver's Lounge", desc: "DNA Print, Qualifying Mastery & Team-mate Duels", color: "#22C55E" },
  { href: "/cars-garage", icon: Wrench, name: "Car's Garage", desc: "Aero Lab, Power Gauge & Setup Matrix", color: "#3B82F6" },
  { href: "/season-pulse", icon: Gauge, name: "Season Pulse", desc: "Title Tracker, Momentum Forecast & Points Pyramid", color: "#F97316" },
  { href: "/race-calendar", icon: CalendarDays, name: "Race Calendar", desc: "23 official race results · source-linked", color: "#FFFFFF" },
  { href: "/data-lab", icon: FlaskConical, name: "Data Lab", desc: "Auto-pull live feeds · watch the engine reason", color: "#3B82F6" },
  { href: "/newsroom", icon: Newspaper, name: "Newsroom", desc: "The Briefing, Pitstop Shots & live F1 wire", color: "#22C55E" },
  { href: "/risers-desk/top-20-2026", icon: Crown, name: "Riser's Desk", desc: "Top 20 F1 Drivers of 2026 & editorial rankings", color: "#FACC15" },
];

export default function Home() {
  const { say } = useAssistant();
  const { open } = useSpotlight();
  const donutWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: donutScroll } = useScroll({
    target: donutWrapRef,
    offset: ["start end", "end start"],
  });
  const donutRotateRaw = useTransform(donutScroll, [0, 1], [-150, 210]);
  const donutRotate = useSpring(donutRotateRaw, { stiffness: 120, damping: 24, mass: 0.4 });

  // championship curve data
  const curveData = ["ANT", "VER", "RUS", "NOR"].map(code => {
    const d = DRIVERS.find(x => x.code === code)!;
    return { name: d.code, color: d.color, points: cumulative(driverRoundPoints(code)) };
  });
  const rows = curveData[0].points.map((_, i) => {
    const row: Record<string, number | string> = { x: `R${i + 1}` };
    curveData.forEach(s => (row[s.name] = s.points[i]));
    return row;
  });

  const maxTeam = T[0].points;
  const totalConstructorPts = T.reduce((a, t) => a + t.points, 0);
  const top5ConstructorPts = T.slice(0, 5).reduce((a, t) => a + t.points, 0);
  const restConstructorPts = totalConstructorPts - top5ConstructorPts;
  const donutData = [
    ...T.slice(0, 5).map(t => ({ name: t.name, value: t.points, color: t.color })),
    ...(restConstructorPts > 0 ? [{ name: "Rest of Grid (6)", value: restConstructorPts, color: "#64748B" }] : []),
  ];
  void maxTeam;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* ================= HERO (synced to exact section hero height) ================= */}
      <section className="sr-frame sr-snap relative overflow-hidden rounded-[28px] lg:grid lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px] lg:grid-cols-5"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}>
        <motion.span className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(225,6,0,0.18), transparent 70%)" }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.45, 0.85, 0.45] }} transition={{ duration: 5.5, repeat: Infinity }} />
        <motion.span className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(39,244,210,0.13), transparent 70%)" }}
          animate={{ scale: [1.15, 1, 1.15], opacity: [0.4, 0.75, 0.4] }} transition={{ duration: 6.5, repeat: Infinity }} />

        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-8 lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E10600]/15 border border-[#E10600]/45 px-2.5 py-0.5 font-head text-[12px] font-black uppercase tracking-[0.2em] text-[#FF6B62]">F1 2026</span>
            <span className="rounded-full bg-[#FFD23F]/12 border border-[#FFD23F]/40 px-2.5 py-0.5 font-head text-[12px] font-black uppercase tracking-[0.2em] text-[#FFD23F]">Riser&apos;s Analytics</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6 }}
            className="mt-4 font-display text-[30px] font-black leading-[1.06] tracking-tight text-white sm:text-[38px] xl:text-[42px]">
            The 2026 season,<br /><span className="text-gradient">beautifully decoded.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
            className="mt-3 text-[13.5px] leading-relaxed text-white/80">
            Riser&apos;s Analytics, Riser&apos;s Desk rankings, The Briefing &amp; Pitstop Shots newsroom, and a 23-race archive — all interactive and built for the 2027 grid.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
            className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/race-center" className="sweep group flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-white shadow-[0_8px_28px_rgba(225,6,0,0.4)] transition hover:shadow-[0_10px_38px_rgba(225,6,0,0.6)]">
              Tyre Decoder <ArrowUpRight className="h-4 w-4 transition group-hover:rotate-45" />
            </Link>
            <Link href="/race-calendar" className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-head text-[12.5px] font-bold uppercase tracking-wider text-white transition hover:border-[#27F4D2]/60">
              <CalendarDays className="h-4 w-4 text-[#27F4D2]" /> Calendar
            </Link>
          </motion.div>

          {/* compact champion card */}
          <motion.button initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
            onClick={() => open("ANT")}
            className="glass mt-5 flex w-full items-center gap-3.5 rounded-2xl p-3 text-left transition hover:-translate-y-0.5">
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#27F4D2]/45">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.drivers.ANT} alt="Antonelli" className="h-full w-full object-cover object-top" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-head text-[12px] font-black uppercase tracking-[0.16em] text-[#FFD23F]">
                <Trophy className="h-3 w-3" /> 2026 World Champion
              </span>
              <span className="block truncate font-display text-[14.5px] font-black text-white">Kimi Antonelli <span className="text-[#27F4D2]">· 442 pts</span></span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/75" />
          </motion.button>
        </div>

        <div className="relative min-h-[320px] overflow-hidden lg:col-span-3 lg:h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.heroTall} alt="Formula 1 at speed" className="absolute inset-0 h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105" />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/55 to-transparent" />
          <motion.div initial={{ opacity: 0, scale: 0.8, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.7, type: "spring", stiffness: 120 }}
            className="glass-gold anim-float absolute bottom-5 right-5 rounded-2xl px-4 py-3">
            <p className="font-mono text-[22px] font-bold leading-none text-[#FFD23F]"><Odometer value={442} /></p>
            <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.2em] text-white/60">points of history</p>
          </motion.div>
        </div>
      </section>

      {/* ================= 3D ORBITAL SHOWCASE (Redline Works-Inspired) ================= */}
      <PaddockVortex />

      {/* ================= KPI DASHBOARD ================= */}
      <section id="season-dashboard" className="mt-12 scroll-mt-24">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">Season Dashboard</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="font-head text-[12px] font-bold uppercase tracking-widest text-white/75">official 2026 standings · source-linked below</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              l: "World Champion",
              v: "Kimi Antonelli",
              stat: "442 PTS",
              s: "Mercedes · 20y 68d — youngest champion ever",
              c: "#27F4D2",
              icon: Trophy,
              bar: 100,
            },
            {
              l: "Constructors' Champions",
              v: "Mercedes",
              stat: "736 PTS",
              s: "9th constructors' title · clinched in Brazil",
              c: "#FFD23F",
              icon: Crown,
              bar: 100,
            },
            {
              l: "Official 2026 Season",
              v: "23 Grands Prix",
              stat: "MAR – DEC",
              s: "Final calendar · 24 races lined up for 2027",
              c: "#E10600",
              icon: Flag,
              bar: 96,
            },
            {
              l: "Closest Title Battle",
              v: "Red Bull vs McLaren",
              stat: "485 – 484",
              s: "P3 decided by just one constructors' point",
              c: "#4D9FFF",
              icon: Zap,
              bar: 99,
            },
          ].map((k, i) => (
            <GlowReveal key={k.l} color={k.c} delay={i * 0.08} className="rounded-2xl">
              <div className="lift glass relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15"
                        style={{ background: `${k.c}22`, color: k.c }}
                      >
                        <k.icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: k.c }}>
                        {k.stat}
                      </span>
                    </span>
                    <span className="anim-border-breathe h-2 w-2 rounded-full" style={{ background: k.c, boxShadow: `0 0 10px ${k.c}` }} />
                  </div>
                  <p className="mt-3.5 font-display text-[19px] font-black leading-tight text-white">
                    {k.v}
                  </p>
                  <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.16em] text-white/80">
                    {k.l}
                  </p>
                </div>

                <div className="mt-3.5 space-y-2 border-t border-white/10 pt-3">
                  <p className="text-[12.5px] leading-snug text-white/85">{k.s}</p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${k.bar}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${k.c}88, ${k.c})` }}
                    />
                  </div>
                </div>
              </div>
            </GlowReveal>
          ))}
        </div>

        <div className="mt-4"><DataTrust compact /></div>

        {/* title curve chart — LIVE 10s ANIMATED 3-MODE STAGE (Trace · Pie · Columns) */}
        <TitleRaceLiveStage />

        {/* scroll-linked luxury infographic showcase (Concentric Rings · Polar Rose Fan · Capsules · LED Matrix) */}
        <SeasonInfographicWall />
      </section>

      <div className="mt-8"><Titbits accent="#FFD23F" label="Season notes · official schedule" facts={["Formula 1's final 2026 schedule lists 23 race weekends.", "The Bahrain Grand Prix ran at Sepang, Malaysia, on 2–4 October.", "The schedule includes both Barcelona-Catalunya and Madrid as Spanish rounds."]} /></div>

      {/* ================= STANDINGS (TOP 5 + ENLARGE & CUSTOMIZE) ================= */}
      <section className="sr-snap mt-10 grid gap-4 lg:grid-cols-2">
        {/* drivers — Top 5 */}
        <motion.div {...fadeUp} className="sr-frame flex flex-col justify-between rounded-3xl bg-[#0B1220]/90 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-white/90">Drivers&apos; Championship · top 5</h3>
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-widest text-white/80">tap a driver</span>
            </div>
            <div className="mt-4 space-y-2">
              {DRIVERS.slice(0, 5).map((d, i) => (
                <motion.div key={d.code} onClick={() => open(d.code)}
                  initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="group relative flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/20 hover:bg-white/[0.06]">
                  <span className="absolute inset-y-0 left-0 -z-10 rounded-xl opacity-30 transition-all duration-500 group-hover:opacity-50"
                    style={{ width: `${(d.points / 442) * 100}%`, background: `linear-gradient(90deg, ${d.color}36, transparent)` }} />
                  <span className="w-5 text-center font-mono text-[13px] font-bold text-white/80">{d.pos}</span>
                  <span className="h-2 w-2 rounded-full" style={{ background: d.color, boxShadow: `0 0 10px ${d.color}` }} />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate font-head text-[14.5px] font-bold text-white group-hover:text-white">{d.name}</span>
                    <span className="block truncate text-[12px] text-white/70">{d.team}</span>
                  </div>
                  <DriverChip code={d.code} size="sm" />
                  <span className="w-12 text-right font-num text-[14px] font-bold" style={{ color: d.color }}>{d.points}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
            <p className="text-[12px] text-white/75">
              Showing Top 5 of <span className="font-bold text-white">25 classified drivers</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/chart-studio?template=drivers-top"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD23F]/45 bg-[#FFD23F]/10 px-3 py-1.5 font-head text-[12px] font-bold text-[#FFD23F] transition hover:bg-[#FFD23F]/20"
              >
                <Sparkles className="h-3.5 w-3.5" /> Customize · $4
              </Link>
              <Link
                href="/standings?tab=drivers"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 font-head text-[12px] font-bold text-[#070C18] transition hover:brightness-95"
              >
                Enlarge All 25 <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* constructors — Top 5 Interactive Animated Donut / Pie Chart */}
        <motion.div {...fadeUp} className="sr-frame flex flex-col justify-between rounded-3xl bg-[#101014]/95 p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-[20px] font-bold text-[#22C55E]">Constructors&apos; Share · Top 5</h3>
                <p className="text-[12px] text-white/75">Top 5 hold {Math.round((top5ConstructorPts / totalConstructorPts) * 100)}% · scroll to spin ring</p>
              </div>
              <span className="rounded-full border border-[#FACC15]/50 bg-[#FACC15]/10 px-2.5 py-0.5 font-mono text-[12px] font-bold text-[#FACC15]">
                {totalConstructorPts.toLocaleString()} PTS
              </span>
            </div>

            <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
              <div ref={donutWrapRef} className="relative h-[230px]">
                <motion.div style={{ rotate: donutRotate }} className="absolute inset-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="58%"
                        outerRadius="86%"
                        paddingAngle={3}
                        stroke="rgba(10,10,12,0.8)"
                        strokeWidth={2}
                        animationDuration={1200}
                        animationBegin={120}
                      >
                        {donutData.map(entry => (
                          <Cell key={entry.name} fill={entry.color} style={{ filter: `drop-shadow(0 0 8px ${entry.color}55)` }} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "rgba(10,10,14,0.96)",
                          border: "1px solid rgba(59,130,246,0.5)",
                          borderRadius: 12,
                          fontSize: 12.5,
                          color: "#FFFFFF",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </motion.div>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-num text-[24px] font-bold leading-none text-white">736</span>
                  <span className="mt-1 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[#22C55E]">MER P1</span>
                </div>
              </div>

              <div className="space-y-2">
                {donutData.map(item => {
                  const pct = Math.round((item.value / totalConstructorPts) * 100);
                  return (
                    <div key={item.name} className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-[12.5px] transition hover:border-white/25 hover:bg-white/[0.06]">
                      <span className="flex min-w-0 items-center gap-2 font-head font-bold text-white">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 font-num font-bold text-white/90">
                        {item.value} <span className="text-[12px] text-white/70">({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
            <p className="text-[12px] text-white/80">
              P3 gap: <span className="font-bold text-[#4D9FFF]">Red Bull 485</span> vs <span className="font-bold text-[#FF8A3B]">McLaren 484</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/chart-studio?template=constructors-share"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD23F]/45 bg-[#FFD23F]/10 px-3 py-1.5 font-head text-[12px] font-bold text-[#FFD23F] transition hover:bg-[#FFD23F]/20"
              >
                <Sparkles className="h-3.5 w-3.5" /> Customize · $4
              </Link>
              <Link
                href="/standings?tab=constructors"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 font-head text-[12px] font-bold text-[#070C18] transition hover:brightness-95"
              >
                Enlarge All 11 <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================= SECTION TILES ================= */}
      <section className="sr-snap mt-12">
        <div className="flex items-center gap-3">
          <SectionDial color="#FACC15" pct={0.86} />
          <h2 className="font-display text-[22px] font-bold tracking-tight text-[#FACC15]">Explore the Platform</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <Link href="/premium" className="flex items-center gap-1 font-head text-[12px] font-bold uppercase tracking-widest text-[#FFD23F] transition hover:text-[#FFE58A]">
            <Crown className="h-3.5 w-3.5" /> Go Premium <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PAGES.map((p, i) => (
            <motion.div key={p.href} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.07 }}>
              <Link href={p.href} className="lift group relative block overflow-hidden rounded-3xl border border-white/10 bg-[#0B1220]/85 p-5">
                <motion.span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl"
                  style={{ background: `radial-gradient(circle, ${p.color}26, transparent 70%)` }}
                  animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 4 + i, repeat: Infinity }} />
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10"
                    style={{ background: `${p.color}18`, boxShadow: `inset 0 0 18px ${p.color}22` }}>
                    <p.icon className="h-5 w-5" style={{ color: p.color }} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-black tracking-tight" style={{ color: p.color }}>{p.name}</p>
                    <p className="text-[12px] text-white/80">{p.desc}</p>
                  </div>
                  <ChevronRight className="ml-auto h-4 w-4 transition group-hover:translate-x-1" style={{ color: p.color }} />
                </div>
                <span className="mt-4 flex gap-1.5">
                  {[0, 1, 2].map(k => (
                    <span key={k} className="h-1 flex-1 rounded-full" style={{ background: p.color, opacity: 0.35 + k * 0.3 }} />
                  ))}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= NEWSROOM ================= */}
      <section id="newsroom" className="sr-snap mt-14 scroll-mt-24">
        <div className="flex items-center gap-3">
          <SectionDial color="#FF3B30" pct={0.74} />
          <h2 className="font-display text-[22px] font-bold tracking-tight text-[#FF3B30]">Season Archive</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="font-head text-[12px] font-bold uppercase tracking-widest text-white/75">official results · source-linked</span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {/* featured — 60/40 SPEEDRISER Standard */}
          <motion.article {...fadeUp} className="sr-frame group overflow-hidden rounded-3xl border border-white/10 bg-[#0B1220]/90 lg:col-span-2 lg:grid lg:min-h-[420px] lg:grid-cols-5">
            <div className="relative min-h-[240px] overflow-hidden lg:col-span-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.battle} alt="F1 title decider" className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 group-hover:scale-105" />
              <span className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0B1220] to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-[#E10600] px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-lg">{NEWS[0].tag}</span>
            </div>
            <div className="flex flex-col justify-center p-6 lg:col-span-2">
              <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-[#27F4D2]">{NEWS[0].source} · {NEWS[0].date}</p>
              <h3 className="mt-2 font-display text-[20px] font-black leading-snug text-white transition group-hover:text-[#27F4D2] sm:text-[22px]">{NEWS[0].title}</h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/65">{NEWS[0].dek}</p>
              <Link href="/newsroom" className="sweep mt-5 inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF] px-4 py-2 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110">
                Open Live Newsroom <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.article>

          {/* side stack */}
          <div className="grid gap-4">
            {[NEWS[1], NEWS[2], NEWS[3]].map((n, i) => (
              <motion.article key={n.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 + i * 0.08 }}
                className="lift group flex gap-3 rounded-3xl border border-white/10 bg-[#0B1220]/85 p-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10"
                  style={{ background: `${i === 0 ? "#FFD23F14" : i === 1 ? "#27F4D214" : "#4D9FFF14"}` }}>
                  {i === 0 ? <Trophy className="h-5 w-5 text-[#FFD23F]" /> : i === 1 ? <Swords className="h-5 w-5 text-[#27F4D2]" /> : <Wrench className="h-5 w-5 text-[#4D9FFF]" />}
                </span>
                <div className="min-w-0">
                  <span className="font-head text-[12px] font-black uppercase tracking-[0.18em] text-white/80">{n.tag} · {n.date}</span>
                  <h4 className="mt-1 font-head text-[14.5px] font-bold leading-snug text-white transition group-hover:text-[#27F4D2]">{n.title}</h4>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-white/85">{n.dek}</p>
                  <a href={n.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[12px] uppercase tracking-wider text-[#27F4D2]/70 hover:text-[#27F4D2]">Open F1 source <ArrowUpRight className="h-3 w-3" /></a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NEWS.slice(4).map((n, i) => (
            <motion.article key={n.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.07 }}
              className="lift group rounded-3xl border border-white/10 bg-[#0B1220]/85 p-4">
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-head text-[12px] font-black uppercase tracking-[0.18em] text-white/80">{n.tag}</span>
              <h4 className="mt-2.5 font-head text-[14px] font-bold leading-snug text-white transition group-hover:text-[#FF8A3B]">{n.title}</h4>
              <p className="mt-1.5 line-clamp-3 text-[12px] leading-relaxed text-white/85">{n.dek}</p>
              <p className="mt-3 font-mono text-[12px] uppercase tracking-widest text-white/75">{n.source}</p>
              <a href={n.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[12px] uppercase tracking-wider text-[#27F4D2]/70 hover:text-[#27F4D2]">Open source <ArrowUpRight className="h-3 w-3" /></a>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ================= YOUNGEST CHAMPS (60/40 ZERO-WASTE SHOWCASE) ================= */}
      <motion.section {...fadeUp} className="sr-frame sr-snap mt-12 overflow-hidden rounded-3xl bg-[#0B1220]/90 lg:grid lg:grid-cols-5">
        {/* 60% Thick Scroll-Reactive Pill Bars (exact top-right reference style) */}
        <div className="border-b border-white/10 p-6 sm:p-8 lg:col-span-3 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <SectionDial color="#F97316" pct={0.95} />
              <h3 className="font-display text-[22px] font-bold tracking-tight text-[#F97316]">
                The Youngest Champions — Record Rewritten
              </h3>
            </div>
            <a href={DATA_SOURCES.championRecord.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-head text-[12px] font-bold uppercase tracking-widest text-[#FACC15] transition hover:text-white">
              Formula 1 · source <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-1.5 text-[13px] text-white/75">
            Longer pill = younger coronation. Kimi Antonelli shattered Vettel&apos;s 16-year benchmark by over three full years.
          </p>

          <PillProgressBars
            items={YOUNGEST_CHAMPS.map((c, i) => ({
              rank: i + 1,
              label: c.name,
              meta: `${c.year} · ${c.team}`,
              valueText: c.age,
              badgeText: ["NEW RECORD", "+3y 65d older", "+3y 232d older", "+3y 354d older", "+4y 5d older"][i] ?? "",
              pct: [100, 74, 70, 62, 60][i] ?? 55,
              color: ["#22C55E", "#3B82F6", "#FF3B30", "#FACC15", "#F97316"][i] ?? "#FFFFFF",
            }))}
          />
        </div>

        {/* 40% Bright Visual Spotlight Panel */}
        <div className="relative flex min-h-[280px] flex-col justify-end overflow-hidden lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/drivers-grid-podium.jpg"
            alt="Formula 1 World Champion podium celebration"
            className="absolute inset-0 h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16] via-[#060B16]/55 to-transparent" />
          <div className="relative z-10 p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD23F]/50 bg-[#FFD23F]/20 px-3 py-1 font-mono text-[12px] font-bold text-[#FFD23F] backdrop-blur">
              <Trophy className="h-3.5 w-3.5" /> −3y 65d vs Vettel
            </span>
            <p className="mt-3 font-display text-[22px] font-black leading-tight text-white">
              History crowned at 20.
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
              See how Antonelli and every 2026 driver ranked on our car-adjusted Riser&apos;s Desk Index.
            </p>
            <Link
              href="/risers-desk/top-20-2026"
              className="sweep mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
            >
              Open Top 20 Ranking <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* ================= MEET THE DRIVERS ================= */}
      <section className="sr-snap mt-14">
        <div className="flex items-center gap-3">
          <SectionDial color="#22C55E" pct={0.92} />
          <h2 className="font-display text-[22px] font-bold tracking-tight text-[#22C55E]">Meet the Drivers</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="text-[12px] uppercase tracking-[0.2em] text-white/75">click a portrait · glassy dossier opens</span>
        </div>
        <div className="nice-scroll -mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {DRIVERS.slice(0, 10).map((d, i) => {
            const photo = IMG.drivers[d.code];
            return (
              <motion.button key={d.code} onClick={() => open(d.code)}
                initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
                className="lift group relative aspect-[3/4] w-[62vw] max-w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 text-left sm:w-auto sm:max-w-none sm:shrink"
                style={{ background: photo ? undefined : `linear-gradient(165deg, ${d.color}33, #0A1120 78%)`, boxShadow: `0 12px 34px rgba(3,8,18,0.55)` }}>
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={d.name}
                    className="absolute inset-0 h-full w-full object-cover object-top brightness-105 contrast-105 saturate-110 transition duration-500 group-hover:scale-[1.06]" />
                )}
                <span className={`absolute inset-0 transition ${photo ? "bg-gradient-to-t from-[#060B16]/95 via-[#060B16]/15 to-transparent" : ""}`} />
                <span className="absolute right-2.5 top-2.5 rounded-lg px-1.5 py-0.5 font-mono text-[12px] font-bold text-black" style={{ background: d.color }}>
                  {d.num ?? "--"}
                </span>
                <span className="absolute bottom-0 left-0 right-0 p-3">
                  <span className="block font-head text-[13.5px] font-bold leading-tight text-white">
                    {d.name.split(" ").slice(-1)[0]}
                  </span>
                  <span className="mt-0.5 block text-[12px] uppercase tracking-[0.14em] text-white/85">
                    P{d.pos} · {d.teamCode} · {d.points} pts
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 text-[12px] font-bold uppercase tracking-[0.2em] opacity-0 transition group-hover:opacity-100" style={{ color: d.color }}>
                    open dossier <ChevronRight className="h-2.5 w-2.5" />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ================= PADDOCK PULSE · SOCIAL ================= */}
      <PaddockPulseHome />

      {/* ================= CTA ================= */}
      <motion.section {...fadeUp} className="sr-frame relative mt-12 overflow-hidden rounded-[28px]"
        style={{ background: "linear-gradient(100deg, rgba(255,210,63,0.12), rgba(225,6,0,0.10) 60%, rgba(39,244,210,0.08))" }}>
        <div className="flex flex-wrap items-center justify-between gap-5 px-6 py-8 sm:px-10">
          <div>
            <p className="flex items-center gap-2 font-display text-[12px] font-black uppercase tracking-[0.26em] text-[#FFD23F]">
              <Sparkles className="h-3.5 w-3.5" /> Your paddock pass awaits
            </p>
            <h3 className="mt-2 font-display text-[24px] font-black leading-tight text-white sm:text-[30px]">
              Riser&apos;s Analytics. One beautiful grid.
            </h3>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/85">
              Every product runs 6 animated steps to a verdict you can export as a premium PDF.
              $4 unlocks one forever — $18/month unlocks everything, including 2027 the moment it exists.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/premium" className="sweep flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-7 py-4 font-head text-[14px] font-black uppercase tracking-wider text-black shadow-[0_12px_36px_rgba(255,180,60,0.35)] transition hover:shadow-[0_12px_46px_rgba(255,180,60,0.55)]">
              <Crown className="h-4 w-4" /> Go Premium
            </Link>
            <button onClick={() => say("Premium unlocks everything for $18/month, or grab a single product for $4 forever. The Premium page has the full comparison chart — and I'll meet you there!", "pink")}
              className="rounded-2xl border border-white/15 bg-white/5 px-7 py-3 font-head text-[12.5px] font-bold uppercase tracking-wider text-white/80 transition hover:text-white">
              Ask Mr. Prix what fits you
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
