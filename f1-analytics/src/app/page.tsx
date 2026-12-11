"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Trophy, Flag, Newspaper, ChevronRight, Sparkles, Activity, Swords, Wrench, Gauge, CalendarDays, Crown, ArrowUpRight, Zap, Users, FlaskConical,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { DRIVERS, TEAMS, NEWS, CHAMPION, YOUNGEST_CHAMPS, driverRoundPoints, cumulative, TEAMS as T, getTeam } from "@/lib/f1data";
import { IMG } from "@/lib/images";
import { Titbits } from "@/components/ui/Tidbit";
import { DriverChip, useSpotlight } from "@/components/ui/DriverSpotlight";
import { useAssistant } from "@/components/ui/Assistant";

const fadeUp = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.6, ease: "easeOut" as const } };

const PAGES = [
  { href: "/race-center", icon: Flag, name: "Race Center", desc: "Tyre Decoder, Race Pace Lab & Overtake Radar", color: "#E10600" },
  { href: "/paddock-corner", icon: Activity, name: "Paddock Corner", desc: "Form Cycles, Development War & Points Efficiency", color: "#FFD23F" },
  { href: "/drivers-lounge", icon: Swords, name: "Driver's Lounge", desc: "DNA Print, Qualifying Mastery & Team-mate Duels", color: "#27F4D2" },
  { href: "/cars-garage", icon: Wrench, name: "Car's Garage", desc: "Aero Lab, Power Gauge & Setup Matrix", color: "#4D9FFF" },
  { href: "/season-pulse", icon: Gauge, name: "Season Pulse", desc: "Title Tracker, Momentum Forecast & Points Pyramid", color: "#FF8A3B" },
  { href: "/race-calendar", icon: CalendarDays, name: "Race Calendar", desc: "All 23 rounds reviewed · 2027 wired & ready", color: "#FF7AC8" },
  { href: "/data-lab", icon: FlaskConical, name: "Data Lab", desc: "Feed raw race data · watch the engine reason", color: "#B29BFF" },
];

const TICKER = [
  "🏆 ANTONELLI — YOUNGEST WORLD CHAMPION EVER AT 20Y 68D", "🥇 10 WINS · 18 PODIUMS · 7 POLES",
  "🏎 MERCEDES — 9TH CONSTRUCTORS' TITLE, 736 PTS", "🔥 VERSTAPPEN RUNNER-UP WITH 5 WINS",
  "🇮🇹 FIRST ITALIAN CHAMPION SINCE ASCARI 1953", "🇲🇽 CROWN SEALED IN MEXICO CITY, 4 ROUNDS EARLY",
  "⏱ 485–484: RED BULL EDGES MCLAREN BY ONE POINT", "🌟 HADJAR TOPS POST-SEASON TEST",
];

