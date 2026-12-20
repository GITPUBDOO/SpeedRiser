"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useInView, useScroll, useTransform, useSpring } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import {
  Sparkles,
  ArrowUpRight,
  Play,
  Pause,
  RotateCcw,
  Activity,
  PieChart as PieIcon,
  BarChart3,
} from "lucide-react";
import { DRIVERS, driverRoundPoints, cumulative } from "@/lib/f1data";

type ChartMode = "race" | "pie" | "bars";

// Strict 6-color palette ONLY: Green, Blue, White, Orange, Yellow, Red
const CONTENDERS = [
  { code: "ANT", color: "#22C55E", note: "Clinched the title in Mexico City with 4 rounds left." },
  { code: "VER", color: "#3B82F6", note: "Verstappen's late surge locked down runner-up honors." },
  { code: "RUS", color: "#FFFFFF", note: "Consistent podiums kept Mercedes untouchable in WCC." },
  { code: "NOR", color: "#F97316", note: "Just 10 points shy of P3 in a razor-close chase pack." },
];

const TOTAL_ROUNDS = 23;
const TICK_INTERVAL_MS = 435; // ~10.0 seconds across all 23 rounds (23 × 435ms ≈ 10s)

export function TitleRaceLiveStage() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const pieWrapRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 });

  const [mode, setMode] = useState<ChartMode>("race");
  const [roundIdx, setRoundIdx] = useState(1); // 1..23
  const [playing, setPlaying] = useState(true);

  // Scroll-linked spinning pie chart
  const { scrollYProgress } = useScroll({
    target: pieWrapRef,
    offset: ["start end", "end start"],
  });
  const pieRotateRaw = useTransform(scrollYProgress, [0, 1], [-140, 200]);
  const pieRotate = useSpring(pieRotateRaw, { stiffness: 120, damping: 24, mass: 0.4 });

  // Prepare full 23-round dataset
  const series = useMemo(
    () =>
      CONTENDERS.map(c => {
        const d = DRIVERS.find(x => x.code === c.code)!;
        return { ...c, name: d.name, finalPts: d.points, points: cumulative(driverRoundPoints(c.code)) };
      }),
    [],
  );

  const allRows = useMemo(
    () =>
      Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
        const row: Record<string, number | string> = { x: `R${i + 1}` };
        series.forEach(s => {
          row[s.code] = s.points[i] ?? 0;
        });
        return row;
      }),
    [series],
  );

  // 10-second live ticking animation from R1 → R23 once visible
  useEffect(() => {
    if (!isInView || !playing) return;
    if (roundIdx >= TOTAL_ROUNDS) return;
    const id = setTimeout(() => setRoundIdx(r => Math.min(TOTAL_ROUNDS, r + 1)), TICK_INTERVAL_MS);
    return () => clearTimeout(id);
  }, [isInView, playing, roundIdx]);

  const replay = () => {
    setRoundIdx(1);
    setPlaying(true);
  };

  const visibleRows = allRows.slice(0, roundIdx);
  const currentPts = (code: string) => {
    const s = series.find(x => x.code === code)!;
    return s.points[Math.max(0, roundIdx - 1)] ?? 0;
  };
  const liveAntPts = currentPts("ANT");
  const liveVerPts = currentPts("VER");
  const liveGap = liveAntPts - liveVerPts;

  const pieData = series.map(s => ({
    name: s.name,
    code: s.code,
    value: currentPts(s.code) || 1,
    color: s.color,
  }));

  const barData = series.map(s => ({
    code: s.code,
    name: s.name,
    value: currentPts(s.code),
    color: s.color,
  }));

  return (
    <motion.div
      ref={sectionRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="sr-frame sr-snap mt-8 overflow-hidden rounded-3xl bg-[#0B1220]/95 lg:grid lg:min-h-[560px] lg:grid-cols-5"
    >
      {/* 60% LIVE ANIMATED MULTI-MODE CHART STAGE */}
      <div className="flex flex-col justify-between border-b border-white/10 p-5 sm:p-7 lg:col-span-3 lg:border-b-0 lg:border-r">
        <div>
          {/* Header + Mode Switcher + Playback */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h3 className="font-display text-[19px] font-bold text-[#FACC15]">
                The Title Race, Live Replay
              </h3>
              <p className="font-mono text-[12px] text-white/75">
                Round {roundIdx} / {TOTAL_ROUNDS} · 10s live ticker · modelled from official totals
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* 3 Chart Modes */}
              <div className="inline-flex rounded-xl border border-white/15 bg-[#070C18]/90 p-1">
                {[
                  { id: "race" as ChartMode, label: "Trace", icon: Activity },
                  { id: "pie" as ChartMode, label: "Pie", icon: PieIcon },
                  { id: "bars" as ChartMode, label: "Columns", icon: BarChart3 },
                ].map(m => {
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id)}
                      className={`relative flex items-center gap-1 rounded-lg px-2.5 py-1 font-head text-[12px] font-bold transition ${
                        active ? "text-[#070C18]" : "text-white/75 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="title-mode-pill"
                          className="absolute inset-0 rounded-lg bg-[#FACC15]"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        />
                      )}
                      <m.icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Play / Pause / Replay */}
              <button
                onClick={() => (roundIdx >= TOTAL_ROUNDS ? replay() : setPlaying(p => !p))}
                aria-label={playing ? "Pause replay" : "Play replay"}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white transition hover:border-[#22C55E] hover:text-[#22C55E]"
              >
                {roundIdx >= TOTAL_ROUNDS ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : playing ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Animated Round Progress Bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-[#22C55E]"
              animate={{ width: `${(roundIdx / TOTAL_ROUNDS) * 100}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>

          {/* Interactive Chart Area */}
          <div ref={pieWrapRef} className="relative mt-4 h-[365px]">
            <AnimatePresence mode="wait">
              {mode === "race" && (
                <motion.div
                  key="mode-race"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="h-full w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={visibleRows} margin={{ top: 14, right: 16, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="x" stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis domain={[0, 480]} stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(10,14,20,0.96)",
                          border: "1px solid rgba(59,130,246,0.5)",
                          borderRadius: 12,
                          fontSize: 12.5,
                          color: "#FFFFFF",
                        }}
                      />
                      {series.map(s => (
                        <Line
                          key={s.code}
                          type="monotone"
                          dataKey={s.code}
                          name={s.name}
                          stroke={s.color}
                          strokeWidth={3}
                          isAnimationActive={false}
                          dot={false}
                          activeDot={{ r: 5, fill: s.color, stroke: "#070C18", strokeWidth: 2 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              {mode === "pie" && (
                <motion.div
                  key="mode-pie"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.3 }}
                  className="relative h-full w-full"
                >
                  <motion.div style={{ rotate: pieRotate }} className="h-full w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius="54%"
                          outerRadius="82%"
                          paddingAngle={3}
                          cornerRadius={7}
                          stroke="#0B1220"
                          strokeWidth={3}
                          isAnimationActive={false}
                        >
                          {pieData.map(entry => (
                            <Cell key={entry.code} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: "rgba(10,14,20,0.96)",
                            border: "1px solid rgba(250,204,21,0.5)",
                            borderRadius: 12,
                            fontSize: 12.5,
                            color: "#FFFFFF",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </motion.div>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-num text-[34px] font-bold leading-none text-[#22C55E]">
                      {liveAntPts}
                    </span>
                    <span className="mt-1 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-white/80">
                      ANT · R{roundIdx}
                    </span>
                  </div>
                </motion.div>
              )}

              {mode === "bars" && (
                <motion.div
                  key="mode-bars"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="h-full w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 28, right: 16, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="code" stroke="#CBD5E1" fontSize={12.5} tickLine={false} axisLine={false} />
                      <YAxis domain={[0, 480]} stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "rgba(10,14,20,0.96)",
                          border: "1px solid rgba(34,197,94,0.5)",
                          borderRadius: 12,
                          fontSize: 12.5,
                          color: "#FFFFFF",
                        }}
                      />
                      <Bar dataKey="value" radius={[12, 12, 0, 0]} maxBarSize={68} isAnimationActive={false}>
                        {barData.map(entry => (
                          <Cell key={entry.code} fill={entry.color} />
                        ))}
                        <LabelList dataKey="value" position="top" fill="#FFFFFF" fontSize={13} fontWeight={700} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Live Color Legend */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[12.5px] font-bold">
          {series.map(s => (
            <span key={s.code} className="inline-flex items-center gap-1.5" style={{ color: s.color }}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              {s.code} · <span className="font-num">{currentPts(s.code)}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 40% LIVE TICKING STORY & KEY TAKEAWAYS */}
      <div className="flex flex-col justify-between gap-4 bg-[#070C18]/75 p-5 sm:p-6 lg:col-span-2">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FACC15]">
            <Sparkles className="h-3.5 w-3.5" /> Live Ticker · Round {roundIdx}
          </p>
          <h4 className="mt-2 font-display text-[22px] font-bold leading-snug text-white">
            How Antonelli pulled away by <span className="font-num text-[#22C55E]">{liveGap}</span> points
          </h4>
          <p className="mt-2 text-[13.5px] leading-relaxed text-white/75">
            Switch between <strong className="text-white">Trace</strong>, <strong className="text-white">Pie</strong>, and <strong className="text-white">Columns</strong> to watch all 23 rounds tick live over 10 seconds — or hit Replay anytime.
          </p>

          <div className="mt-4 space-y-2.5">
            <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/[0.07] px-3.5 py-2.5">
              <p className="font-num text-[14px] font-bold text-[#22C55E]">
                ANT · {liveAntPts} PTS (+{liveGap})
              </p>
              <p className="text-[12px] text-white/75">Clinched the title in Mexico City with 4 rounds left.</p>
            </div>
            <div className="rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/[0.07] px-3.5 py-2.5">
              <p className="font-num text-[14px] font-bold text-[#3B82F6]">
                VER · {liveVerPts} PTS vs RUS · {currentPts("RUS")} PTS
              </p>
              <p className="text-[12px] text-white/75">Verstappen&apos;s late surge locked down runner-up honors.</p>
            </div>
            <div className="rounded-xl border border-[#F97316]/40 bg-[#F97316]/[0.07] px-3.5 py-2.5">
              <p className="font-num text-[14px] font-bold text-[#F97316]">
                NOR · {currentPts("NOR")} PTS (P4)
              </p>
              <p className="text-[12px] text-white/75">Just 10 points shy of P3 in a razor-close chase pack.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/analytics/title-race-tracker"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
          >
            Open Title Tracker <ArrowUpRight className="h-4 w-4" />
          </Link>
          <button
            onClick={replay}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2.5 font-head text-[12px] font-bold text-white transition hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay 10s
          </button>
        </div>
      </div>
    </motion.div>
  );
}

