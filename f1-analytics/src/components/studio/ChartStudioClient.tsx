"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import {
  Sparkles,
  Download,
  Copy,
  Check,
  Crown,
  ArrowUpRight,
  SlidersHorizontal,
  BarChart3,
  PieChart as PieIcon,
  Activity,
  Hexagon,
  Layers,
  FileSpreadsheet,
} from "lucide-react";
import {
  DRIVERS,
  TEAMS,
  driverRoundPoints,
  cumulative,
} from "@/lib/f1data";
import { HUBS, PRICE_PER_PRODUCT } from "@/lib/analytics/registry";
import { IMG } from "@/lib/images";
import { SplitHero } from "@/components/ui/SplitHero";

type ChartKind = "bar" | "donut" | "area" | "radar";
type EntityKind = "drivers" | "teams";
type MetricKind = "points" | "share" | "gap";
type ScopeKind = "top5" | "top10" | "all";
type CategoryFilter = "All" | "Championship" | "Comparison" | "Performance";

interface Template {
  id: string;
  category: Exclude<CategoryFilter, "All">;
  name: string;
  desc: string;
  entity: EntityKind;
  chart: ChartKind;
  scope: ScopeKind;
  metric: MetricKind;
  title: string;
  subtitle: string;
  accent: string;
}

const TEMPLATES: Template[] = [
  {
    id: "drivers-top",
    category: "Championship",
    name: "Drivers' Title Board",
    desc: "Compare the top 5, top 10, or full 25-driver standings in one clean graphic.",
    entity: "drivers",
    chart: "bar",
    scope: "top5",
    metric: "points",
    title: "2026 Drivers' Championship — Top 5",
    subtitle: "Official points total across 23 Grands Prix · SPEEDRISER Chart Studio",
    accent: "#27F4D2",
  },
  {
    id: "constructors-share",
    category: "Championship",
    name: "Constructors' Share Donut",
    desc: "See how championship points split across Mercedes, Ferrari, Red Bull & McLaren.",
    entity: "teams",
    chart: "donut",
    scope: "top5",
    metric: "share",
    title: "2026 Constructors' Share — Top 5",
    subtitle: "Percentage of total season points scored · SPEEDRISER Chart Studio",
    accent: "#FFD23F",
  },
  {
    id: "head-to-head",
    category: "Comparison",
    name: "Momentum Curve Builder",
    desc: "Plot round-by-round cumulative curves for the leading championship contenders.",
    entity: "drivers",
    chart: "area",
    scope: "top5",
    metric: "points",
    title: "2026 Title Race Momentum Curve",
    subtitle: "Cumulative progression from Round 1 to Round 23",
    accent: "#4D9FFF",
  },
  {
    id: "driver-radar",
    category: "Performance",
    name: "Points Radar Web",
    desc: "High-impact radar graphic built for Instagram, X, and slide decks.",
    entity: "drivers",
    chart: "radar",
    scope: "top5",
    metric: "points",
    title: "Top 5 Contenders — Dominance Web",
    subtitle: "Normalized points footprint across the 2026 grid",
    accent: "#FF8A3B",
  },
  {
    id: "team-gap",
    category: "Comparison",
    name: "Gap to Leader Board",
    desc: "Measure exact points deficit behind P1 for every constructor.",
    entity: "teams",
    chart: "bar",
    scope: "top10",
    metric: "gap",
    title: "2026 Constructors — Deficit to Mercedes",
    subtitle: "Points behind the championship leader (0 = P1)",
    accent: "#E10600",
  },
  {
    id: "engine-pulse",
    category: "Performance",
    name: "Full Grid Power Spread",
    desc: "Full 11-team points distribution ready to export as SVG or CSV.",
    entity: "teams",
    chart: "bar",
    scope: "all",
    metric: "points",
    title: "2026 Full Grid — 11 Constructors",
    subtitle: "Complete constructor standings · Audi & Cadillac debut era",
    accent: "#FFFFFF",
  },
];

const ACCENTS = [
  { label: "Teal", hex: "#27F4D2" },
  { label: "Gold", hex: "#FFD23F" },
  { label: "Red", hex: "#E10600" },
  { label: "Blue", hex: "#4D9FFF" },
  { label: "Orange", hex: "#FF8A3B" },
  { label: "White", hex: "#FFFFFF" },
];

