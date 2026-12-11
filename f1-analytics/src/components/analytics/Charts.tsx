"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell,
  ScatterChart, Scatter, AreaChart, Area, Legend,
} from "recharts";
import type { ChartSpec, Series } from "@/lib/analytics/types";
import { compoundColor } from "@/lib/analytics/chartTheme";

// ------------------------------------------------------------
// TWO-WAY SCROLL REPLAY
// Charts animate when they scroll into view AND when they come
// back up. The key only bumps on a fresh entry after a full
// exit, so partial scrolls never jank — light and efficient.
// ------------------------------------------------------------
function useReplayInView(amount = 0.22) {
  const ref = useRef<HTMLDivElement>(null);
  const [playKey, setPlayKey] = useState(0);
  const inView = useInView(ref, { amount });
  const prev = useRef(false);
  useEffect(() => {
    if (inView && !prev.current) setPlayKey(k => k + 1);
    prev.current = inView;
  }, [inView]);
  return { ref, playKey };
}

/** replay wrapper for every recharts visual */
function Replay({ children }: { children: React.ReactNode }) {
  const { ref, playKey } = useReplayInView();
  return <div ref={ref} key={playKey} className="h-full">{children}</div>;
}

const axis = { stroke: "#5B6673", fontSize: 10.5, tickLine: false, axisLine: false } as const;
const gridStroke = "rgba(120,133,150,0.14)";
const tipStyle = {
  background: "rgba(10,14,20,0.94)", border: "1px solid rgba(120,133,150,0.35)",
  borderRadius: 10, fontSize: 12, color: "#E8EDF2", boxShadow: "0 8px 30px rgba(0,0,0,.45)",
};

// two-way: plays on the way down AND replays on the way back up
const fadeUp = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, margin: "-40px", amount: 0.3 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

// every chart kind explains itself — no orphan visuals on SPEEDRISE
export const CHART_CAPTIONS: Record<ChartSpec["kind"], string> = {
  line: "How to read — the line traces each series across the X axis; dips are weak rounds, crests are strong ones. Hover any point for the exact figure.",
  wave: "How to read — the wave breathes with momentum: a rising swell means form building, a hollow means a dip. The glow dot marks the latest reading; deeper color = stronger flow.",
  bar: "How to read — taller bars are bigger values at that X point; hover a bar for the precise number. Grouped bars compare series side by side.",
  hbar: "How to read — bars rank left to right from strongest to weakest; the number at the end is the exact value, the sub-note adds context.",
  radar: "How to read — the further the shape reaches toward an axis label, the stronger that trait (0 = empty, 100 = elite). Overlaid shapes show where rivals differ.",
  donut: "How to read — each slice is its share of the whole; the bigger the arc, the bigger the contribution. The centre shows the total.",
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

export function ChartFrame({ title, sub, children, note }: { title: string; sub?: string; children: React.ReactNode; note?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 34, rotateX: 7, scale: 0.965 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: false, margin: "-45px", amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 900 }}
      className="flex h-full flex-col"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div>
          <h4 className="font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-white/90">{title}</h4>
          {sub && <p className="mt-1 text-[11.5px] text-white/45">{sub}</p>}
        </div>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
      {note && (
        <motion.p
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: false, amount: 0.3 }} transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-2.5 rounded-lg border border-white/6 bg-white/[0.02] px-2.5 py-1.5 text-[10px] leading-snug text-white/35">
          {note}
        </motion.p>
      )}
    </motion.div>
  );
}

