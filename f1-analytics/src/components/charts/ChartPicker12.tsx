"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import {
  BarChart3,
  LayoutGrid,
  Printer,
  Share2,
  Maximize2,
  Minimize2,
  Check,
  Lock,
  Crown,
  X,
  Sparkles,
} from "lucide-react";
import type { ChartSpec } from "@/lib/analytics/types";
import { usePremium } from "@/components/ui/Premium";

export type Chart12Id =
  | "auto"
  | "columns"
  | "pills"
  | "capsules"
  | "matrix"
  | "donut"
  | "pie"
  | "rings"
  | "rose"
  | "trace"
  | "area"
  | "radar"
  | "step";

export interface Chart12Def {
  id: Exclude<Chart12Id, "auto">;
  category: "Bars & Pills" | "Radial & Rings" | "Telemetry & Curves";
  label: string;
  accent: string;
}

// Strict 6-color palette ONLY
export const SIX_COLORS = [
  { name: "Red", hex: "#FF3B30" },
  { name: "Green", hex: "#22C55E" },
  { name: "Yellow", hex: "#FACC15" },
  { name: "Orange", hex: "#F97316" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "White", hex: "#FFFFFF" },
];

export const CHARTS_12: Chart12Def[] = [
  // Category 1: Bars & Pills (4)
  { id: "columns", category: "Bars & Pills", label: "Glowing Columns", accent: "#22C55E" },
  { id: "pills", category: "Bars & Pills", label: "Solid Pill Bars", accent: "#F97316" },
  { id: "capsules", category: "Bars & Pills", label: "Capsule Equalizer", accent: "#3B82F6" },
  { id: "matrix", category: "Bars & Pills", label: "LED Matrix Blocks", accent: "#FACC15" },
  // Category 2: Radial & Rings (4)
  { id: "donut", category: "Radial & Rings", label: "Share Donut", accent: "#22C55E" },
  { id: "pie", category: "Radial & Rings", label: "Solid Pie Wheel", accent: "#FF3B30" },
  { id: "rings", category: "Radial & Rings", label: "Concentric Rings", accent: "#3B82F6" },
  { id: "rose", category: "Radial & Rings", label: "Polar Rose Fan", accent: "#FACC15" },
  // Category 3: Telemetry & Curves (4)
  { id: "trace", category: "Telemetry & Curves", label: "Pit-Wall Trace", accent: "#3B82F6" },
  { id: "area", category: "Telemetry & Curves", label: "Smooth Area Fill", accent: "#22C55E" },
  { id: "radar", category: "Telemetry & Curves", label: "Profile Radar", accent: "#F97316" },
  { id: "step", category: "Telemetry & Curves", label: "Stepped Shift", accent: "#FF3B30" },
];

export interface NormalizedDatum {
  label: string;
  short: string;
  value: number;
  color: string;
}

/** Extract clean numeric items from ANY step ChartSpec so all 12 styles work universally. */
export function extractChartData(spec: ChartSpec, primaryColor: string): NormalizedDatum[] {
  const palette = [primaryColor, "#3B82F6", "#F97316", "#FACC15", "#FF3B30", "#FFFFFF"];
  const pick = (i: number) => palette[i % palette.length];
  const shortOf = (s: string) => (s.length > 10 ? s.slice(0, 9).trim() : s);

  if (spec.kind === "hbar") {
    return spec.items.map((it, i) => ({
      label: it.label,
      short: shortOf(it.label),
      value: Math.max(0.01, Math.abs(Number(it.value.toFixed(2)))),
      color: i === 0 ? primaryColor : pick(i),
    }));
  }
  if (spec.kind === "donut") {
    return spec.slices.map((s, i) => ({
      label: s.label,
      short: shortOf(s.label),
      value: Math.max(0.01, Math.abs(Number(s.value.toFixed(2)))),
      color: i === 0 ? primaryColor : pick(i),
    }));
  }
  if (spec.kind === "line" || spec.kind === "wave" || spec.kind === "bar") {
    return spec.series.map((s, i) => {
      const avg = s.points.reduce((a, b) => a + Math.abs(b), 0) / Math.max(1, s.points.length);
      return {
        label: s.name,
        short: shortOf(s.name),
        value: Math.max(0.01, Number(avg.toFixed(2))),
        color: i === 0 ? primaryColor : pick(i),
      };
    });
  }
  if (spec.kind === "radar") {
    return spec.axes.map((a, i) => ({
      label: a,
      short: shortOf(a),
      value: Math.max(0.01, Number((spec.series[0]?.values[i] ?? 50).toFixed(1))),
      color: i === 0 ? primaryColor : pick(i),
    }));
  }
  if (spec.kind === "scatter") {
    return spec.points.slice(0, 6).map((p, i) => ({
      label: p.label,
      short: shortOf(p.label),
      value: Math.max(0.01, Math.abs(Number(p.y.toFixed(2)))),
      color: i === 0 ? primaryColor : pick(i),
    }));
  }
  if (spec.kind === "gauge") {
    return [
      { label: spec.label, short: "Score", value: spec.value, color: primaryColor },
      { label: "Remaining", short: "Left", value: Math.max(0, spec.max - spec.value), color: "#3B82F6" },
    ];
  }
  if (spec.kind === "stints") {
    return spec.rows.map((r, i) => ({
      label: r.label,
      short: shortOf(r.label),
      value: r.segments.reduce((a, s) => a + s.laps, 0),
      color: i === 0 ? primaryColor : pick(i),
    }));
  }
  return [
    { label: "ANT", short: "ANT", value: 442, color: primaryColor },
    { label: "VER", short: "VER", value: 341, color: "#3B82F6" },
    { label: "RUS", short: "RUS", value: 294, color: "#FFFFFF" },
    { label: "NOR", short: "NOR", value: 284, color: "#F97316" },
  ];
}