export default function ChartStudioClient() {
  const params = useSearchParams();
  const initialTemplateId = params.get("template") || "drivers-top";
  const initialTpl = TEMPLATES.find(t => t.id === initialTemplateId) ?? TEMPLATES[0];

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("All");
  const [activeTplId, setActiveTplId] = useState(initialTpl.id);
  const [entity, setEntity] = useState<EntityKind>(initialTpl.entity);
  const [chart, setChart] = useState<ChartKind>(initialTpl.chart);
  const [scope, setScope] = useState<ScopeKind>(initialTpl.scope);
  const [metric, setMetric] = useState<MetricKind>(initialTpl.metric);
  const [title, setTitle] = useState(initialTpl.title);
  const [subtitle, setSubtitle] = useState(initialTpl.subtitle);
  const [accent, setAccent] = useState(initialTpl.accent);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [copied, setCopied] = useState(false);

  const chartBoxRef = useRef<HTMLDivElement>(null);

  function applyTemplate(tpl: Template) {
    setActiveTplId(tpl.id);
    setEntity(tpl.entity);
    setChart(tpl.chart);
    setScope(tpl.scope);
    setMetric(tpl.metric);
    setTitle(tpl.title);
    setSubtitle(tpl.subtitle);
    setAccent(tpl.accent);
  }

  const visibleTemplates = useMemo(
    () =>
      categoryFilter === "All"
        ? TEMPLATES
        : TEMPLATES.filter(t => t.category === categoryFilter),
    [categoryFilter],
  );

  const chartRows = useMemo(() => {
    const raw =
      entity === "drivers"
        ? DRIVERS.map(d => ({ key: d.code, name: d.name, short: d.code, points: d.points, color: d.color }))
        : TEAMS.map(t => ({ key: t.code, name: t.name, short: t.code, points: t.points, color: t.color }));

    const sliced = scope === "top5" ? raw.slice(0, 5) : scope === "top10" ? raw.slice(0, 10) : raw;
    const total = raw.reduce((s, r) => s + r.points, 0) || 1;
    const leader = raw[0]?.points ?? 0;

    return sliced.map(r => {
      const share = Math.round((r.points / total) * 1000) / 10;
      const gap = Math.abs(leader - r.points);
      const value = metric === "points" ? r.points : metric === "share" ? share : gap;
      return { ...r, value, share, gap };
    });
  }, [entity, scope, metric]);

  const areaRows = useMemo(() => {
    const list = (entity === "drivers" ? DRIVERS : []).slice(0, scope === "top5" ? 5 : 4);
    const series =
      entity === "drivers"
        ? list.map(d => ({ code: d.code, color: d.color, pts: cumulative(driverRoundPoints(d.code)) }))
        : TEAMS.slice(0, scope === "top5" ? 5 : 6).map(t => {
            const firstDriver = DRIVERS.find(d => d.code === t.drivers[0]);
            const secondDriver = DRIVERS.find(d => d.code === t.drivers[1]);
            const p1 = firstDriver ? cumulative(driverRoundPoints(firstDriver.code)) : Array(23).fill(0);
            const p2 = secondDriver ? cumulative(driverRoundPoints(secondDriver.code)) : Array(23).fill(0);
            return { code: t.code, color: t.color, pts: p1.map((v, i) => v + (p2[i] ?? 0)) };
          });

    const rows = Array.from({ length: 23 }, (_, i) => {
      const row: Record<string, number | string> = { round: `R${i + 1}` };
      series.forEach(s => {
        row[s.code] = s.pts[i] ?? 0;
      });
      return row;
    });
    return { rows, series };
  }, [entity, scope]);

  function exportCsv() {
    const header = "Code,Name,Points,SharePercent,GapToLeader\n";
    const body = chartRows
      .map(r => `${r.short},"${r.name}",${r.points},${r.share},${r.gap}`)
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speedriser-${activeTplId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportSvg() {
    const svg = chartBoxRef.current?.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const source = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speedriser-${activeTplId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copySummary() {
    const unit = metric === "share" ? "%" : " pts";
    const lines = [
      title,
      subtitle,
      "",
      ...chartRows.map((r, i) => `${i + 1}. ${r.name} (${r.short}): ${r.value}${unit}`),
      "",
      "Built in SPEEDRISER Chart Studio",
    ];
    navigator.clipboard?.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const metricLabel = metric === "points" ? "Points" : metric === "share" ? "Grid Share %" : "Gap to P1";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-2 sm:px-6">
      <SplitHero
        imageSrc={IMG.hubs["cars-garage"]}
        imageAlt="SPEEDRISER Customizable Chart Studio"
        accent="#FFD23F"
        imageBadge={`Custom Studio · $${PRICE_PER_PRODUCT}`}
        imageBadgeColor="#FFD23F"
      >
        <span className="inline-flex w-fit items-center rounded-full border border-[#FFD23F]/45 bg-[#FFD23F]/12 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.2em] text-[#FFD23F]">
          Customizable Product · ${PRICE_PER_PRODUCT}
        </span>
        <h1 className="mt-4 font-display text-[30px] font-black leading-[1.06] tracking-tight text-white sm:text-[38px]">
          SPEEDRISER<br />
          <span className="text-gradient">Chart Studio.</span>
        </h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-white/80">
          Pick any ready-made F1 chart or build your own — switch chart types, Top 5 / Top 10 / Full Grid scope, metrics, titles, and colors, then export clean SVG or CSV in one click.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/premium"
            className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
          >
            <Crown className="h-4 w-4" /> Unlock Studio · ${PRICE_PER_PRODUCT}
          </Link>
          <Link
            href="/standings"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-head text-[12.5px] font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
          >
            Full Standings Atlas <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </SplitHero>

      {/* ================= TEMPLATE PICKER (CATEGORIZED) ================= */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[20px] font-black uppercase tracking-[0.14em] text-white">
              Ready-Made Chart Templates
            </h2>
            <p className="text-[13px] text-white/75">
              Choose a starting template below, then tailor every detail in the live studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Championship", "Comparison", "Performance"] as CategoryFilter[]).map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 font-head text-[12px] font-bold transition ${
                  categoryFilter === cat
                    ? "bg-[#FFD23F] text-[#070C18]"
                    : "border border-white/15 bg-white/[0.03] text-white/80 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTemplates.map(tpl => {
            const active = activeTplId === tpl.id;
            return (
              <button
                key={tpl.id}
                onClick={() => applyTemplate(tpl)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#FFD23F] bg-[#FFD23F]/[0.08]"
                    : "border-white/10 bg-[#0B1220]/85 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[12px] font-bold uppercase tracking-wider"
                    style={{ background: `${tpl.accent}22`, color: tpl.accent }}
                  >
                    {tpl.category}
                  </span>
                  <span className="font-mono text-[12px] font-bold text-white/75">
                    {active ? "ACTIVE" : `$${PRICE_PER_PRODUCT}`}
                  </span>
                </div>
                <p className="mt-2.5 font-display text-[16px] font-black text-white">{tpl.name}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-white/75">{tpl.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================= LIVE 60/40 STUDIO WORKBENCH ================= */}
      <section className="sr-frame mt-8 grid overflow-hidden rounded-3xl bg-[#0B1220]/95 lg:grid-cols-5">
        {/* 60% LIVE CHART CANVAS */}
        <div className="flex flex-col justify-between border-b border-white/10 p-5 sm:p-7 lg:col-span-3 lg:border-b-0 lg:border-r">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                  Live Preview · {entity === "drivers" ? "Drivers" : "Constructors"} · {metricLabel}
                </p>
                <h3 className="mt-1 font-display text-[22px] font-black text-white sm:text-[26px]">
                  {title || "Untitled Chart"}
                </h3>
                <p className="mt-0.5 text-[13px] text-white/75">{subtitle}</p>
              </div>
              <span className="rounded-full border border-[#FFD23F]/45 bg-[#FFD23F]/10 px-3 py-1 font-mono text-[12px] font-bold text-[#FFD23F]">
                STUDIO · ${PRICE_PER_PRODUCT}
              </span>
            </div>

            <div ref={chartBoxRef} className="mt-6 h-[340px] w-full rounded-2xl border border-white/10 bg-[#070C18]/80 p-3">
              <ResponsiveContainer width="100%" height="100%">
                {chart === "bar" ? (
                  <BarChart data={chartRows} margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
                    {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />}
                    <XAxis dataKey="short" tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <YAxis tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,14,0.96)",
                        border: `1px solid ${accent}`,
                        borderRadius: 12,
                        color: "#F5F5F7",
                        fontSize: 12.5,
                      }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} animationDuration={700}>
                      {chartRows.map(entry => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                      {showLabels && <LabelList dataKey="value" position="top" fill="#FFFFFF" fontSize={12} />}
                    </Bar>
                  </BarChart>
                ) : chart === "donut" ? (
                  <PieChart>
                    <Pie
                      data={chartRows.filter(r => r.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="54%"
                      outerRadius="82%"
                      paddingAngle={3}
                      stroke="#070C18"
                      strokeWidth={2}
                      label={showLabels ? (entry: { short?: string; value?: number }) => `${entry.short}: ${entry.value}${metric === "share" ? "%" : ""}` : false}
                    >
                      {chartRows
                        .filter(r => r.value > 0)
                        .map(entry => (
                          <Cell key={entry.key} fill={entry.color} />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,14,0.96)",
                        border: `1px solid ${accent}`,
                        borderRadius: 12,
                        color: "#F5F5F7",
                        fontSize: 12.5,
                      }}
                    />
                  </PieChart>
                ) : chart === "radar" ? (
                  <RadarChart data={chartRows}>
                    <PolarGrid stroke="rgba(255,255,255,0.16)" />
                    <PolarAngleAxis dataKey="short" tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <PolarRadiusAxis tick={{ fill: "#94A3B8", fontSize: 11 }} />
                    <Radar
                      dataKey="value"
                      stroke={accent}
                      strokeWidth={2.5}
                      fill={accent}
                      fillOpacity={0.32}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,14,0.96)",
                        border: `1px solid ${accent}`,
                        borderRadius: 12,
                        color: "#F5F5F7",
                        fontSize: 12.5,
                      }}
                    />
                  </RadarChart>
                ) : (
                  <AreaChart data={areaRows.rows} margin={{ top: 14, right: 12, left: -12, bottom: 4 }}>
                    {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />}
                    <XAxis dataKey="round" tick={{ fill: "#E5E7EB", fontSize: 12 }} interval={3} />
                    <YAxis tick={{ fill: "#E5E7EB", fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,14,0.96)",
                        border: `1px solid ${accent}`,
                        borderRadius: 12,
                        color: "#F5F5F7",
                        fontSize: 12.5,
                      }}
                    />
                    {areaRows.series.map(s => (
                      <Area
                        key={s.code}
                        type="monotone"
                        dataKey={s.code}
                        stroke={s.color}
                        strokeWidth={2.5}
                        fill={s.color}
                        fillOpacity={0.12}
                      />
                    ))}
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Export Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={exportSvg}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 font-head text-[12px] font-bold text-white transition hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5 text-[#27F4D2]" /> Export SVG
              </button>
              <button
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 font-head text-[12px] font-bold text-white transition hover:bg-white/10"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#FFD23F]" /> Export CSV
              </button>
              <button
                onClick={copySummary}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 font-head text-[12px] font-bold text-white transition hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#27F4D2]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Summary"}
              </button>
            </div>
            <Link
              href="/premium"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-4 py-2 font-head text-[12px] font-black text-[#070C18] transition hover:brightness-110"
            >
              <Sparkles className="h-3.5 w-3.5" /> Own This Pack · ${PRICE_PER_PRODUCT}
            </Link>
          </div>
        </div>

        {/* 40% CUSTOMIZER PANEL */}
        <div className="space-y-4 bg-[#070C18]/75 p-5 sm:p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#FFD23F]" />
            <h4 className="font-display text-[15px] font-black uppercase tracking-[0.16em] text-white">
              Customize Controls
            </h4>
          </div>

          {/* Dataset */}
          <div>
            <p className="mb-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Dataset</p>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: "drivers" as EntityKind, label: "Drivers (25)" },
                { id: "teams" as EntityKind, label: "Constructors (11)" },
              ]).map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setEntity(opt.id)}
                  className={`rounded-xl px-3 py-2 font-head text-[12.5px] font-bold transition ${
                    entity === opt.id ? "bg-white text-[#070C18]" : "border border-white/15 bg-white/[0.03] text-white/80 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Chart Type */}
          <div>
            <p className="mb-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Chart Style</p>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: "bar" as ChartKind, label: "Bar", icon: BarChart3 },
                { id: "donut" as ChartKind, label: "Donut", icon: PieIcon },
                { id: "area" as ChartKind, label: "Momentum", icon: Activity },
                { id: "radar" as ChartKind, label: "Radar", icon: Hexagon },
              ]).map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setChart(opt.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 font-head text-[12.5px] font-bold transition ${
                    chart === opt.id ? "text-[#070C18]" : "border border-white/15 bg-white/[0.03] text-white/80 hover:text-white"
                  }`}
                  style={chart === opt.id ? { background: accent } : undefined}
                >
                  <opt.icon className="h-3.5 w-3.5" /> {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scope & Metric */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Scope</p>
              <select
                value={scope}
                onChange={e => setScope(e.target.value as ScopeKind)}
                className="w-full rounded-xl border border-white/15 bg-[#101014] px-3 py-2 font-head text-[12.5px] font-bold text-white focus:border-[#FFD23F] focus:outline-none"
              >
                <option value="top5">Top 5</option>
                <option value="top10">Top 10</option>
                <option value="all">Full Grid</option>
              </select>
            </div>
            <div>
              <p className="mb-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Metric</p>
              <select
                value={metric}
                onChange={e => setMetric(e.target.value as MetricKind)}
                className="w-full rounded-xl border border-white/15 bg-[#101014] px-3 py-2 font-head text-[12.5px] font-bold text-white focus:border-[#FFD23F] focus:outline-none"
              >
                <option value="points">Total Points</option>
                <option value="share">Grid Share %</option>
                <option value="gap">Gap to P1</option>
              </select>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="space-y-2.5">
            <div>
              <p className="mb-1 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Chart Title</p>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#101014] px-3 py-2 text-[13px] text-white focus:border-[#27F4D2] focus:outline-none"
              />
            </div>
            <div>
              <p className="mb-1 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Subtitle</p>
              <input
                type="text"
                value={subtitle}
                onChange={e => setSubtitle(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#101014] px-3 py-2 text-[13px] text-white focus:border-[#27F4D2] focus:outline-none"
              />
            </div>
          </div>

          {/* Accent & Toggles */}
          <div>
            <p className="mb-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white/75">Accent Color</p>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map(a => (
                <button
                  key={a.hex}
                  onClick={() => setAccent(a.hex)}
                  aria-label={a.label}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    accent === a.hex ? "scale-110 border-white" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ background: a.hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-white/10 pt-3 text-[12.5px] font-bold text-white/85">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} className="accent-[#27F4D2]" />
              Show Grid
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={showLabels} onChange={e => setShowLabels(e.target.checked)} className="accent-[#FFD23F]" />
              Value Labels
            </label>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIZED PRODUCT DIRECTORY ================= */}
      <section className="mt-14">
        <div className="flex items-center gap-3">
          <Layers className="h-5 w-5 text-[#27F4D2]" />
          <h2 className="font-display text-[20px] font-black uppercase tracking-[0.14em] text-white">
            Riser&apos;s Analytics · Product Catalog
          </h2>
          <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          <span className="font-mono text-[12px] font-bold text-[#FFD23F]">
            ${PRICE_PER_PRODUCT} EACH · $18/MO ALL
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {HUBS.map(hub => (
            <motion.div
              key={hub.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-white/10 bg-[#0B1220]/90 p-5"
              style={{ borderTop: `3px solid ${hub.accent}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-[17px] font-black" style={{ color: hub.accent }}>{hub.name}</h3>
                <Link
                  href={`/${hub.slug}`}
                  className="font-mono text-[12px] font-bold hover:underline"
                  style={{ color: hub.accent }}
                >
                  Hub ↗
                </Link>
              </div>
              <div className="mt-3 space-y-2">
                {hub.products.map(p => (
                  <Link
                    key={p.id}
                    href={`/analytics/${p.id}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-[13px] transition hover:border-white/25 hover:bg-white/[0.06]"
                  >
                    <span className="truncate font-head font-bold text-white/90 group-hover:text-white">
                      {p.name}
                    </span>
                    <span className="shrink-0 font-mono text-[12px] font-bold text-[#FFD23F]">
                      ${PRICE_PER_PRODUCT}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Custom Studio Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col justify-between rounded-2xl border border-[#FFD23F]/45 bg-[#FFD23F]/[0.06] p-5"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD23F]/15 px-2.5 py-0.5 font-mono text-[12px] font-bold text-[#FFD23F]">
                <Sparkles className="h-3.5 w-3.5" /> NEW · BUILD YOUR OWN
              </span>
              <h3 className="mt-2 font-display text-[18px] font-black text-white">Chart Studio Pack</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/80">
                Customize any ready-made chart or build your own driver/constructor visual with custom titles, scopes, palettes, and SVG/CSV export.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/standings"
                className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/5 px-3 py-2 font-head text-[12px] font-bold text-white transition hover:bg-white/10"
              >
                Standings Atlas ↗
              </Link>
              <Link
                href="/premium"
                className="inline-flex items-center gap-1 rounded-xl bg-[#FFD23F] px-3 py-2 font-head text-[12px] font-black text-[#070C18] transition hover:brightness-110"
              >
                Unlock · ${PRICE_PER_PRODUCT}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