// ----------------------------------------------------------------
// WAVE — the signature SPEEDRISE chart: breathing gradient swells
// with glowing pulse markers riding the crest of each series.
// ----------------------------------------------------------------
function Waves({ spec, note }: { spec: Extract<ChartSpec, { kind: "wave" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  const lastIdx = rows.length - 1;
  const gid = (s: string) => `w-${s.replace(/\W/g, "")}`;

  const waveDot = (sName: string, color: string) => (props: any) => {
    const { cx, cy, index } = props;
    if (index !== lastIdx || cx == null) return <g key={`${sName}-d-${index}`} />;
    return (
      <g key={`${sName}-last`}>
        <circle cx={cx} cy={cy} r="9" fill={color} opacity="0.18">
          <animate attributeName="r" values="6;13;6" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.35;0.05;0.35" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <circle cx={cx} cy={cy} r="4" fill="#fff" stroke={color} strokeWidth="2.5" />
      </g>
    );
  };

  return (
    <ChartFrame title="Wave pulse" sub={`Y: ${spec.yLabel}`} note={note}>
      <div className="relative h-full overflow-hidden rounded-xl border border-white/5 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(77,159,255,0.05),transparent_60%)]">
        {/* moving wave backdrop */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-25"
          style={{ background: "repeating-linear-gradient(105deg, transparent 0 26px, rgba(120,170,255,0.08) 26px 28px)" }} />
        <Replay>
        <motion.div
          initial={{ clipPath: "inset(0 100% 0 0)" }} whileInView={{ clipPath: "inset(0 0% 0 0)" }}
          viewport={{ once: false, margin: "-40px", amount: 0.25 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="h-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows} margin={{ top: 8, right: 14, left: -14, bottom: 0 }}>
              <defs>
                {spec.series.map((s, i) => (
                  <linearGradient key={i} id={gid(s.name)} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.55} />
                    <stop offset="55%" stopColor={s.color} stopOpacity={0.16} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.01} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid stroke={gridStroke} vertical={false} />
              <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
              <YAxis {...axis} tickFormatter={fmt} width={42} />
              <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#8892A0", strokeDasharray: "3 3" }} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} iconType="plainline" />
              {spec.series.map((s, i) => (
                <Area
                  key={i} type="natural" dataKey={s.name}
                  stroke={s.color} strokeWidth={2.6}
                  fill={`url(#${gid(s.name)})`}
                  style={{ filter: `drop-shadow(0 0 7px ${s.color}90)` }}
                  animationDuration={1600} animationBegin={i * 320}
                  dot={waveDot(s.name, s.color)}
                  activeDot={{ r: 4.5, strokeWidth: 2 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
        </Replay>
      </div>
    </ChartFrame>
  );
}

function Lines({ spec, note }: { spec: Extract<ChartSpec, { kind: "line" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  return (
    <ChartFrame title="Trend view" sub={`Y: ${spec.yLabel}`} note={note}>
      <Replay>
      <ResponsiveContainer width="100%" height="100%">
        {spec.area ? (
          <AreaChart data={rows} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
            <defs>
              {spec.series.map((s, i) => (
                <linearGradient key={i} id={`g-${i}-${s.name.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke={gridStroke} vertical={false} />
            <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
            <YAxis {...axis} tickFormatter={fmt} width={42} />
            <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#8892A0", strokeDasharray: "3 3" }} />
            <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} iconType="plainline" />
            {spec.series.map((s, i) => (
              <Area key={i} type="monotone" dataKey={s.name} stroke={s.color} strokeWidth={2.2}
                fill={`url(#g-${i}-${s.name.replace(/\W/g, "")})`} animationDuration={1400} animationBegin={i * 260} dot={false} />
            ))}
          </AreaChart>
        ) : (
          <LineChart data={rows} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
            <CartesianGrid stroke={gridStroke} vertical={false} />
            <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
            <YAxis {...axis} tickFormatter={fmt} width={42} />
            <Tooltip contentStyle={tipStyle} cursor={{ stroke: "#8892A0", strokeDasharray: "3 3" }} />
            <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} iconType="plainline" />
            {spec.series.map((s, i) => (
              <Line key={i} type="monotone" dataKey={s.name} stroke={s.color} strokeWidth={2.4}
                animationDuration={1400} animationBegin={i * 260} dot={false} activeDot={{ r: 4 }} />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
      </Replay>
    </ChartFrame>
  );
}

function Bars({ spec, note }: { spec: Extract<ChartSpec, { kind: "bar" }>; note?: string }) {
  const rows = toRows(spec.xLabels, spec.series);
  return (
    <ChartFrame title="Comparison view" sub={`Y: ${spec.yLabel}`} note={note}>
      <Replay>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
          <defs>
            {spec.series.map((s, i) => (
              <linearGradient key={i} id={`b-${i}-${s.name.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={1} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.55} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={gridStroke} vertical={false} />
          <XAxis dataKey="x" {...axis} interval="preserveStartEnd" />
          <YAxis {...axis} tickFormatter={fmt} width={42} />
          <Tooltip contentStyle={tipStyle} cursor={{ fill: "rgba(130,145,165,0.07)" }} />
          <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} iconType="square" iconSize={9} />
          {spec.series.map((s, i) => (
            <Bar key={i} dataKey={s.name} fill={`url(#b-${i}-${s.name.replace(/\W/g, "")})`} radius={[5, 5, 0, 0]}
              animationDuration={1150} animationBegin={i * 220} stackId={spec.stacked ? "k" : undefined} maxBarSize={38} />
          ))}
        </BarChart>
      </ResponsiveContainer>
      </Replay>
    </ChartFrame>
  );
}

function HBars({ spec, note }: { spec: Extract<ChartSpec, { kind: "hbar" }>; note?: string }) {
  const max = Math.max(...spec.items.map(i => i.value), 1);
  return (
    <ChartFrame title="Ranking board" sub={spec.unit ? `Measured in ${spec.unit}` : undefined} note={note}>
      <div className="flex h-full flex-col justify-center gap-2.5">
        {spec.items.map((it, i) => (
          <motion.div key={it.label} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.07 }}>
            <div className="mb-1 flex items-baseline justify-between text-[11.5px]">
              <span className="font-medium text-white/85">{it.label}</span>
              <span className="font-mono font-semibold" style={{ color: it.color }}>
                {it.value}{it.sub && <span className="ml-2 text-white/35">{it.sub}</span>}
              </span>
            </div>
            <div className="h-[9px] overflow-hidden rounded-full bg-white/6">
              <motion.div
                initial={{ width: 0 }} whileInView={{ width: `${(it.value / max) * 100}%` }}
                viewport={{ once: false, amount: 0.3 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.07, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${it.color}55, ${it.color})`, boxShadow: `0 0 14px ${it.color}45` }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </ChartFrame>
  );
}

function RadarX({ spec, note }: { spec: Extract<ChartSpec, { kind: "radar" }>; note?: string }) {
  const rows = spec.axes.map((a, i) => {
    const r: Record<string, string | number> = { axis: a };
    spec.series.forEach(s => (r[s.name] = s.values[i]));
    return r;
  });
  return (
    <ChartFrame title="Profile radar" sub="0 (weak) → 100 (elite)" note={note}>
      <Replay>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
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
      </Replay>
    </ChartFrame>
  );
}

function DonutX({ spec, note }: { spec: Extract<ChartSpec, { kind: "donut" }>; note?: string }) {
  const total = spec.slices.reduce((a, s) => a + s.value, 0) || 1;
  return (
    <ChartFrame title="Distribution" sub={spec.center} note={note}>
      <div className="relative h-full">
        <Replay>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={spec.slices} dataKey="value" nameKey="label" innerRadius="58%" outerRadius="86%"
              paddingAngle={3} cornerRadius={7} animationDuration={1200} stroke="none">
              {spec.slices.map((s, i) => <Cell key={i} fill={s.color} />)}
            </Pie>
            <Tooltip contentStyle={tipStyle} />
            <Legend wrapperStyle={{ fontSize: 11.5 }} iconType="square" iconSize={9} />
          </PieChart>
        </ResponsiveContainer>
        </Replay>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-8">
          <span className="font-mono text-2xl font-bold text-white">{total}</span>
          <span className="text-[10px] uppercase tracking-widest text-white/40">total</span>
        </div>
      </div>
    </ChartFrame>
  );
}

function ScatterX({ spec, note }: { spec: Extract<ChartSpec, { kind: "scatter" }>; note?: string }) {
  const rows = spec.points.map(p => ({ ...p }));
  return (
    <ChartFrame title="Field map" sub={`X: ${spec.xLabel} · Y: ${spec.yLabel}`} note={note}>
      <Replay>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 10, left: -12, bottom: 4 }}>
          <CartesianGrid stroke={gridStroke} />
          <XAxis dataKey="x" name={spec.xLabel} {...axis} />
          <YAxis dataKey="y" name={spec.yLabel} {...axis} width={46} />
          <Tooltip contentStyle={tipStyle} cursor={{ strokeDasharray: "3 3" }} />
          <Scatter data={rows} animationDuration={1200}>
            {rows.map((p, i) => <Cell key={i} fill={p.color} />)}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      </Replay>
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
            viewport={{ once: false, amount: 0.3 }} transition={{ duration: 1.6, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 10px ${spec.color}80)` }}
          />
          <text x="90" y="82" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="700" fontFamily="var(--font-jetbrains, monospace)">
            <motion.tspan
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: false, amount: 0.3 }}
            >{Math.round(spec.value)}</motion.tspan>
          </text>
        </svg>
        <div className="text-center">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: spec.color }}>{spec.label}</p>
          {spec.sub && <p className="mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-white/50">{spec.sub}</p>}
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
              <div className="mb-1 flex justify-between text-[11.5px]">
                <span className="font-medium text-white/85">{r.label}</span>
                <span className="text-white/35">{laps} laps</span>
              </div>
              <div className="flex h-[26px] w-full gap-[3px]">
                {r.segments.map((s, i) => (
                  <motion.div key={i} title={`${s.compound} · ${s.laps} laps`}
                    initial={{ scaleX: 0, opacity: 0 }} whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.7, delay: 0.1 * i + ri * 0.08 }}
                    className="relative h-full origin-left rounded-[5px]"
                    style={{
                      width: `${(s.laps / maxLaps) * 100}%`,
                      background: `linear-gradient(180deg, ${s.color}e6, ${s.color}99)`,
                      boxShadow: `inset 0 0 0 1px ${s.color}55`,
                    }}>
                    <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold text-black/75">
                      {s.laps >= 8 ? `${s.laps}` : ""}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-1 flex gap-2 text-[9.5px] text-white/40">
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
            <span key={t} className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] text-white/35"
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
                viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.7, delay: 0.3 + i * 0.12 }}
                className="absolute inset-y-0 w-[2px]"
                style={{ left: `${pct(m.at)}%`, background: `${m.color ?? "#B29BFF"}55`, boxShadow: `0 0 8px ${m.color ?? "#B29BFF"}66` }}>
                <span className="absolute -top-0.5 left-1 whitespace-nowrap rounded bg-black/55 px-1 py-px text-[8.5px] font-bold uppercase tracking-wider"
                  style={{ color: m.color ?? "#B29BFF" }}>{m.label}</span>
              </motion.div>
            ))}
          </div>

          {/* lanes */}
          <div className="relative z-[5] flex h-full flex-col justify-center gap-[7px]">
            {spec.rows.map((r, ri) => (
              <motion.div key={r.label} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.3 }} transition={{ duration: 0.5, delay: ri * 0.06 }}
                className="flex items-center">
                <div className="w-[86px] shrink-0 truncate pr-2 text-[10.5px] font-semibold text-white/80">{r.label}</div>
                <div className="relative h-[21px] flex-1 overflow-hidden rounded-[5px] bg-white/[0.035]">
                  {r.segments.map((s, i) => {
                    const w = pct(s.end - s.start);
                    return (
                      <motion.div key={i} title={`${s.label ?? "stint"} · L${s.start}–L${s.end} (${s.end - s.start} laps)`}
                        initial={{ scaleX: 0, opacity: 0 }} whileInView={{ scaleX: 1, opacity: 1 }}
                        viewport={{ once: false, amount: 0.3 }}
                        transition={{ duration: 0.55, delay: 0.12 * i + ri * 0.07, ease: "easeOut" }}
                        className="absolute inset-y-0 origin-left overflow-hidden rounded-[4px]"
                        style={{
                          left: `${pct(s.start)}%`, width: `${w}%`,
                          background: `linear-gradient(180deg, ${s.color}f2, ${s.color}b3)`,
                          boxShadow: `inset 0 0 0 1px ${s.color}66`,
                        }}>
                        {w > 13 && (
                          <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-bold text-black/75">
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
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-white/6 pt-2 text-[9.5px] text-white/45">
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
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">{it.label}</p>
          <p className="mt-1.5 font-mono text-2xl font-bold" style={{ color: it.color || "#fff" }}>{it.value}</p>
          {it.sub && <p className="mt-1 text-[10.5px] leading-snug text-white/45">{it.sub}</p>}
        </motion.div>
      ))}
      <p className="col-span-2 text-[10px] leading-snug text-white/30">{note}</p>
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
