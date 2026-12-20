"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { DRIVERS, TEAMS } from "@/lib/f1data";
import { SectionDial } from "@/components/charts/SectionDial";

/**
 * Scroll-linked helper: smoothly drives [0 -> 1] as element travels
 * across the viewport — animates smoothly in BOTH scroll directions
 * with zero jitter / zero layout shift.
 */
function useScrollProgress(ref: React.RefObject<HTMLDivElement | null>) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 45%"],
  });
  return useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.45 });
}

// Strict 6-color palette ONLY: Red, Green, Yellow, Orange, Blue, White
const PALETTE = ["#22C55E", "#3B82F6", "#FACC15", "#F97316", "#FF3B30", "#FFFFFF"];

function RingCircle({
  r,
  pct,
  color,
  progress,
}: {
  r: number;
  pct: number;
  color: string;
  progress: ReturnType<typeof useSpring>;
}) {
  const C = 2 * Math.PI * r;
  const dashOffset = useTransform(progress, v => C * (1 - Math.max(0.08, pct * v)));
  return (
    <g>
      <circle cx={120} cy={120} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={12} />
      <motion.circle
        cx={120}
        cy={120}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray={C}
        style={{
          strokeDashoffset: dashOffset,
          filter: `drop-shadow(0 0 8px ${color}66)`,
        }}
        transform="rotate(-90 120 120)"
      />
    </g>
  );
}

/* ============================================================================
   1. CONCENTRIC ACTIVITY RINGS (inspired by Apple Watch / Image 4)
   ============================================================================ */