const tipStyle = {
  background: "rgba(10,14,20,0.96)",
  border: "1px solid #3B82F6",
  borderRadius: 12,
  color: "#FFFFFF",
  fontSize: 12.5,
};

/** Renders ANY of the 12 stunning custom charts inside a step's 3:2 box. */
export function CustomChart12Renderer({
  chartId,
  data,
  title,
  primaryColor,
}: {
  chartId: Exclude<Chart12Id, "auto">;
  data: NormalizedDatum[];
  title: string;
  primaryColor: string;
}) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const def = CHARTS_12.find(c => c.id === chartId)!;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#070C18]/90 p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: primaryColor }}>
            {def.category}
          </p>
          <h4 className="font-display text-[17px] font-bold text-white">{def.label} — {title}</h4>
        </div>
        <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white/80">
          LIVE CUSTOM
        </span>
      </div>

      <div className="relative min-h-0 flex-1">
        {chartId === "columns" && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 22, right: 12, left: 6, bottom: 4 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="short" stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={12} width={50} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tipStyle} />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={54} isAnimationActive animationDuration={900}>
                {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                <LabelList dataKey="value" position="top" fill="#FFFFFF" fontSize={12} fontWeight={700} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartId === "pills" && (
          <div className="flex h-full flex-col justify-center gap-3 px-1">
            {data.slice(0, 6).map((d, i) => {
              const pct = Math.max(22, Math.round((d.value / maxVal) * 100));
              const darkText = d.color === "#FACC15" || d.color === "#FFFFFF" || d.color === "#22C55E";
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between font-mono text-[12px] font-bold">
                    <span className="text-white/80">{d.label}</span>
                    <span style={{ color: d.color }}>{d.value}</span>
                  </div>
                  <div className="h-8 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.75, delay: i * 0.08, ease: "easeOut" }}
                      className="flex h-full items-center rounded-full px-3.5"
                      style={{ background: d.color }}
                    >
                      <span className={`truncate font-head text-[12px] font-black uppercase ${darkText ? "text-[#070C18]" : "text-white"}`}>
                        {d.short}
                      </span>
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {chartId === "capsules" && (
          <div className="flex h-full items-end justify-around gap-3 px-3 pb-2 pt-4">
            {data.slice(0, 7).map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="font-num text-[12px] font-bold" style={{ color: d.color }}>{d.value}</span>
                <div className="flex h-[75%] w-4 items-end overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(10, Math.round((d.value / maxVal) * 100))}%` }}
                    transition={{ duration: 0.8, delay: i * 0.08 }}
                    className="w-full rounded-full"
                    style={{ background: d.color, boxShadow: `0 0 12px ${d.color}88` }}
                  />
                </div>
                <span className="truncate font-mono text-[11px] font-bold text-white/85">{d.short}</span>
              </div>
            ))}
          </div>
        )}

        {chartId === "matrix" && (
          <div className="flex h-full items-end justify-around gap-3 px-3 pb-2 pt-4">
            {data.slice(0, 6).map((d, i) => {
              const lit = Math.max(1, Math.round((d.value / maxVal) * 10));
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="font-num text-[12px] font-bold" style={{ color: d.color }}>{d.value}</span>
                  <div className="flex w-full max-w-[44px] flex-col-reverse gap-1">
                    {Array.from({ length: 10 }, (_, b) => (
                      <motion.span
                        key={b}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: b < lit ? 1 : 0.14 }}
                        transition={{ delay: i * 0.06 + b * 0.03 }}
                        className="h-2.5 w-full rounded-[3px]"
                        style={{ background: b < lit ? d.color : "#FFFFFF" }}
                      />
                    ))}
                  </div>
                  <span className="truncate font-mono text-[11px] font-bold text-white/85">{d.short}</span>
                </div>
              );
            })}
          </div>
        )}

        {(chartId === "donut" || chartId === "pie") && (
          <div className="relative h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={chartId === "donut" ? "54%" : "0%"}
                  outerRadius="84%"
                  paddingAngle={chartId === "donut" ? 3 : 2}
                  cornerRadius={chartId === "donut" ? 6 : 2}
                  stroke="#070C18"
                  strokeWidth={2}
                  isAnimationActive
                  animationDuration={950}
                >
                  {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={tipStyle} />
              </PieChart>
            </ResponsiveContainer>
            {chartId === "donut" && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-num text-[24px] font-bold text-white">{+total.toFixed(1)}</span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-white/75">total</span>
              </div>
            )}
          </div>
        )}

        {chartId === "rings" && (
          <div className="flex h-full items-center justify-center gap-6">
            <svg viewBox="0 0 220 220" className="h-[220px] w-[220px]">
              {data.slice(0, 4).map((d, i) => {
                const r = 88 - i * 17;
                const C = 2 * Math.PI * r;
                const pct = Math.min(1, d.value / maxVal);
                return (
                  <g key={i}>
                    <circle cx={110} cy={110} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={11} />
                    <motion.circle
                      cx={110}
                      cy={110}
                      r={r}
                      fill="none"
                      stroke={d.color}
                      strokeWidth={11}
                      strokeLinecap="round"
                      strokeDasharray={C}
                      initial={{ strokeDashoffset: C }}
                      animate={{ strokeDashoffset: C * (1 - Math.max(0.1, pct)) }}
                      transition={{ duration: 0.95, delay: i * 0.12 }}
                      transform="rotate(-90 110 110)"
                    />
                  </g>
                );
              })}
            </svg>
            <div className="space-y-1.5">
              {data.slice(0, 4).map((d, i) => (
                <div key={i} className="flex items-center gap-2 font-mono text-[12px] font-bold">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-white">{d.short}</span>
                  <span style={{ color: d.color }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {chartId === "rose" && (() => {
          const items = data.slice(0, 5);
          const cx = 160;
          const cy = 165;
          const span = Math.PI / Math.max(1, items.length);
          return (
            <div className="flex h-full items-center justify-center">
              <svg viewBox="0 0 320 185" className="h-full max-h-[240px] w-full">
                {items.map((d, idx) => {
                  const rad = 36 + (d.value / maxVal) * 96;
                  const a0 = Math.PI + idx * span + 0.03;
                  const a1 = Math.PI + (idx + 1) * span - 0.03;
                  const p = `M ${cx} ${cy} L ${(cx + Math.cos(a0) * rad).toFixed(1)} ${(cy + Math.sin(a0) * rad).toFixed(1)} A ${rad} ${rad} 0 0 1 ${(cx + Math.cos(a1) * rad).toFixed(1)} ${(cy + Math.sin(a1) * rad).toFixed(1)} Z`;
                  return (
                    <motion.path
                      key={idx}
                      d={p}
                      fill={d.color}
                      stroke="#070C18"
                      strokeWidth={2}
                      initial={{ scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.92 }}
                      transition={{ duration: 0.7, delay: idx * 0.09 }}
                      style={{ transformOrigin: `${cx}px ${cy}px` }}
                    />
                  );
                })}
                <circle cx={cx} cy={cy} r={6} fill="#FFFFFF" />
              </svg>
            </div>
          );
        })()}

        {(chartId === "trace" || chartId === "step") && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 18, right: 16, left: 6, bottom: 4 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="short" stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={12} width={50} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tipStyle} />
              <Line
                type={chartId === "step" ? "stepAfter" : "linear"}
                dataKey="value"
                stroke={primaryColor}
                strokeWidth={3}
                isAnimationActive
                animationDuration={1000}
                dot={{ r: 4.5, fill: primaryColor, stroke: "#070C18", strokeWidth: 1.5 }}
                activeDot={{ r: 7, fill: "#FFFFFF", stroke: primaryColor, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {chartId === "area" && (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 18, right: 16, left: 6, bottom: 4 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="short" stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={12} width={50} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tipStyle} />
              <Area
                type="monotone"
                dataKey="value"
                stroke={primaryColor}
                strokeWidth={3}
                fill={primaryColor}
                fillOpacity={0.22}
                isAnimationActive
                animationDuration={1000}
                dot={{ r: 4, fill: primaryColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {chartId === "radar" && (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid stroke="rgba(255,255,255,0.18)" />
              <PolarAngleAxis dataKey="short" tick={{ fill: "#E5E7EB", fontSize: 12 }} />
              <Radar dataKey="value" stroke={primaryColor} strokeWidth={2.5} fill={primaryColor} fillOpacity={0.3} isAnimationActive animationDuration={900} />
              <Tooltip contentStyle={tipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/**
 * Sleek vertical rail placed between EVERY step's 3:2 chart pane and text pane.
 * Opens the full 3×4 (12-chart) categorized picker, 6-color dots, Print PDF & Share.
 * Free users get the warm, polite $4 / $18 upgrade card.
 */
export function StepCatalogueRail({
  activeChart,
  activeColor,
  expanded,
  onToggleExpand,
  onSelectChart,
  onSelectColor,
  stepTitle,
}: {
  activeChart: Chart12Id;
  activeColor: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectChart: (id: Chart12Id) => void;
  onSelectColor: (hex: string) => void;
  stepTitle: string;
}) {
  const { premium, owned } = usePremium();
  const unlocked = premium || owned.length > 0;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showGate, setShowGate] = useState(false);
  const [shared, setShared] = useState(false);

  const requirePaid = (fn: () => void) => {
    if (!unlocked) {
      setShowGate(true);
      setPickerOpen(false);
      return;
    }
    fn();
  };

  const handleShare = async () => {
    requirePaid(async () => {
      const url = typeof window !== "undefined" ? window.location.href : "";
      try {
        if (navigator.share) await navigator.share({ title: stepTitle, url });
        else await navigator.clipboard.writeText(`${stepTitle} — SPEEDRISER ${url}`);
        setShared(true);
        setTimeout(() => setShared(false), 1800);
      } catch {
        /* cancelled */
      }
    });
  };

  const categories: Chart12Def["category"][] = [
    "Bars & Pills",
    "Radial & Rings",
    "Telemetry & Curves",
  ];

  return (
    <div className="relative flex flex-row items-center justify-between gap-2 border-y border-white/10 bg-[#060B15]/95 px-3 py-2.5 lg:flex-col lg:justify-start lg:gap-2.5 lg:border-x lg:border-y-0 lg:px-2 lg:py-4">
      <button
        type="button"
        onClick={() => requirePaid(() => setPickerOpen(o => !o))}
        title={unlocked ? "Choose from 12 Charts" : "12 Charts Catalogue ($4 / $18)"}
        className="flex h-8 w-8 items-center justify-center rounded-xl border transition hover:scale-105"
        style={{
          borderColor: pickerOpen ? "#FACC15" : unlocked ? "#22C55E" : "#FACC1566",
          background: pickerOpen ? "#FACC1522" : "rgba(255,255,255,0.04)",
          color: unlocked ? "#22C55E" : "#FACC15",
        }}
      >
        {unlocked ? <LayoutGrid className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
      </button>

      <button
        type="button"
        onClick={() => requirePaid(() => onSelectChart(activeChart === "auto" ? "columns" : "auto"))}
        title={unlocked ? "Toggle Custom / Default Chart" : "Customize Chart ($4 / $18)"}
        className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-white/85 transition hover:border-[#3B82F6] hover:text-[#3B82F6]"
      >
        <BarChart3 className="h-3.5 w-3.5" />
      </button>

      {/* Expand Chart to 70% View Toggle (Desktop split-screen only — mobile is already 100% full width) */}
      <button
        type="button"
        onClick={() => requirePaid(onToggleExpand)}
        title={
          unlocked
            ? expanded
              ? "Return to 60/40 view"
              : "Expand chart to 70% view"
            : "Expand 70% view ($4 / $18)"
        }
        aria-label={expanded ? "Restore 60/40 view" : "Expand chart to 70% view"}
        className="hidden h-8 w-8 items-center justify-center rounded-xl border transition hover:scale-105 lg:flex"
        style={{
          borderColor: expanded && unlocked ? "#FACC15" : "rgba(255,255,255,0.15)",
          background: expanded && unlocked ? "#FACC1524" : "rgba(255,255,255,0.04)",
          color: expanded && unlocked ? "#FACC15" : "#E5E7EB",
        }}
      >
        {expanded && unlocked ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
      </button>

      <span className="hidden h-px w-6 bg-white/15 lg:block" />

      {/* 6 pure solid color dots — visible on BOTH mobile (horizontal) & desktop (2×3) */}
      <div className="flex flex-row items-center gap-1.5 lg:grid lg:grid-cols-2">
        {SIX_COLORS.map(sw => (
          <button
            key={sw.hex}
            type="button"
            onClick={() => requirePaid(() => onSelectColor(sw.hex))}
            title={sw.name}
            className={`h-3.5 w-3.5 rounded-full border transition hover:scale-125 ${
              unlocked && activeColor === sw.hex ? "scale-125 border-white ring-2 ring-white/40" : "border-white/20"
            }`}
            style={{ background: sw.hex }}
          />
        ))}
      </div>

      <span className="hidden h-px w-6 bg-white/15 lg:block" />

      {/* Print & Share */}
      <div className="flex flex-row gap-1.5 lg:flex-col">
        <button
          type="button"
          onClick={() => requirePaid(() => window.print())}
          title={unlocked ? "Print / Save exact PDF" : "PDF Print ($4 / $18)"}
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-white/85 transition hover:border-[#22C55E] hover:text-[#22C55E]"
        >
          <Printer className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleShare}
          title={unlocked ? (shared ? "Link copied!" : "Share chart") : "Share ($4 / $18)"}
          className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
            shared
              ? "border-[#22C55E] bg-[#22C55E]/20 text-[#22C55E]"
              : "border-white/15 bg-white/[0.04] text-white/85 hover:border-[#3B82F6] hover:text-[#3B82F6]"
          }`}
        >
          {shared ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* 12-Chart Categorized Picker Drawer */}
      <AnimatePresence>
        {pickerOpen && unlocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 6 }}
            className="absolute right-1 top-14 z-40 w-[min(330px,90vw)] rounded-2xl border-2 border-[#22C55E] bg-[#0B1220] p-4 shadow-[0_28px_70px_rgba(0,0,0,0.88)] lg:left-12 lg:right-auto lg:top-2"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase text-[#22C55E]">
                <Sparkles className="h-3.5 w-3.5" /> Pick Any of 12 Charts
              </span>
              <button onClick={() => setPickerOpen(false)} className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {categories.map(cat => (
                <div key={cat}>
                  <p className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white/65">
                    {cat}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CHARTS_12.filter(c => c.category === cat).map(c => {
                      const active = activeChart === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => {
                            onSelectChart(c.id);
                            setPickerOpen(false);
                          }}
                          className="rounded-lg border px-2.5 py-1.5 text-left font-head text-[12px] font-bold transition"
                          style={{
                            borderColor: active ? c.accent : "rgba(255,255,255,0.12)",
                            background: active ? `${c.accent}24` : "rgba(255,255,255,0.03)",
                            color: active ? c.accent : "#FFFFFF",
                          }}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <button
                onClick={() => {
                  onSelectChart("auto");
                  setPickerOpen(false);
                }}
                className="w-full rounded-lg border border-white/15 bg-white/[0.04] py-1.5 font-mono text-[11px] font-bold uppercase text-white/80 hover:text-white"
              >
                Reset to Default Step Chart
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warm, polite $4 / $18 upgrade card for free users */}
      <AnimatePresence>
        {showGate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 6 }}
            className="absolute right-1 top-14 z-40 w-[min(268px,88vw)] rounded-2xl border-2 border-[#FACC15] bg-[#0B1220] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.88)] lg:left-12 lg:right-auto lg:top-2"
          >
            <button onClick={() => setShowGate(false)} className="absolute right-2.5 top-2.5 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FACC15]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FACC15]">
              <Crown className="h-3 w-3" /> 12 Charts Catalogue
            </span>
            <h4 className="mt-2 font-display text-[17px] font-bold text-white">Unlock Full Customization</h4>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/80">
              Kindly choose the <strong className="text-[#F97316]">$4 Single Product</strong> plan or{" "}
              <strong className="text-[#22C55E]">$18/month Pro</strong> plan to unlock all 12 chart styles, color picking, PDF printing, and sharing.
            </p>
            <div className="mt-3.5 flex flex-col gap-2">
              <Link
                href="/premium"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-2 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] hover:brightness-110"
              >
                <Crown className="h-3.5 w-3.5" /> Choose $4 or $18 Plan
              </Link>
              <button
                onClick={() => setShowGate(false)}
                className="rounded-xl border border-white/15 bg-white/[0.03] px-3 py-1.5 font-head text-[12px] font-semibold text-white/75 hover:text-white"
              >
                Continue Exploring
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