export default function Home() {
  const { say } = useAssistant();
  const { open } = useSpotlight();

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

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      {/* ================= TICKER ================= */}
      <div className="relative -mx-4 overflow-hidden border-y border-white/8 bg-[#0A1120]/70 py-2.5 sm:-mx-6">
        <div className="anim-ticker flex w-max gap-10 whitespace-nowrap">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="font-head text-[12px] font-bold tracking-[0.14em] text-white/55">{t}</span>
          ))}
        </div>
        <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#070C18] to-transparent" />
        <span className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#070C18] to-transparent" />
      </div>

      {/* ================= HERO ================= */}
      <section className="relative mt-8 overflow-hidden rounded-[28px] border border-white/10 lg:grid lg:grid-cols-5"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}>
        <motion.span className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(225,6,0,0.18), transparent 70%)" }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.45, 0.85, 0.45] }} transition={{ duration: 5.5, repeat: Infinity }} />
        <motion.span className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(39,244,210,0.13), transparent 70%)" }}
          animate={{ scale: [1.15, 1, 1.15], opacity: [0.4, 0.75, 0.4] }} transition={{ duration: 6.5, repeat: Infinity }} />

        <div className="relative p-6 sm:p-10 lg:col-span-3">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E10600]/15 border border-[#E10600]/40 px-3 py-1 font-head text-[10px] font-black uppercase tracking-[0.24em] text-[#FF6B62]">F1 2026 decoded</span>
            <span className="rounded-full bg-[#FFD23F]/12 border border-[#FFD23F]/35 px-3 py-1 font-head text-[10px] font-black uppercase tracking-[0.24em] text-[#FFD23F]">15 analytics products</span>
            <span className="rounded-full bg-[#27F4D2]/12 border border-[#27F4D2]/35 px-3 py-1 font-head text-[10px] font-black uppercase tracking-[0.24em] text-[#27F4D2]">AI companion VELO</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }}
            className="mt-5 font-display text-[36px] font-black leading-[1.02] tracking-tight text-white sm:text-[58px]">
            The 2026 season,<br /><span className="text-gradient">beautifully decoded.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/60">
            SPEEDRISE turns Formula 1 into living analytics: five deep-dive pages, fifteen animated products,
            a 23-race story calendar and a newsroom — all interactive, all gorgeous, all about the season that
            crowned the youngest champion in history.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
            className="mt-7 flex flex-wrap gap-3">
            <Link href="/race-center" className="sweep group flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-6 py-3.5 font-head text-[14px] font-black uppercase tracking-wider text-white shadow-[0_10px_34px_rgba(225,6,0,0.4)] transition hover:shadow-[0_10px_44px_rgba(225,6,0,0.6)]">
              Start with Tyre Decoder <ArrowUpRight className="h-4 w-4 transition group-hover:rotate-45" />
            </Link>
            <Link href="/race-calendar" className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 font-head text-[14px] font-bold uppercase tracking-wider text-white/85 transition hover:border-[#27F4D2]/50 hover:text-white">
              <CalendarDays className="h-4 w-4 text-[#27F4D2]" /> 23-race calendar
            </Link>
          </motion.div>

          {/* champion card */}
          <motion.button initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            onClick={() => open("ANT")}
            className="glass mt-8 flex w-full max-w-lg items-center gap-4 rounded-3xl p-4 text-left transition hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(39,244,210,0.15)]">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#27F4D2]/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.drivers.ANT} alt="Antonelli" className="h-full w-full object-cover object-top" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-head text-[10px] font-black uppercase tracking-[0.22em] text-[#FFD23F]">
                <Trophy className="h-3 w-3" /> 2026 World Champion
              </span>
              <span className="mt-0.5 block font-display text-[17px] font-black text-white">Kimi Antonelli <span className="text-[#27F4D2]">· 427 pts</span></span>
              <span className="mt-0.5 block text-[11px] text-white/45">Youngest ever at 20y 68d · first Italian since 1953 · tap to meet him</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/30" />
          </motion.button>
        </div>

        <div className="relative min-h-[300px] lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.heroTall} alt="Formula 1 at speed" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-r from-[#070C18] via-transparent to-transparent opacity-90" />
          <motion.div initial={{ opacity: 0, scale: 0.8, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.7, type: "spring", stiffness: 120 }}
            className="glass-gold absolute bottom-5 right-5 rounded-2xl px-4 py-3">
            <p className="font-mono text-[22px] font-bold leading-none text-[#FFD23F]">427</p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">points of history</p>
          </motion.div>
        </div>
      </section>

      {/* ================= KPI DASHBOARD ================= */}
      <section className="mt-12">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">Season Dashboard</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="font-head text-[11px] font-bold uppercase tracking-widest text-white/35">official 2026 figures</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "World Champion", v: "ANT", s: "20y 68d — youngest ever", c: "#27F4D2", icon: Trophy },
            { l: "Constructors'", v: "MER 736", s: "9th title · sealed in Brazil", c: "#FFD23F", icon: Crown },
            { l: "Races", v: "23", s: "of 24 — Saudi cancelled", c: "#E10600", icon: Flag },
            { l: "Closest fight", v: "485–484", s: "Red Bull vs McLaren, P3", c: "#4D9FFF", icon: Zap },
          ].map((k, i) => (
            <motion.div key={k.l} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              className="lift glass relative overflow-hidden rounded-2xl p-4">
              <span className="absolute right-3 top-3 h-2 w-2 rounded-full" style={{ background: k.c, boxShadow: `0 0 10px ${k.c}` }} />
              <k.icon className="h-4 w-4" style={{ color: k.c }} />
              <p className="mt-2.5 font-mono text-[19px] font-bold leading-none text-white">{k.v}</p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">{k.l}</p>
              <p className="mt-0.5 text-[10.5px] text-white/45">{k.s}</p>
            </motion.div>
          ))}
        </div>

        {/* title curve chart */}
        <motion.div {...fadeUp} className="mt-4 rounded-3xl border border-white/10 bg-[#0B1220]/85 p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-white/90">The title race, round by round</h3>
            <p className="text-[10.5px] text-white/35">modelled from official totals</p>
          </div>
          <div className="mt-3 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  {curveData.map((s, i) => (
                    <linearGradient key={s.name} id={`hg${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={s.color} stopOpacity={0.42} />
                      <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="rgba(120,133,150,0.14)" vertical={false} />
                <XAxis dataKey="x" stroke="#5B6673" fontSize={10} tickLine={false} axisLine={false} interval={4} />
                <YAxis stroke="#5B6673" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "rgba(10,14,20,0.94)", border: "1px solid rgba(120,133,150,0.35)", borderRadius: 10, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11.5 }} iconType="plainline" />
                {curveData.map((s, i) => (
                  <Area key={s.name} type="monotone" dataKey={s.name} stroke={s.color} strokeWidth={2.4} fill={`url(#hg${i})`} animationDuration={1600} dot={false} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </section>

      <div className="mt-8"><Titbits accent="#FFD23F" label="Season Titbits" facts={["The 2026 season was planned for 24 rounds — the Saudi Arabian GP was cancelled, leaving 23 chapters of history.", "Bahrain's Grand Prix found a new home at Sepang, Malaysia — giving the circuit its first F1 race since 2017.", "Madrid replaced Barcelona as Spain's host city in 2026, on a brand-new street circuit."]} /></div>

      {/* ================= STANDINGS ================= */}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        {/* drivers */}
        <motion.div {...fadeUp} className="rounded-3xl border border-white/10 bg-[#0B1220]/85 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-white/90">Drivers&apos; Championship · top 10</h3>
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-widest text-white/40">tap a driver</span>
          </div>
          <div className="mt-4 space-y-1.5">
            {DRIVERS.slice(0, 10).map((d, i) => (
              <motion.div key={d.code} onClick={() => open(d.code)}
                initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group relative flex w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.05]">
                <span className="absolute inset-y-0 left-0 -z-10 rounded-xl opacity-25 transition-all duration-500 group-hover:opacity-40"
                  style={{ width: `${(d.points / 427) * 100}%`, background: `linear-gradient(90deg, ${d.color}30, transparent)` }} />
                <span className="w-5 text-center font-mono text-[11px] font-bold text-white/35">{d.pos}</span>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: d.color, boxShadow: `0 0 8px ${d.color}` }} />
                <span className="min-w-0 flex-1 truncate font-head text-[13.5px] font-bold text-white/85 group-hover:text-white">{d.name}</span>
                <DriverChip code={d.code} size="sm" />
                <span className="w-11 text-right font-mono text-[12.5px] font-bold" style={{ color: d.color }}>{d.points}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* constructors */}
        <motion.div {...fadeUp} className="rounded-3xl border border-white/10 bg-[#0B1220]/85 p-5 sm:p-6">
          <h3 className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-white/90">Constructors&apos; Championship</h3>
          <div className="mt-4 space-y-2">
            {T.map((t, i) => (
              <motion.div key={t.code} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="group">
                <div className="mb-1 flex items-baseline justify-between text-[12px]">
                  <span className="font-head font-bold text-white/80">
                    <span className="mr-1.5 font-mono text-[10px] text-white/30">{t.pos}</span>{t.name}
                  </span>
                  <span className="font-mono font-bold" style={{ color: t.color }}>{t.points}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/6">
                  <motion.div initial={{ width: 0 }} whileInView={{ width: `${(t.points / maxTeam) * 100}%` }} viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.15 + i * 0.06, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${t.color}66, ${t.color})`, boxShadow: `0 0 10px ${t.color}44` }} />
                </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-[10.5px] leading-relaxed text-white/30">
            P3 decided by a single point: Red Bull 485, McLaren 484. Cadillac completed its debut season; Audi banked 29 in year one.
          </p>
        </motion.div>
      </section>

      {/* ================= SECTION TILES ================= */}
      <section className="mt-12">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">Explore the platform</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <Link href="/premium" className="flex items-center gap-1 font-head text-[11px] font-bold uppercase tracking-widest text-[#FFD23F] transition hover:text-[#FFE58A]">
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
                    <p className="font-display text-[15px] font-black text-white">{p.name}</p>
                    <p className="text-[11px] text-white/45">{p.desc}</p>
                  </div>
                  <ChevronRight className="ml-auto h-4 w-4 text-white/25 transition group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <span className="mt-4 flex gap-1.5">
                  {[0, 1, 2].map(k => (
                    <span key={k} className="h-1 flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${p.color}, transparent)`, opacity: 0.35 + k * 0.2 }} />
                  ))}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================= NEWSROOM ================= */}
      <section className="mt-14">
        <div className="flex items-center gap-3">
          <Newspaper className="h-5 w-5 text-[#E10600]" />
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">The Newsroom</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="font-head text-[11px] font-bold uppercase tracking-widest text-white/35">latest from the paddock</span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {/* featured */}
          <motion.article {...fadeUp} className="group relative overflow-hidden rounded-3xl border border-white/10 lg:col-span-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.battle} alt="F1 title decider" className="h-72 w-full object-cover transition duration-700 group-hover:scale-105 sm:h-80" />
            <span className="absolute inset-0 bg-gradient-to-t from-[#05080F] via-[#05080F]/30 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <span className="rounded-full bg-[#E10600] px-2.5 py-1 font-head text-[9.5px] font-black uppercase tracking-[0.2em] text-white">{NEWS[0].tag}</span>
              <h3 className="mt-3 max-w-xl font-display text-[22px] font-black leading-tight text-white sm:text-[26px]">{NEWS[0].title}</h3>
              <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-white/65">{NEWS[0].dek}</p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-white/40">{NEWS[0].source} · {NEWS[0].date}</p>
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
                  <span className="font-head text-[9.5px] font-black uppercase tracking-[0.18em] text-white/40">{n.tag} · {n.date}</span>
                  <h4 className="mt-1 font-head text-[14.5px] font-bold leading-snug text-white transition group-hover:text-[#27F4D2]">{n.title}</h4>
                  <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-white/50">{n.dek}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NEWS.slice(4).map((n, i) => (
            <motion.article key={n.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.07 }}
              className="lift group rounded-3xl border border-white/10 bg-[#0B1220]/85 p-4">
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-head text-[9px] font-black uppercase tracking-[0.18em] text-white/45">{n.tag}</span>
              <h4 className="mt-2.5 font-head text-[14px] font-bold leading-snug text-white transition group-hover:text-[#FF8A3B]">{n.title}</h4>
              <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-white/50">{n.dek}</p>
              <p className="mt-3 font-mono text-[9.5px] uppercase tracking-widest text-white/30">{n.source}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ================= YOUNGEST CHAMPS ================= */}
      <motion.section {...fadeUp} className="mt-12 rounded-3xl border border-white/10 bg-[#0B1220]/85 p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-[14px] font-bold uppercase tracking-[0.2em] text-white/90">The youngest champions — a record rewritten</h3>
          <span className="font-head text-[10.5px] font-bold uppercase tracking-widest text-[#FFD23F]">Antonelli tops the list</span>
        </div>
        <div className="mt-5 space-y-3">
          {YOUNGEST_CHAMPS.map((c, i) => (
            <div key={c.name} className="flex items-center gap-3">
              <span className={`w-6 text-center font-display text-[13px] font-black ${i === 0 ? "text-[#FFD23F]" : "text-white/30"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate font-head text-[14px] font-bold text-white/85">
                {c.name} <span className="text-white/35">· {c.year} · {c.team}</span>
              </span>
              <div className="h-2.5 w-32 overflow-hidden rounded-full bg-white/6 sm:w-48">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(24.5 / parseFloat(c.age)) * 100}%` }} viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: i === 0 ? "linear-gradient(90deg,#FFD23F,#FF8A3B)" : "linear-gradient(90deg,#4D9FFF,#27F4D2)", opacity: i === 0 ? 1 : 0.4, boxShadow: i === 0 ? "0 0 16px rgba(255,210,63,0.4)" : undefined }} />
              </div>
              <span className="w-16 text-right font-mono text-[11.5px] font-bold text-white/70">{c.age}</span>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ================= MEET THE DRIVERS ================= */}
      <section className="mt-14">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-[#27F4D2]" />
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">Meet the drivers</h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="text-[10.5px] uppercase tracking-[0.2em] text-white/35">click a portrait · glassy dossier opens</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {DRIVERS.slice(0, 10).map((d, i) => {
            const photo = IMG.drivers[d.code];
            return (
              <motion.button key={d.code} onClick={() => open(d.code)}
                initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.25 }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
                className="lift group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 text-left"
                style={{ background: photo ? undefined : `linear-gradient(165deg, ${d.color}33, #0A1120 78%)`, boxShadow: `0 12px 34px rgba(3,8,18,0.55)` }}>
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={d.name} loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.06]" />
                )}
                <span className={`absolute inset-0 transition ${photo ? "bg-gradient-to-t from-[#060B16] via-[#060B16]/25 to-transparent" : ""}`} />
                <span className="absolute right-2.5 top-2.5 rounded-lg px-1.5 py-0.5 font-mono text-[10px] font-bold text-black" style={{ background: d.color }}>
                  {d.num ?? "--"}
                </span>
                <span className="absolute bottom-0 left-0 right-0 p-3">
                  <span className="block font-head text-[13.5px] font-bold leading-tight text-white">
                    {d.name.split(" ").slice(-1)[0]}
                  </span>
                  <span className="mt-0.5 block text-[9.5px] uppercase tracking-[0.14em] text-white/50">
                    P{d.pos} · {d.teamCode} · {d.points} pts
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.2em] opacity-0 transition group-hover:opacity-100" style={{ color: d.color }}>
                    open dossier <ChevronRight className="h-2.5 w-2.5" />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <motion.section {...fadeUp} className="relative mt-12 overflow-hidden rounded-[28px] border border-[#FFD23F]/25"
        style={{ background: "linear-gradient(100deg, rgba(255,210,63,0.12), rgba(225,6,0,0.10) 60%, rgba(39,244,210,0.08))" }}>
        <div className="flex flex-wrap items-center justify-between gap-5 px-6 py-8 sm:px-10">
          <div>
            <p className="flex items-center gap-2 font-display text-[11px] font-black uppercase tracking-[0.26em] text-[#FFD23F]">
              <Sparkles className="h-3.5 w-3.5" /> Your paddock pass awaits
            </p>
            <h3 className="mt-2 font-display text-[24px] font-black leading-tight text-white sm:text-[30px]">
              15 analytics products. One beautiful grid.
            </h3>
            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/55">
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
              Ask VELO what fits you
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
