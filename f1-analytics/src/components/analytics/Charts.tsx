"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform, useSpring } from "framer-motion";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell,
  ScatterChart, Scatter, AreaChart, Area, Legend, LabelList,
} from "recharts";
import type { ChartSpec, Series } from "@/lib/analytics/types";

// ------------------------------------------------------------
// SCROLL-CHART WRAPPER
// The chart containers themselves replay on every re-entry
// (both directions) via ChartFrame's whileInView animations —
// no remounting of recharts trees, which breaks their
// internal animation state.
// ------------------------------------------------------------
function Replay({ children }: { children: React.ReactNode }) {
  return <div className="absolute inset-0">{children}</div>;
}

const axis = { stroke: "#CBD5E1", fontSize: 12, tickLine: false, axisLine: false } as const;
const gridStroke = "rgba(148,163,184,0.16)";
const tipStyle = {
  background: "rgba(10,14,20,0.96)", border: "1px solid rgba(59,130,246,0.5)",
  borderRadius: 12, fontSize: 12.5, color: "#FFFFFF", boxShadow: "0 12px 36px rgba(0,0,0,.55)",
};

// two-way: plays on the way down AND replays on the way back up
const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px", amount: 0.3 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

// every chart kind explains itself — no orphan visuals on SPEEDRISER
export const CHART_CAPTIONS: Record<ChartSpec["kind"], string> = {
  line: "How to read — the line traces each series across the X axis; dips are weak rounds, crests are strong ones. Hover any point for the exact figure.",
  wave: "How to read — live telemetry trace: crisp stepped lines reveal exact shifts in pace and momentum at every point. Hover for exact readings.",
  bar: "How to read — taller columns indicate stronger values at that X point; hover a column for the precise figure. Grouped columns compare series side by side.",
  hbar: "How to read — vertical ranking columns ordered from strongest to weakest with live value labels on top. Hover any column for full detail.",
  radar: "How to read — the further the shape reaches toward an axis label, the stronger that trait (0 = empty, 100 = elite). Overlaid shapes show where rivals differ.",
  donut: "How to read — scroll up or down to spin the ring. Each arc is its exact share of the whole; the centre holds the live total.",
  scatter: "How to read — each dot is one entry positioned by both axes at once; dots to the top-right are strong on both measures. Hover for names.",
  gauge: "How to read — the arc fills from 0 to the max; the number is the score, the caption explains what it means.",
  stints: "How to read — each row is one driver's race split into tyre stints; segment width = laps run, colour = compound. Read strategies side by side.",
  gantt: "How to read — one lane per driver across the lap timeline. Segment colour is the FIA compound (red soft, yellow medium, white hard); each flag tick is a pit stop; vertical bands are race events like a safety car.",
  kpiRow: "How to read — each tile is a single key number with a label; scan them as the headline figures of this step.",
};

function fmt(v: number) {
  if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return `${+v.toFixed(1)}`;
}

function toRows(xLabels: string[], series: Series[]) {
  return xLabels.map((x, i) => {
    const row: Record<string, number | string> = { x };
    series.forEach(s => (row[s.name] = s.points[i] ?? null));
    return row;
  });
}

/**
 * Real inside-the-chart animation trigger:
 * Keeps the container rock-solid, and increments `animKey` each time
 * the chart enters the viewport (scrolling down OR back up) so Recharts
 * replays the REAL internal bar-growth, line-draw, and arc-sweep animations.
 */
function useChartReplay() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.28 });
  const [animKey, setAnimKey] = useState(1);
  const prevInView = useRef(false);

  useEffect(() => {
    if (inView && !prevInView.current) {
      setAnimKey(k => k + 1);
    }
    prevInView.current = inView;
  }, [inView]);

  return { ref, animKey };
}

export function ChartFrame({ title, sub, children, note }: { title: string; sub?: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="sr-frame flex h-full flex-col rounded-2xl bg-[#070C18]/75 p-4 sm:p-5 transition hover:border-[#3B82F6]">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div>
          <h4 className="font-display text-[17px] font-bold tracking-tight text-[#FACC15] transition duration-300 hover:text-[#22C55E]">
            {title}
          </h4>
          {sub && <p className="mt-0.5 text-[12.5px] text-white/80">{sub}</p>}
        </div>
      </div>
      <div className="relative min-h-[250px] flex-1">{children}</div>
      {note && (
        <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12px] leading-snug text-white/85 transition hover:border-white/25 hover:text-white">
          {note}
        </p>
      )}
    </div>
  );
}