export function ConcentricRingsChart() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  const rotate = useTransform(progress, [0, 1], [-110, 0]);

  const top4 = DRIVERS.slice(0, 4).map((d, i) => ({
    code: d.code,
    name: d.name,
    pts: d.points,
    pct: Math.min(1, d.points / 460),
    color: [PALETTE[0], PALETTE[1], PALETTE[5], PALETTE[3]][i],
    r: 96 - i * 18,
  }));

  return (
    <div ref={ref} className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#22C55E]">
          Concentric Title Rings
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Championship Footprint
        </h3>
        <p className="text-[12.5px] text-white/75">
          Rings fill &amp; rotate as you scroll up or down — 442 pts ceiling.
        </p>
      </div>

      <div className="my-4 flex items-center justify-center">
        <motion.svg
          viewBox="0 0 240 240"
          className="h-[225px] w-[225px]"
          style={{ rotate }}
        >
          {top4.map(item => (
            <RingCircle key={item.code} r={item.r} pct={item.pct} color={item.color} progress={progress} />
          ))}
        </motion.svg>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {top4.map(item => (
          <div
            key={item.code}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5"
          >
            <span className="inline-flex items-center gap-1.5 font-head text-[12.5px] font-bold text-white">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
              {item.code}
            </span>
            <span className="font-num text-[13px] font-bold" style={{ color: item.color }}>
              {item.pts}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   2. NIGHTINGALE ROSE POLAR FAN (inspired by Image 3)
   ============================================================================ */
export function RoseFanChart() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  const scale = useTransform(progress, [0, 1], [0.55, 1]);

  const top5 = TEAMS.slice(0, 5).map((t, i) => ({
    name: t.name,
    code: t.code,
    pts: t.points,
    color: [PALETTE[0], PALETTE[4], PALETTE[1], PALETTE[3], PALETTE[2]][i],
  }));
  const maxPts = top5[0]?.pts || 1;
  const cx = 160;
  const cy = 170;
  const startAngle = Math.PI;
  const sliceSpan = Math.PI / top5.length;

  const arcPath = (idx: number, radius: number) => {
    const a0 = startAngle + idx * sliceSpan + 0.03;
    const a1 = startAngle + (idx + 1) * sliceSpan - 0.03;
    const x0 = cx + Math.cos(a0) * radius;
    const y0 = cy + Math.sin(a0) * radius;
    const x1 = cx + Math.cos(a1) * radius;
    const y1 = cy + Math.sin(a1) * radius;
    return `M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${radius} ${radius} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
  };

  return (
    <div ref={ref} className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FACC15]">
          Polar Rose Fan
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Constructors&apos; Dominance Arc
        </h3>
        <p className="text-[12.5px] text-white/75">
          Wedge radius scales directly with points — scroll to bloom.
        </p>
      </div>

      <div className="my-3 flex items-center justify-center overflow-hidden">
        <motion.svg
          viewBox="0 0 320 190"
          className="h-[195px] w-full max-w-[330px]"
          style={{ scale, transformOrigin: "160px 170px" }}
        >
          {[45, 90, 135].map(r => (
            <path
              key={r}
              d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
              fill="none"
              stroke="rgba(255,255,255,0.10)"
              strokeDasharray="3 4"
            />
          ))}
          {top5.map((team, idx) => {
            const radius = 38 + (team.pts / maxPts) * 102;
            return (
              <path
                key={team.code}
                d={arcPath(idx, radius)}
                fill={team.color}
                fillOpacity={0.9}
                stroke="#0B1220"
                strokeWidth={2}
                style={{ filter: `drop-shadow(0 0 10px ${team.color}55)` }}
              />
            );
          })}
          <circle cx={cx} cy={cy} r={6} fill="#FFFFFF" />
        </motion.svg>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {top5.map(t => (
          <span
            key={t.code}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[12px] font-bold text-white"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />
            {t.code} <span style={{ color: t.color }}>{t.pts}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function CapsuleBar({
  code,
  pts,
  pct,
  color,
  progress,
}: {
  code: string;
  pts: number;
  pct: number;
  color: string;
  progress: ReturnType<typeof useSpring>;
}) {
  const height = useTransform(progress, v => `${Math.max(8, Math.round(pct * 100 * v))}%`);
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-end gap-2">
      <span className="font-num text-[12px] font-bold" style={{ color }}>
        {pts}
      </span>
      <div className="relative flex h-[155px] w-3.5 items-end overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          className="w-full rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 14px ${color}88`,
            height,
          }}
        />
      </div>
      <span className="font-mono text-[12px] font-bold text-white/85">{code}</span>
    </div>
  );
}

/* ============================================================================
   3. VERTICAL GLOWING CAPSULE EQUALIZER (inspired by Image 5)
   ============================================================================ */
export function CapsuleEqualizerChart() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);

  const items = DRIVERS.slice(0, 7).map((d, i) => ({
    code: d.code,
    pts: d.points,
    pct: d.points / 442,
    color: PALETTE[i % PALETTE.length],
  }));

  return (
    <div ref={ref} className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
          Capsule Level Equalizer
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Top 7 Pace Spectrum
        </h3>
        <p className="text-[12.5px] text-white/75">
          Vertical glowing capsules rise smoothly with scroll depth.
        </p>
      </div>

      <div className="mt-5 flex h-[200px] items-end justify-between gap-2.5 px-2">
        {items.map(it => (
          <CapsuleBar key={it.code} {...it} progress={progress} />
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   4. LED DOT-MATRIX EQUALIZER (inspired by Image 2 bottom-left)
   ============================================================================ */
export function DotMatrixEqualizerChart() {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);

  const items = TEAMS.slice(0, 6).map((t, i) => ({
    code: t.code,
    pts: t.points,
    blocks: Math.max(1, Math.round((t.points / 736) * 10)),
    color: PALETTE[i % PALETTE.length],
  }));

  return (
    <div ref={ref} className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#F97316]">
          Telemetry LED Matrix
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Constructor Power Blocks
        </h3>
        <p className="text-[12.5px] text-white/75">
          10-band LED columns — each lit block = ~74 points scored.
        </p>
      </div>

      <motion.div
        style={{ scaleY: useTransform(progress, [0, 1], [0.65, 1]), transformOrigin: "bottom" }}
        className="mt-5 grid h-[195px] grid-cols-6 items-end gap-2.5"
      >
        {items.map(it => (
          <div key={it.code} className="flex flex-col items-center gap-1.5">
            <span className="font-num text-[12px] font-bold" style={{ color: it.color }}>
              {it.pts}
            </span>
            <div className="flex w-full flex-col-reverse gap-1">
              {Array.from({ length: 10 }, (_, b) => {
                const lit = b < it.blocks;
                return (
                  <span
                    key={b}
                    className="h-2.5 w-full rounded-[3px] transition-all duration-300"
                    style={{
                      background: lit ? it.color : "rgba(255,255,255,0.08)",
                      boxShadow: lit ? `0 0 8px ${it.color}66` : undefined,
                    }}
                  />
                );
              })}
            </div>
            <span className="font-mono text-[12px] font-bold text-white/85">{it.code}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/* ============================================================================
   HOME SHOWCASE BAND — 2×2 Stunning Scroll-Linked Infographic Grid
   ============================================================================ */
export function SeasonInfographicWall() {
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <SectionDial color="#3B82F6" pct={0.82} />
          <h2 className="font-display text-[22px] font-bold text-[#3B82F6]">
            Visual Telemetry Gallery
          </h2>
        </div>
        <span className="rounded-full border border-[#22C55E]/45 bg-[#22C55E]/10 px-3 py-1 font-mono text-[12px] font-bold text-[#22C55E]">
          scroll up &amp; down to animate
        </span>
      </div>
      <p className="mt-1 text-[13px] text-white/75">
        Concentric rings, polar rose fan, glowing capsules &amp; LED telemetry blocks — pure scroll-reactive graphics in our 6 signature colors.
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <ConcentricRingsChart />
        <RoseFanChart />
        <CapsuleEqualizerChart />
        <DotMatrixEqualizerChart />
      </div>
    </section>
  );
}
