"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Crown,
  Printer,
  Sparkles,
  ArrowUpRight,
  Lock,
  Layers,
  Check,
} from "lucide-react";
import { DRIVERS, TEAMS, YOUNGEST_CHAMPS, driverRoundPoints, cumulative } from "@/lib/f1data";
import { IMG } from "@/lib/images";
import { SplitHero } from "@/components/ui/SplitHero";
import { usePremium } from "@/components/ui/Premium";
import {
  ConcentricRingsChart,
  RoseFanChart,
  CapsuleEqualizerChart,
  DotMatrixEqualizerChart,
} from "@/components/charts/InfographicSuite";
import { PillProgressBars } from "@/components/charts/PillProgressBars";
import { SectionDial } from "@/components/charts/SectionDial";

type CatFilter = "All" | "Radial & Rings" | "Bars & Pills" | "Telemetry & Curves";

interface CatalogueEntry {
  id: string;
  category: Exclude<CatFilter, "All">;
  title: string;
  accent: string;
  desc: string;
  span?: "full" | "half";
  render: () => React.ReactNode;
}

function LiveDonutShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useSpring(useTransform(scrollYProgress, [0, 1], [-120, 180]), {
    stiffness: 120,
    damping: 24,
  });
  const palette = ["#22C55E", "#FF3B30", "#3B82F6", "#F97316", "#FACC15"];
  const data = TEAMS.slice(0, 5).map((t, i) => ({
    name: t.name,
    code: t.code,
    value: t.points,
    color: palette[i],
  }));

  return (
    <div ref={ref} className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#22C55E]">
          Rotating Share Donut
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Top 5 Constructors Wheel
        </h3>
        <p className="text-[12.5px] text-white/75">
          Scroll-spinning share donut ready for slide decks &amp; exact PDF print.
        </p>
      </div>
      <div className="relative my-3 h-[230px]">
        <motion.div style={{ rotate }} className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="56%"
                outerRadius="86%"
                paddingAngle={3}
                cornerRadius={7}
                stroke="#0B1220"
                strokeWidth={2}
              >
                {data.map(d => (
                  <Cell key={d.code} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "rgba(10,14,20,0.96)",
                  border: "1px solid #3B82F6",
                  borderRadius: 12,
                  color: "#FFFFFF",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-num text-[26px] font-bold text-white">736</span>
          <span className="font-mono text-[12px] font-bold text-[#22C55E]">MER P1</span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {data.map(d => (
          <span
            key={d.code}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[12px] font-bold text-white"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
            {d.code}
          </span>
        ))}
      </div>
    </div>
  );
}

function TelemetryLineShowcase() {
  const palette = [
    { code: "ANT", color: "#22C55E" },
    { code: "VER", color: "#3B82F6" },
    { code: "RUS", color: "#FFFFFF" },
    { code: "NOR", color: "#F97316" },
  ];
  const rows = useMemo(() => {
    const curves = palette.map(p => ({ ...p, pts: cumulative(driverRoundPoints(p.code)) }));
    return Array.from({ length: 23 }, (_, i) => {
      const r: Record<string, number | string> = { x: `R${i + 1}` };
      curves.forEach(c => {
        r[c.code] = c.pts[i] ?? 0;
      });
      return r;
    });
  }, []);

  return (
    <div className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#3B82F6]">
          Pit-Wall Telemetry Trace
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          23-Round Cumulative Pace
        </h3>
        <p className="text-[12.5px] text-white/75">
          Sharp multi-series trace lines in pure solid team colors.
        </p>
      </div>
      <div className="mt-4 h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,0.16)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="x" stroke="#CBD5E1" fontSize={12} interval={3} />
            <YAxis stroke="#CBD5E1" fontSize={12} />
            <Tooltip
              contentStyle={{
                background: "rgba(10,14,20,0.96)",
                border: "1px solid #3B82F6",
                borderRadius: 12,
                color: "#FFFFFF",
              }}
            />
            {palette.map(p => (
              <Line key={p.code} type="linear" dataKey={p.code} stroke={p.color} strokeWidth={2.8} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RadialDialsShowcase() {
  const dials = [
    { label: "Mercedes", val: "736", pct: 0.96, color: "#22C55E" },
    { label: "Ferrari", val: "545", pct: 0.74, color: "#FF3B30" },
    { label: "Red Bull", val: "485", pct: 0.66, color: "#3B82F6" },
    { label: "McLaren", val: "484", pct: 0.65, color: "#F97316" },
    { label: "Racing Bulls", val: "116", pct: 0.34, color: "#FACC15" },
    { label: "Grid Total", val: "2,539", pct: 1, color: "#FFFFFF" },
  ];

  return (
    <div className="sr-frame flex h-full flex-col justify-between rounded-3xl bg-[#0B1220]/95 p-5 sm:p-6">
      <div>
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FACC15]">
          Radial Tick Dials
        </p>
        <h3 className="mt-1 font-display text-[20px] font-bold text-white">
          Micro Dashboard Gauges
        </h3>
        <p className="text-[12.5px] text-white/75">
          Scroll-rotating miniature gauges you can pair with any heading or KPI.
        </p>
      </div>
      <div className="my-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {dials.map(d => (
          <div
            key={d.label}
            className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-4 text-center"
          >
            <SectionDial color={d.color} pct={d.pct} size={56} />
            <span className="font-num text-[18px] font-bold" style={{ color: d.color }}>
              {d.val}
            </span>
            <span className="font-head text-[12px] font-bold text-white/80">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const CATALOGUE: CatalogueEntry[] = [
  {
    id: "concentric",
    category: "Radial & Rings",
    title: "Concentric Title Rings",
    accent: "#22C55E",
    desc: "Multi-layer activity rings that fill & spin with scroll depth.",
    render: () => <ConcentricRingsChart />,
  },
  {
    id: "rose",
    category: "Radial & Rings",
    title: "Polar Rose Fan",
    accent: "#FACC15",
    desc: "Nightingale half-wheel wedges scaling directly with constructor points.",
    render: () => <RoseFanChart />,
  },
  {
    id: "donut",
    category: "Radial & Rings",
    title: "Rotating Share Donut",
    accent: "#22C55E",
    desc: "Continuous scroll-linked constructor share wheel.",
    render: () => <LiveDonutShowcase />,
  },
  {
    id: "dials",
    category: "Radial & Rings",
    title: "Radial Tick Dials",
    accent: "#FACC15",
    desc: "Compact 18-tick radial gauges for headings & executive KPI cards.",
    render: () => <RadialDialsShowcase />,
  },
  {
    id: "capsules",
    category: "Bars & Pills",
    title: "Capsule Level Equalizer",
    accent: "#3B82F6",
    desc: "Sleek vertical glowing pills inside dark tracks.",
    render: () => <CapsuleEqualizerChart />,
  },
  {
    id: "matrix",
    category: "Bars & Pills",
    title: "Telemetry LED Matrix",
    accent: "#F97316",
    desc: "10-band illuminated block columns showing constructor power.",
    render: () => <DotMatrixEqualizerChart />,
  },
  {
    id: "pills",
    category: "Bars & Pills",
    title: "Thick Solid Pill Bars",
    accent: "#FF3B30",
    desc: "Full-width rounded pills with embedded driver names & scroll fill.",
    span: "full",
    render: () => (
      <div className="sr-frame rounded-3xl bg-[#0B1220]/95 p-6">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FF3B30]">
          Thick Solid Pill Bars
        </p>
        <h3 className="mt-1 font-display text-[22px] font-bold text-white">
          Youngest Champions — Print-Ready Pill Format
        </h3>
        <PillProgressBars
          items={YOUNGEST_CHAMPS.map((c, i) => ({
            rank: i + 1,
            label: c.name,
            meta: `${c.year} · ${c.team}`,
            valueText: c.age,
            badgeText: ["NEW RECORD", "+3y 65d", "+3y 232d", "+3y 354d", "+4y 5d"][i] ?? "",
            pct: [100, 74, 70, 62, 60][i] ?? 55,
            color: ["#22C55E", "#3B82F6", "#FF3B30", "#FACC15", "#F97316"][i] ?? "#FFFFFF",
          }))}
        />
      </div>
    ),
  },
  {
    id: "telemetry",
    category: "Telemetry & Curves",
    title: "Pit-Wall Telemetry Trace",
    accent: "#3B82F6",
    desc: "Sharp multi-series 23-round trace lines built for exact PDF reports.",
    span: "full",
    render: () => <TelemetryLineShowcase />,
  },
];

export default function ChartsCatalogueClient() {
  const { premium, owned } = usePremium();
  const canUsePdf = premium || owned.length > 0;
  const [filter, setFilter] = useState<CatFilter>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>(CATALOGUE.map(c => c.id));

  const visible = useMemo(
    () => (filter === "All" ? CATALOGUE : CATALOGUE.filter(c => c.category === filter)),
    [filter],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-2 sm:px-6">
      <div className="print:hidden">
        <SplitHero
          imageSrc={IMG.hubs["data-lab"]}
          imageAlt="SPEEDRISER Pro Charts Catalogue"
          accent="#3B82F6"
          imageBadge="$4 & $18 Pick 6 · EXACT PDF PRINT"
          imageBadgeColor="#FACC15"
        >
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FACC15]/50 bg-[#FACC15]/12 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.2em] text-[#FACC15]">
            <Crown className="h-3.5 w-3.5" /> $4 Plan &amp; $18 Pick 6 Pro
          </span>
          <h1 className="mt-4 font-display text-[30px] font-bold leading-[1.08] tracking-tight text-white sm:text-[40px]">
            The Charts<br />
            <span className="text-[#22C55E]">Catalogue.</span>
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-white/80">
            Browse every signature SPEEDRISER graphic — concentric rings, polar rose fans, glowing capsules, LED telemetry blocks, thick pill bars, radial tick dials, and rotating donuts. Unlocked for <strong className="text-white">$4 single-product</strong> and <strong className="text-white">$18 Pick 6 Pro</strong> members (locked for free users) to print &amp; save in this exact PDF layout.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {canUsePdf ? (
              <button
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-5 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
              >
                <Printer className="h-4 w-4" /> Print / Save Exact PDF ({selectedIds.length})
              </button>
            ) : (
              <Link
                href="/premium"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
              >
                <Crown className="h-4 w-4" /> Unlock ($4 or $18 Pick 6)
              </Link>
            )}
            <Link
              href="/chart-studio"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-head text-[12.5px] font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
            >
              <Sparkles className="h-4 w-4 text-[#F97316]" /> Customize ($4) <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </SplitHero>
      </div>

      {/* Category Filter + PDF Bar */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <SectionDial color="#3B82F6" pct={0.85} />
          {(["All", "Radial & Rings", "Bars & Pills", "Telemetry & Curves"] as CatFilter[]).map(cat => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`relative rounded-full px-4 py-1.5 font-head text-[12.5px] font-bold transition ${
                  active ? "text-[#070C18]" : "border border-white/15 bg-white/[0.03] text-white/80 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalogue-cat-pill"
                    className="absolute inset-0 rounded-full bg-[#FACC15]"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={canUsePdf ? handlePrintPdf : undefined}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-head text-[12.5px] font-bold transition ${
            canUsePdf
              ? "bg-[#22C55E] text-[#070C18] hover:brightness-110"
              : "cursor-default border border-[#FACC15]/45 bg-[#FACC15]/10 text-[#FACC15]"
          }`}
        >
          {canUsePdf ? <Printer className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          {canUsePdf ? `Print Selected as PDF (${selectedIds.length})` : "PDF Print · $4 & $18 Pick 6 Only"}
        </button>
      </section>

      {/* Print-Only Brand Header */}
      <div className="hidden print:mb-6 print:block print:border-b print:border-white/20 print:pb-3">
        <p className="font-display text-2xl font-bold text-white">SPEEDRISER — Pro Charts Catalogue</p>
        <p className="font-mono text-xs text-white/75">
          2026 Official Formula 1 Dataset · Exact Visual Format Export
        </p>
      </div>

      {/* Catalogue Grid */}
      <section className="mt-6 grid gap-5 md:grid-cols-2">
        {visible.map(entry => {
          const picked = selectedIds.includes(entry.id);
          return (
            <div
              key={entry.id}
              className={`relative flex flex-col gap-2 ${entry.span === "full" ? "md:col-span-2" : ""} ${
                !picked ? "print:hidden" : ""
              }`}
            >
              <div className="flex items-center justify-between px-1 print:hidden">
                <span className="inline-flex items-center gap-2 font-head text-[13px] font-bold" style={{ color: entry.accent }}>
                  <Layers className="h-3.5 w-3.5" /> {entry.title}
                </span>
                <button
                  onClick={() => toggleSelect(entry.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[12px] font-bold transition ${
                    picked
                      ? "bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40"
                      : "bg-white/5 text-white/60 border border-white/15"
                  }`}
                >
                  {picked && <Check className="h-3 w-3" />}
                  {picked ? "Included in PDF" : "Excluded"}
                </button>
              </div>
              {entry.render()}
            </div>
          );
        })}
      </section>

      {/* Pro Upgrade Banner (hidden in PDF) */}
      <section className="sr-frame mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#0B1220]/95 p-6 print:hidden">
        <div>
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-[#FACC15]">
            Export In This Exact Format
          </p>
          <h2 className="mt-1 font-display text-[22px] font-bold text-white">
            Unlock All 8 Chart Styles + Exact PDF Printing
          </h2>
          <p className="mt-1 text-[13px] text-white/75">
            Available on both the <strong className="text-white">$4 single-product plan</strong> and the <strong className="text-white">$18 Pick 6 Pro plan</strong> — locked for free users.
          </p>
        </div>
        <Link
          href="/premium"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-6 py-3 font-head text-[13px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
        >
          <Crown className="h-4 w-4" /> View Plans ($4 / $18)
        </Link>
      </section>
    </div>
  );
}