// ----------------------------------------------------------------
// TELEMETRY TRACE — replaces old wave charts with crisp pit-wall
// multi-series telemetry lines + glowing markers.
// ----------------------------------------------------------------
function Waves({ spec, note }: { spec: Extract<ChartSpec, { kind: "wave" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  const { ref, animKey } = useChartReplay();

  return (
    <ChartFrame title="Telemetry trace" sub={`Y: ${spec.yLabel}`} note={note}>
      <div ref={ref} className="absolute inset-0 overflow-hidden rounded-xl border border-white/10 bg-[#070B14]/80 p-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart key={animKey} data={rows} margin={{ top: 14, right: 16, left: 6, bottom: 2 }}>
            <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
            <YAxis {...axis} tickFormatter={fmt} width={50} domain={["auto", "auto"]} />
            <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#3B82F6", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="circle" iconSize={8} />
            {spec.series.map((s, i) => (
              <Line
                key={i}
                type="linear"
                dataKey={s.name}
                stroke={s.color}
                strokeWidth={2.8}
                dot={{ r: 3.5, fill: s.color, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#FFFFFF", stroke: s.color, strokeWidth: 2.5 }}
                isAnimationActive={true}
                animationDuration={1300}
                animationBegin={i * 200}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

function Lines({ spec, note }: { spec: Extract<ChartSpec, { kind: "line" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  const { ref, animKey } = useChartReplay();

  return (
    <ChartFrame title="Trend view" sub={`Y: ${spec.yLabel}`} note={note}>
      <div ref={ref} className="absolute inset-0">
        <ResponsiveContainer width="100%" height="100%">
          {spec.area ? (
            <AreaChart key={animKey} data={rows} margin={{ top: 14, right: 16, left: 8, bottom: 4 }}>
              <defs>
                {spec.series.map((s, i) => (
                  <linearGradient key={i} id={`g-${i}-${s.name.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.38} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
              <YAxis {...axis} tickFormatter={fmt} width={52} domain={["auto", "auto"]} />
              <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#3B82F6", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="circle" iconSize={8} />
              {spec.series.map((s, i) => (
                <Area
                  key={i}
                  type="monotone"
                  dataKey={s.name}
                  stroke={s.color}
                  strokeWidth={2.8}
                  fill={`url(#g-${i}-${s.name.replace(/\W/g, "")})`}
                  isAnimationActive={true}
                  animationDuration={1400}
                  animationBegin={i * 220}
                  dot={{ r: 3, fill: s.color, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#FFFFFF", stroke: s.color, strokeWidth: 2.5 }}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart key={animKey} data={rows} margin={{ top: 14, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
              <YAxis {...axis} tickFormatter={fmt} width={52} domain={["auto", "auto"]} />
              <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#3B82F6", strokeWidth: 1.5, strokeDasharray: "4 4" }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="circle" iconSize={8} />
              {spec.series.map((s, i) => (
                <Line
                  key={i}
                  type="monotone"
                  dataKey={s.name}
                  stroke={s.color}
                  strokeWidth={3}
                  style={{ filter: `drop-shadow(0 0 6px ${s.color}66)` }}
                  isAnimationActive={true}
                  animationDuration={1400}
                  animationBegin={i * 220}
                  dot={{ r: 3.2, fill: s.color, strokeWidth: 0 }}
                  activeDot={{ r: 6.5, fill: "#FFFFFF", stroke: s.color, strokeWidth: 2.5 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

function Bars({ spec, note }: { spec: Extract<ChartSpec, { kind: "bar" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  const { ref, animKey } = useChartReplay();

  return (
    <ChartFrame title="Comparison view" sub={`Y: ${spec.yLabel}`} note={note}>
      <div ref={ref} className="absolute inset-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart key={animKey} data={rows} margin={{ top: 24, right: 12, left: 6, bottom: 4 }}>
            <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
            <YAxis {...axis} tickFormatter={fmt} width={50} />
            <Tooltip contentStyle={tipStyle} cursor={{ fill: "rgba(255,255,255,0.06)" }} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} iconType="circle" iconSize={8} />
            {spec.series.map((s, i) => (
              <Bar
                key={i}
                dataKey={s.name}
                fill={s.color}
                radius={[8, 8, 0, 0]}
                style={{ filter: `drop-shadow(0 0 8px ${s.color}55)` }}
                isAnimationActive={true}
                animationDuration={1100}
                animationBegin={i * 200}
                animationEasing="ease-out"
                stackId={spec.stacked ? "k" : undefined}
                maxBarSize={42}
              >
                <LabelList dataKey={s.name} position="top" fill="#FFFFFF" fontSize={12} fontWeight={700} />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

// ----------------------------------------------------------------
// VERTICAL RANKING COLUMNS — replaces flat side-bar charts with
// bold animated Recharts columns + floating top labels.
// ----------------------------------------------------------------
function HBars({ spec, note }: { spec: Extract<ChartSpec, { kind: "hbar" }>; note?: string }) {
  const { ref, animKey } = useChartReplay();
  const rows = spec.items.map(it => ({
    name: it.label.length > 14 ? `${it.label.slice(0, 12)}…` : it.label,
    fullName: it.label,
    value: it.value,
    color: it.color,
    sub: it.sub ?? "",
  }));

  return (
    <ChartFrame title="Ranking columns" sub={spec.unit ? `Measured in ${spec.unit}` : "Ordered strongest to weakest"} note={note}>
      <div ref={ref} className="absolute inset-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart key={animKey} data={rows} margin={{ top: 24, right: 12, left: 6, bottom: 8 }}>
            <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" {...axis} interval={0} />
            <YAxis {...axis} tickFormatter={fmt} width={50} />
            <Tooltip
              contentStyle={tipStyle}
              cursor={{ fill: "rgba(255,255,255,0.06)" }}
              formatter={(value) => [value, spec.unit ?? "Value"]}
              labelFormatter={(_l, payload) => {
                const p = payload?.[0]?.payload as { fullName?: string; sub?: string } | undefined;
                return p ? `${p.fullName ?? ""}${p.sub ? ` · ${p.sub}` : ""}` : "";
              }}
            />
            <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={52} isAnimationActive={true} animationDuration={1100} animationEasing="ease-out">
              {rows.map((r, i) => (
                <Cell key={i} fill={r.color} style={{ filter: `drop-shadow(0 0 10px ${r.color}55)` }} />
              ))}
              <LabelList dataKey="value" position="top" fill="#FFFFFF" fontSize={12} fontWeight={700} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

function RadarX({ spec, note }: { spec: Extract<ChartSpec, { kind: "radar" }>; note?: string }) {
  const { ref, animKey } = useChartReplay();
  const rows = spec.axes.map((a, i) => {
    const r: Record<string, string | number> = { axis: a };
    spec.series.forEach(s => (r[s.name] = s.values[i]));
    return r;
  });
  return (
    <ChartFrame title="Profile radar" sub="0 (weak) → 100 (elite)" note={note}>
      <div ref={ref} className="absolute inset-0">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart key={animKey} data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
          <PolarGrid stroke="rgba(120,133,150,0.25)" />
          <PolarAngleAxis dataKey="axis" tick={{ fill: "#93A0AE", fontSize: 10.5 }} />
          <Radar name={spec.series[0].name} dataKey={spec.series[0].name} stroke={spec.series[0].color}
            fill={spec.series[0].color} fillOpacity={0.32} strokeWidth={2} animationDuration={1300} />
          {spec.series[1] && (
            <Radar name={spec.series[1].name} dataKey={spec.series[1].name} stroke={spec.series[1].color}
              fill={spec.series[1].color} fillOpacity={0.18} strokeWidth={2} animationDuration={1300} animationBegin={280} />
          )}
          <Legend wrapperStyle={{ fontSize: 11.5 }} iconType="plainline" />
          <Tooltip contentStyle={tipStyle} />
        </RadarChart>
      </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

// ----------------------------------------------------------------
// SCROLL-ROTATING DONUT — spins smoothly as you scroll up/down!
// ----------------------------------------------------------------
function DonutX({ spec, note }: { spec: Extract<ChartSpec, { kind: "donut" }>; note?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  const rawRotate = useTransform(scrollYProgress, [0, 1], [-140, 200]);
  const rotate = useSpring(rawRotate, { stiffness: 120, damping: 24, mass: 0.4 });
  const total = spec.slices.reduce((a, s) => a + s.value, 0) || 1;

  return (
    <ChartFrame title="Distribution" sub={spec.center} note={note}>
      <div ref={wrapRef} className="relative h-full min-h-[240px] w-full">
        <motion.div style={{ rotate }} className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={spec.slices} dataKey="value" nameKey="label" innerRadius="58%" outerRadius="86%"
                paddingAngle={3} cornerRadius={7} animationDuration={1100} stroke="rgba(10,10,12,0.8)" strokeWidth={2}>
                {spec.slices.map((s, i) => (
                  <Cell key={i} fill={s.color} style={{ filter: `drop-shadow(0 0 8px ${s.color}55)` }} />
                ))}
              </Pie>
              <Tooltip contentStyle={tipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-num text-2xl font-bold text-white">{total}</span>
          <span className="font-mono text-[12px] uppercase tracking-widest text-white/80">total</span>
        </div>
      </div>
    </ChartFrame>
  );
}

function ScatterX({ spec, note }: { spec: Extract<ChartSpec, { kind: "scatter" }>; note?: string }) {
  const { ref, animKey } = useChartReplay();
  const rows = spec.points.map(p => ({ ...p }));
  return (
    <ChartFrame title="Field map" sub={`X: ${spec.xLabel} · Y: ${spec.yLabel}`} note={note}>
      <div ref={ref} className="absolute inset-0">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart key={animKey} margin={{ top: 8, right: 12, left: 6, bottom: 4 }}>
          <CartesianGrid stroke={gridStroke} />
          <XAxis dataKey="x" name={spec.xLabel} {...axis} />
          <YAxis dataKey="y" name={spec.yLabel} {...axis} width={50} domain={["auto", "auto"]} />
          <Tooltip contentStyle={tipStyle} cursor={{ strokeDasharray: "3 3" }} />
          <Scatter data={rows} animationDuration={1200}>
            {rows.map((p, i) => <Cell key={i} fill={p.color} />)}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}

function GaugeX({ spec, note }: { spec: Extract<ChartSpec, { kind: "gauge" }>; note?: string }) {
  const R = 70, C = Math.PI * R;
  const pct = Math.max(0, Math.min(1, spec.value / spec.max));
  return (
    <ChartFrame title="Index gauge" sub={spec.label} note={note}>
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <svg viewBox="0 0 180 105" className="w-full max-w-[340px]">
          <path d={`M 20 95 A ${R} ${R} 0 0 1 160 95`} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="13" strokeLinecap="round" />
          <motion.path
            d={`M 20 95 A ${R} ${R} 0 0 1 160 95`} fill="none" stroke={spec.color} strokeWidth="13" strokeLinecap="round"
            strokeDasharray={C} initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - pct) }}
            viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.6, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 10px ${spec.color}80)` }}
          />
          <text x="90" y="82" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="700" fontFamily="var(--font-jetbrains, monospace)">
            <motion.tspan
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.3 }}
            >{Math.round(spec.value)}</motion.tspan>
          </text>
        </svg>
        <div className="text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: spec.color }}>{spec.label}</p>
          {spec.sub && <p className="mt-1 max-w-[300px] text-[12px] leading-relaxed text-white/85">{spec.sub}</p>}
        </div>
      </div>
    </ChartFrame>
  );
}

function StintsX({ spec, note }: { spec: Extract<ChartSpec, { kind: "stints" }>; note?: string }) {
  const maxLaps = Math.max(...spec.rows.map(r => r.segments.reduce((a, s) => a + s.laps, 0)));
  return (
    <ChartFrame title="Stint map" sub={spec.xLabel} note={note}>
      <div className="flex h-full flex-col justify-center gap-3.5">
        {spec.rows.map((r, ri) => {
          const laps = r.segments.reduce((a, s) => a + s.laps, 0);
          return (
            <div key={r.label}>
              <div className="mb-1 flex justify-between text-[12px]">
                <span className="font-medium text-white/85">{r.label}</span>
                <span className="text-white/75">{laps} laps</span>
              </div>
              <div className="flex h-[26px] w-full gap-[3px]">
                {r.segments.map((s, i) => (
                  <motion.div key={i} title={`${s.compound} · ${s.laps} laps`}
                    initial={{ scaleX: 0, opacity: 0 }} whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7, delay: 0.1 * i + ri * 0.08 }}
                    className="relative h-full origin-left rounded-[5px]"
                    style={{
                      width: `${(s.laps / maxLaps) * 100}%`,
                      background: `linear-gradient(180deg, ${s.color}e6, ${s.color}99)`,
                      boxShadow: `inset 0 0 0 1px ${s.color}55`,
                    }}>
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[12px] font-bold text-black/75">
                      {s.laps >= 8 ? `${s.laps}` : ""}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-1 flex gap-2 text-[12px] text-white/80">
                {r.segments.map((s, i) => <span key={i}>{s.compound[0]} — {s.laps}L</span>)}
              </div>
            </div>
          );
        })}
      </div>
    </ChartFrame>
  );
}

// ----------------------------------------------------------------
// GANTT — the tyre strategy signature chart. One lane per driver
// across the lap timeline; FIA compound colours position every
// stint exactly where it happened, pit ticks mark each stop and
// vertical bands mark race events (safety cars, rain, etc.).
// Pure transform animations — two-way scroll, feather-light.
// ----------------------------------------------------------------
function GanttX({ spec, note }: { spec: Extract<ChartSpec, { kind: "gantt" }>; note?: string }) {
  const total = Math.max(
    ...spec.rows.flatMap(r => r.segments.map(s => s.end)),
    ...(spec.markers ?? []).map(m => m.at),
    10,
  );
  const step = total > 60 ? 10 : total > 34 ? 5 : 4;
  const ticks: number[] = [];
  for (let t = 0; t <= total; t += step) ticks.push(t);
  const pct = (lap: number) => (lap / total) * 100;

  // compound legend from the segments actually used
  const legends = new Map<string, string>();
  spec.rows.forEach(r => r.segments.forEach(s => { if (s.label) legends.set(s.label, s.color); }));

  return (
    <ChartFrame title="Strategy Gantt" sub={spec.xLabel} note={note}>
      <div className="flex h-full flex-col gap-2 rounded-xl border border-white/5 bg-[linear-gradient(180deg,rgba(10,16,30,0.6),rgba(8,12,22,0.65))] p-3">
        {/* lap axis */}
        <div className="relative h-3.5 pl-[86px]">
          {ticks.map(t => (
            <span key={t} className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[12px] text-white/75"
              style={{ left: `calc(86px + (100% - 90px) * ${t / total})` }}>
              L{t}
            </span>
          ))}
        </div>

        {/* body */}
        <div className="relative min-h-0 flex-1">
          {/* lap gridlines */}
          <div className="pointer-events-none absolute inset-0 z-0 pl-[86px]">
            {ticks.filter(t => t > 0 && t < total).map(t => (
              <span key={t} className="absolute inset-y-0 w-px bg-white/[0.055]" style={{ left: `${pct(t)}%` }} />
            ))}
          </div>

          {/* event bands */}
          <div className="pointer-events-none absolute inset-0 z-10 pl-[86px]">
            {(spec.markers ?? []).map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, scaleY: 0.6 }} whileInView={{ opacity: 1, scaleY: 1 }}
                viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.7, delay: 0.3 + i * 0.12 }}
                className="absolute inset-y-0 w-[2px]"
                style={{ left: `${pct(m.at)}%`, background: `${m.color ?? "#B29BFF"}55`, boxShadow: `0 0 8px ${m.color ?? "#B29BFF"}66` }}>
                <span className="absolute -top-0.5 left-1 whitespace-nowrap rounded bg-black/55 px-1 py-px text-[12px] font-bold uppercase tracking-wider"
                  style={{ color: m.color ?? "#B29BFF" }}>{m.label}</span>
              </motion.div>
            ))}
          </div>

          {/* lanes */}
          <div className="relative z-[5] flex h-full flex-col justify-center gap-[7px]">
            {spec.rows.map((r, ri) => (
              <motion.div key={r.label} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5, delay: ri * 0.06 }}
                className="flex items-center">
                <div className="w-[86px] shrink-0 truncate pr-2 text-[12px] font-semibold text-white/80">{r.label}</div>
                <div className="relative h-[21px] flex-1 overflow-hidden rounded-[5px] bg-white/[0.035]">
                  {r.segments.map((s, i) => {
                    const w = pct(s.end - s.start);
                    return (
                      <motion.div key={i} title={`${s.label ?? "stint"} · L${s.start}–L${s.end} (${s.end - s.start} laps)`}
                        initial={{ scaleX: 0, opacity: 0 }} whileInView={{ scaleX: 1, opacity: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.55, delay: 0.12 * i + ri * 0.07, ease: "easeOut" }}
                        className="absolute inset-y-0 origin-left overflow-hidden rounded-[4px]"
                        style={{
                          left: `${pct(s.start)}%`, width: `${w}%`,
                          background: `linear-gradient(180deg, ${s.color}f2, ${s.color}b3)`,
                          boxShadow: `inset 0 0 0 1px ${s.color}66`,
                        }}>
                        {w > 13 && (
                          <span className="absolute inset-0 flex items-center justify-center font-mono text-[12px] font-bold text-black/75">
                            {s.label ? `${s.label[0]} · ${s.end - s.start}L` : `${s.end - s.start}L`}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                  {/* pit stop ticks at stint boundaries */}
                  {r.segments.slice(0, -1).map((s, i) => (
                    <span key={`pit-${i}`} title="pit stop"
                      className="absolute inset-y-0 z-[6] w-[2px] bg-black/65"
                      style={{ left: `calc(${pct(s.end)}% - 1px)` }} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* legend strip */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-white/6 pt-2 text-[12px] text-white/80">
          {[...legends.entries()].map(([label, color]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-[3px]" style={{ background: color, boxShadow: `inset 0 0 0 1px ${color}77` }} />
              {label}
            </span>
          ))}
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-[2px] bg-black/65 ring-1 ring-white/25" /> pit stop</span>
          <span className="ml-auto font-mono">{total} laps</span>
        </div>
      </div>
    </ChartFrame>
  );
}

function KpiRow({ spec, note }: { spec: Extract<ChartSpec, { kind: "kpiRow" }>; note?: string }) {
  return (
    <div className="grid h-full grid-cols-2 content-center gap-3">
      {spec.items.map((it, i) => (
        <motion.div key={it.label + it.value} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08, type: "spring", stiffness: 160, damping: 18 }}
          className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
          <p className="text-[12px] uppercase tracking-[0.2em] text-white/80">{it.label}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold" style={{ color: it.color || "#fff" }}>{it.value}</p>
          {it.sub && <p className="mt-1 text-[12px] leading-snug text-white/80">{it.sub}</p>}
        </motion.div>
      ))}
      <p className="col-span-2 text-[12px] leading-snug text-white/75">{note}</p>
    </div>
  );
}

export function ChartRender({ spec, note }: { spec: ChartSpec; note?: string }) {
  const autoNote = note ?? CHART_CAPTIONS[spec.kind];
  switch (spec.kind) {
    case "wave": return <Waves spec={spec} note={autoNote} />;
    case "line": return <Lines spec={spec} note={autoNote} />;
    case "bar": return <Bars spec={spec} note={autoNote} />;
    case "hbar": return <HBars spec={spec} note={autoNote} />;
    case "radar": return <RadarX spec={spec} note={autoNote} />;
    case "donut": return <DonutX spec={spec} note={autoNote} />;
    case "scatter": return <ScatterX spec={spec} note={autoNote} />;
    case "gauge": return <GaugeX spec={spec} note={autoNote} />;
    case "stints": return <StintsX spec={spec} note={autoNote} />;
    case "gantt": return <GanttX spec={spec} note={autoNote} />;
    case "kpiRow": return <KpiRow spec={spec} note={autoNote} />;
  }
}
