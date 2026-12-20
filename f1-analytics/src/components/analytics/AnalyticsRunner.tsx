"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown, Download, Sparkles, Trophy, Check, ChevronRight, Flag, Lock, Crosshair,
} from "lucide-react";
import { DRIVERS, ROUNDS, TEAMS, COMPOUND_COLORS, getDriver, getTeam } from "@/lib/f1data";
import { BADGE_COLORS, DATA_STATUS_META, type AnalyticsConfig, type DataStatus, type Selection, type VerdictDef } from "@/lib/analytics/types";
import { ChartRender } from "./Charts";
import {
  StepCatalogueRail,
  CustomChart12Renderer,
  extractChartData,
  type Chart12Id,
} from "@/components/charts/ChartPicker12";
import { PremiumGate, usePremium } from "@/components/ui/Premium";
import { useAssistant } from "@/components/ui/Assistant";
import { DataTrust } from "@/components/ui/DataTrust";

// ---------------- Chooser ----------------
function Pill({ active, color, onClick, children }: { active: boolean; color?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-all duration-200 ${active ? "text-[#0A0D12] border-transparent" : "border-white/12 text-white/65 hover:border-white/30 hover:text-white"
        }`}
      style={active ? { background: color || "#E10600", boxShadow: `0 0 16px ${color || "#E10600"}66` } : undefined}>
      {children}
    </button>
  );
}

function Chooser({ config, sel, setSel }: { config: AnalyticsConfig; sel: Selection; setSel: (s: Selection) => void }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0E131B]/85 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E10600] text-[12px] font-bold text-white">1</span>
        <p className="font-display text-[12px] font-semibold uppercase tracking-[0.22em] text-white/80">Customize your analysis</p>
        <span className="ml-auto hidden text-[12px] text-white/75 sm:block">outcomes recalculate live</span>
      </div>
      <div className="space-y-4">
        {config.choosers.map(ch => {
          const current = sel[ch.key];
          const values = current === undefined ? [] : Array.isArray(current) ? current : [current as string];
          const toggle = (v: string) => {
            if (ch.multiple) {
              let next = values.includes(v) ? values.filter(x => x !== v) : [...values, v];
              if (ch.max && next.length > ch.max) next = next.slice(next.length - ch.max);
              setSel({ ...sel, [ch.key]: next });
            } else setSel({ ...sel, [ch.key]: v });
          };
          return (
            <div key={ch.key}>
              <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.18em] text-white/80">
                {ch.label} {ch.multiple && <span className="text-white/75">· pick up to {ch.max}</span>}
              </p>
              {ch.kind === "race" ? (
                <div className="relative inline-block">
                  <select value={values[0] ?? ""} onChange={e => toggle(e.target.value)}
                    className="appearance-none rounded-xl border border-white/12 bg-[#151C27] py-2 pl-3 pr-9 text-[13px] text-white/90 outline-none transition hover:border-white/25 focus:border-[#E10600]">
                    {ROUNDS.map(r => <option key={r.id} value={r.id} className="bg-[#151C27]">{r.flag} {r.name} — {r.venue}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {ch.kind === "drivers" && DRIVERS.slice(0, 20).map(d => (
                    <Pill key={d.code} active={values.includes(d.code)} color={d.color} onClick={() => toggle(d.code)}>{d.code}</Pill>
                  ))}
                  {(ch.kind === "teams" || ch.kind === "cars") && TEAMS.map(t => (
                    <Pill key={t.code} active={values.includes(t.code)} color={t.color} onClick={() => toggle(t.code)}>{t.code}</Pill>
                  ))}
                  {ch.kind === "compound" && Object.keys(COMPOUND_COLORS).map(c => (
                    <Pill key={c} active={values.includes(c)} color={COMPOUND_COLORS[c]} onClick={() => toggle(c)}>{c}</Pill>
                  ))}
                  {ch.kind === "condition" && ["Dry", "Mixed", "Wet"].map(c => (
                    <Pill key={c} active={values.includes(c)} color="#8BFF6B" onClick={() => toggle(c)}>{c}</Pill>
                  ))}
                </div>
              )}
              {ch.hint && <p className="mt-1.5 text-[12px] text-white/75">{ch.hint}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Step ----------------
function StepSection({ i, step }: { i: number; step: NonNullable<ReturnType<AnalyticsConfig["compute"]>>["steps"][number] }) {
  const stepAccent = ["#FF3B30", "#22C55E", "#FACC15", "#F97316", "#3B82F6", "#FFFFFF"][(i - 1) % 6];
  const [selectedChart, setSelectedChart] = useState<Chart12Id>("auto");
  const [selectedColor, setSelectedColor] = useState<string>(stepAccent);
  const [expanded, setExpanded] = useState(false);
  const normalizedData = useMemo(
    () => extractChartData(step.chart, selectedColor),
    [step.chart, selectedColor],
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6, ease: "easeOut" }}
      id={`step-${i}`} className="scroll-mt-24">
      {/* step header */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-[13px] font-bold text-[#070C18]" style={{ background: stepAccent }}>{i}</span>
        <div>
          {step.eyebrow && <p className="text-[12px] font-semibold uppercase tracking-[0.24em]" style={{ color: stepAccent }}>{step.eyebrow}</p>}
          <h3 className="font-display text-lg font-bold text-white sm:text-xl">{step.title}</h3>
        </div>
        {step.readout && (
          <span className="ml-auto rounded-full border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-1 font-mono text-[12px] font-semibold text-[#22C55E]">
            {step.readout}
          </span>
        )}
      </div>

      {/* Rulebook #3: ONE unified .sr-frame container · Chart (60% or 70% expanded) | 12-Chart Rail | Text Pane */}
      <div className="sr-frame rounded-3xl bg-[#0B1220]/95">
        <div
          className={`grid items-stretch gap-0 transition-all duration-300 ${
            expanded
              ? "lg:grid-cols-[minmax(0,7fr)_56px_minmax(0,3fr)]"
              : "lg:grid-cols-[minmax(0,3fr)_56px_minmax(0,2fr)]"
          }`}
        >
          {/* LEFT 60% (or 70% expanded): tight edge-hugging chart pane keeping crisp inner border */}
          <div className="flex flex-col bg-[#0A101B] p-1.5 sm:p-2 lg:rounded-l-3xl">
            <div className={`h-full w-full flex-1 ${expanded ? "min-h-[440px] lg:min-h-[500px]" : "min-h-[380px] lg:min-h-[450px]"}`}>
              {selectedChart === "auto" ? (
                <ChartRender spec={step.chart} />
              ) : (
                <CustomChart12Renderer
                  chartId={selectedChart}
                  data={normalizedData}
                  title={step.title}
                  primaryColor={selectedColor}
                />
              )}
            </div>
          </div>

          {/* MIDDLE: 12-Chart Categorized Rail + 70% Expand + 6 Colors + Print PDF + Share */}
          <StepCatalogueRail
            activeChart={selectedChart}
            activeColor={selectedColor}
            expanded={expanded}
            onToggleExpand={() => setExpanded(e => !e)}
            onSelectChart={setSelectedChart}
            onSelectColor={setSelectedColor}
            stepTitle={step.title}
          />

          {/* RIGHT 40%: scrollable text pane with proper colored heading + vivid filler boxes */}
          <div className="nice-scroll flex h-full max-h-[520px] flex-col justify-between gap-4 overflow-y-auto bg-[#070C18]/85 p-5 sm:p-6 lg:rounded-r-3xl">
            <div className="space-y-3">
              <div className="border-b border-white/10 pb-2.5">
                <span
                  className="inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 font-mono text-[12px] font-bold uppercase tracking-[0.18em]"
                  style={{
                    borderColor: `${["#FF3B30", "#22C55E", "#FACC15", "#F97316", "#3B82F6", "#FFFFFF"][(i - 1) % 6]}66`,
                    color: ["#FF3B30", "#22C55E", "#FACC15", "#F97316", "#3B82F6", "#FFFFFF"][(i - 1) % 6],
                    background: `${["#FF3B30", "#22C55E", "#FACC15", "#F97316", "#3B82F6", "#FFFFFF"][(i - 1) % 6]}14`,
                  }}
                >
                  Step {String(i).padStart(2, "0")} · {step.title}
                </span>
                <h4
                  className="mt-2 font-display text-[19px] font-bold leading-tight"
                  style={{
                    color: ["#FF3B30", "#22C55E", "#FACC15", "#F97316", "#3B82F6", "#FFFFFF"][(i - 1) % 6],
                  }}
                >
                  What This Graph Tells Us
                </h4>
              </div>
              <p className="font-display text-[18px] font-bold leading-snug text-white">{step.headline}</p>
              {step.body.map((p, j) => (
                <p key={j} className="text-[15.5px] leading-relaxed text-white/90">{p}</p>
              ))}
            </div>

            {/* Colored filler blocks so the text pane is ALWAYS rich, balanced, and purposeful */}
            <div className="mt-auto space-y-2.5 pt-2">
              {step.readout && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#22C55E]/45 bg-[#22C55E]/10 px-4 py-2.5">
                  <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-[#22C55E]">
                    Key Readout
                  </span>
                  <span className="font-num text-[16px] font-bold text-[#22C55E]">{step.readout}</span>
                </div>
              )}

              <div className="rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/[0.08] px-4 py-2.5">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-[#3B82F6]">
                  How To Read This View
                </p>
                <p className="mt-1 text-[13.5px] leading-snug text-white/90">
                  Hover any bar, line, or slice on the left to inspect exact figures — values recalculate live when you change your selection above.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#FACC15]/40 bg-[#FACC15]/[0.08] px-3 py-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FACC15]">Chart Mode</p>
                  <p className="mt-0.5 font-head text-[13px] font-bold uppercase text-white">{step.chart.kind}</p>
                </div>
                <div className="rounded-xl border border-[#F97316]/40 bg-[#F97316]/[0.08] px-3 py-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#F97316]">Run Stage</p>
                  <p className="mt-0.5 font-head text-[13px] font-bold text-white">Stage {i} of 6</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

// ---------------- Verdict + PDF ----------------
function VerdictPanel({ config, sel, verdict, summary, unlocked }: {
  config: AnalyticsConfig; sel: Selection; verdict: VerdictDef; summary: string; unlocked: boolean;
}) {
  const [done, setDone] = useState(false);
  const badge = BADGE_COLORS[verdict.verdictBadge];
  const { say } = useAssistant();

  const downloadPDF = async () => {
    if (!unlocked) {
      say("The PDF export travels with Premium — $4 unlocks this product's verdict report forever, or grab $18/month for unlimited exports.", "gold");
      return;
    }
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    let y = 0;
    // header band
    doc.setFillColor(10, 13, 18); doc.rect(0, 0, W, 96, "F");
    doc.setFillColor(225, 6, 0); doc.rect(0, 96, W, 5, "F");
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text("S P E E D R I S E   ·   P R E M I U M   R E P O R T", 44, 44);
    doc.setFontSize(22);
    doc.text(config.name.toUpperCase(), 44, 70);
    doc.setFontSize(8); doc.setFont("helvetica", "normal"); doc.setTextColor(150);
    doc.text(`Generated ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}  ·  F1 2026 Season Analytics`, 44, 86);
    y = 130;
    // selection
    doc.setTextColor(90); doc.setFontSize(9); doc.setFont("helvetica", "bold");
    doc.text("YOUR SELECTION", 44, y); y += 14;
    doc.setTextColor(40); doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text(summary, 44, y, { maxWidth: W - 88 }); y += Math.max(22, 6 + Math.ceil(doc.getTextDimensions(summary, { maxWidth: W - 88 }).h!)); y += 16;
    // steps
    const steps = config.compute(sel).steps;
    steps.forEach((s, i) => {
      if (y > 720) { doc.addPage(); y = 56; }
      doc.setFillColor(225, 6, 0); doc.circle(50, y - 4, 9, "F");
      doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
      doc.text(`${i + 1}`, 50, y, { align: "center" });
      doc.setTextColor(20); doc.setFontSize(12);
      doc.text(s.title, 68, y); y += 16;
      doc.setFont("helvetica", "normal"); doc.setTextColor(70); doc.setFontSize(9.5);
      doc.text(s.headline, 68, y, { maxWidth: W - 112 }); y += 14;
      const body = s.body.slice(0, 2).join(" ");
      const lines = doc.splitTextToSize(body, W - 112);
      doc.text(lines.slice(0, 5), 68, y); y += lines.slice(0, 5).length * 12 + 6;
      if (s.readout) { doc.setTextColor(120); doc.setFontSize(9); doc.text(`Key readout: ${s.readout}`, 68, y); y += 16; }
      y += 10;
    });
    // verdict
    if (y > 640) { doc.addPage(); y = 56; }
    doc.setFillColor(13, 18, 27); doc.roundedRect(40, y, W - 80, 150, 10, 10, "F");
    doc.setTextColor(225, 6, 0); doc.setFont("helvetica", "bold"); doc.setFontSize(9);
    doc.text("F I N A L   V E R D I C T", 60, y + 26);
    doc.setTextColor(255); doc.setFontSize(15);
    doc.text(verdict.headline, 60, y + 50, { maxWidth: W - 120 });
    doc.setFontSize(11); doc.setTextColor(39, 244, 210);
    doc.text(`Rating: ${verdict.rating}/100 — ${verdict.ratingLabel} (${verdict.verdictBadge})`, 60, y + 84);
    doc.setTextColor(195); doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
    doc.text(verdict.stats.map(s => `${s.label}: ${s.value}`).join("   ·   "), 60, y + 104, { maxWidth: W - 120 });
    y += 170;
    doc.setTextColor(130); doc.setFontSize(8);
    doc.text("Headline stats: official F1 2026 figures. Round-by-round detail: modelled from official totals for visualisation.", 44, 812);
    doc.save(`speedriser-${config.id}-report.pdf`);
    setDone(true); setTimeout(() => setDone(false), 2600);
  };

  return (
    <motion.section id="verdict" className="scroll-mt-24"
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#161D2A] via-[#111722] to-[#0D1117]">
        <div className="flex items-center gap-2 border-b border-white/8 px-6 py-4">
          <Trophy className="h-4 w-4 text-[#FFD23F]" />
          <p className="font-display text-[12px] font-semibold uppercase tracking-[0.24em] text-white/80">Final verdict</p>
          <span className="ml-auto rounded-full px-3 py-1 font-display text-[12px] font-bold tracking-widest text-black"
            style={{ background: badge, boxShadow: `0 0 22px ${badge}66` }}>{verdict.verdictBadge}</span>
        </div>
        <div className="grid gap-6 p-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-end gap-1">
              {Array.from({ length: 100 }).length > 0 && null}
              <motion.span initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 120, delay: 0.15 }}
                className="font-mono text-7xl font-bold leading-none" style={{ color: badge }}>{verdict.rating}</motion.span>
              <span className="pb-1 font-mono text-xl text-white/75">/100</span>
            </div>
            <p className="mt-2 font-display text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: badge }}>{verdict.ratingLabel}</p>
            {/* rating bar */}
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/6">
              <motion.div className="h-full rounded-full" initial={{ width: 0 }} whileInView={{ width: `${verdict.rating}%` }}
                viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
                style={{ background: `linear-gradient(90deg, ${badge}77, ${badge})`, boxShadow: `0 0 14px ${badge}55` }} />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {verdict.stats.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.08 }} className="rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-3">
                  <p className="text-[12px] uppercase tracking-[0.16em] text-white/80">{s.label}</p>
                  <p className="mt-1 font-mono text-[15px] font-bold text-white">{s.value}</p>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-display text-xl font-bold leading-snug text-white">{verdict.headline}</h3>
            <div className="nice-scroll mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
              {verdict.body.map((p, i) => <p key={i} className="text-[13px] leading-relaxed text-white/60">{p}</p>)}
            </div>
            <button onClick={downloadPDF}
              className="group mt-5 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-5 py-3 font-display text-[13px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_8px_28px_rgba(225,6,0,0.4)] transition hover:shadow-[0_8px_36px_rgba(225,6,0,0.6)] active:scale-[0.98]">
              {done ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4 transition group-hover:-translate-y-0.5" />}
              {done ? "Saved to your machine" : "Download PDF report"}
              <span className="rounded-md bg-black/25 px-1.5 py-0.5 text-[12px] font-bold tracking-widest">PREMIUM</span>
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

// ---------------- Runner ----------------
export function AnalyticsRunner({ config, hideHeader = false }: { config: AnalyticsConfig; hideHeader?: boolean }) {
  const { has } = usePremium();
  const unlocked = has(config.name);
  const [sel, setSel] = useState<Selection>(() => {
    const init: Selection = {};
    config.choosers.forEach(ch => {
      if (ch.kind === "race") init[ch.key] = ROUNDS[22].id;
      else if (ch.kind === "drivers") init[ch.key] = ch.multiple ? ["ANT", "VER", "NOR"] : "ANT";
      else if (ch.kind === "teams" || ch.kind === "cars") init[ch.key] = ch.multiple ? ["MER", "FER", "RBR"] : "MER";
      else if (ch.kind === "compound") init[ch.key] = ch.multiple ? ["Soft", "Medium", "Hard"] : "Medium";
      else if (ch.kind === "condition") init[ch.key] = "Dry";
    });
    return init;
  });

  const { steps, verdict, summary } = useMemo(() => config.compute(sel), [config, sel]);

  const selText = (code: string) => DRIVERS.some(d => d.code === code) ? getDriver(code).name : TEAMS.some(t => t.code === code) ? getTeam(code).name : code;

  // live run summary — what the engine is currently scanning
  const runSummary = config.choosers.flatMap(ch => {
    const v = sel[ch.key];
    const vals = v === undefined ? [] : Array.isArray(v) ? v : [v as string];
    return vals.map(x => ch.kind === "race" ? (ROUNDS.find(r => r.id === x)?.name ?? x) : selText(x));
  }).join("  ·  ");

  const status: DataStatus = config.id === "title-race-tracker" || config.id === "points-pyramid" ? "mixed" : "modeled";
  const statusMeta = DATA_STATUS_META[status];

  return (
    <div className="space-y-8">
      {/* Explicit Provenance & Status Strip (Audit Priority 1 & 2) */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
        style={{
          borderColor: `${statusMeta.color}55`,
          background: `${statusMeta.color}10`,
        }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#070C18]"
            style={{ background: statusMeta.color }}
          >
            {statusMeta.label}
          </span>
          <p className="text-[13.5px] font-medium text-white/90">{statusMeta.summary}</p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/70">
          Finding · Interpretation · Limit
        </span>
      </div>
      {!hideHeader && (
        <>
          {/* tool header */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] uppercase tracking-[0.2em] text-white/80">
            <Flag className="h-3.5 w-3.5 text-[#E10600]" /> Analytics module
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/75">{config.name}</span>
          </div>
          <div>
            <h2 className="font-display text-2xl font-black tracking-tight text-white sm:text-[32px]">{config.name}</h2>
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-white/85">{config.tagline}</p>
          </div>
        </>
      )}

      {/* what & how */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:col-span-1">
          <p className="mb-2 flex items-center gap-2 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#27F4D2]"><Sparkles className="h-3.5 w-3.5" /> What is it</p>
          <p className="text-[12.5px] leading-relaxed text-white/60">{config.what}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:col-span-2">
          <p className="mb-3 font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-[#FFD23F]">How to use it</p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {config.howTo.map((h, i) => (
              <div key={i} className="flex gap-2">
                <span className="font-mono text-[12px] font-bold text-white/75">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-[12px] leading-snug text-white/85">{h}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
        <DataTrust compact />
        <motion.aside key={summary} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="glass-pink flex items-start gap-3 rounded-2xl p-4">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7AC8]" />
          <div>
            <p className="font-display text-[12px] font-bold uppercase tracking-[0.2em] text-[#FF7AC8]">Your analytical question</p>
            <p className="mt-1 text-[12px] font-semibold text-white/85">{summary}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-white/80">Read the charts as a comparative model: look for gaps, turning points, and trade-offs. The score is a product rubric, not a probability or official F1 rating.</p>
          </div>
        </motion.aside>
      </div>

      <Chooser config={config} sel={sel} setSel={setSel} />

      {/* live scan strip — what the engine is chewing on right now */}
      <motion.div
        key={runSummary}
        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0C1119]/80 px-4 py-2.5 backdrop-blur">
        <span className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">
          <Crosshair className="h-3.5 w-3.5" /> scanning
        </span>
        <span className="font-mono text-[12px] text-white/70">{runSummary}</span>
        <span className="ml-auto flex items-center gap-1.5 text-[12px] uppercase tracking-[0.18em] text-white/75">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#27F4D2] opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#27F4D2]" />
          </span>
          recalculates live
        </span>
      </motion.div>

      {/* step jump chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] uppercase tracking-[0.22em] text-white/75">Run steps</span>
        {steps.map((_, i) => {
          const lockd = !unlocked && i >= 2;
          return (
            <a key={i} href={`#step-${i + 1}`} title={lockd ? "Premium step — preview only" : `Jump to step ${i + 1}`}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[12px] transition ${lockd ? "border-[#FFD23F]/30 bg-[#FFD23F]/8 text-[#FFD23F]/80 hover:bg-[#FFD23F]/16"
                  : "border-white/10 bg-white/[0.03] text-white/85 hover:border-[#E10600]/60 hover:text-white"
                }`}>
              {lockd ? <Lock className="h-3 w-3" /> : String(i + 1).padStart(2, "0")}
            </a>
          );
        })}
        <a href="#verdict" className="flex items-center gap-1 rounded-lg border border-[#FFD23F]/30 bg-[#FFD23F]/10 px-2.5 py-1 font-mono text-[12px] font-semibold text-[#FFD23F] transition hover:bg-[#FFD23F]/20">
          {unlocked ? <Trophy className="h-3 w-3" /> : <Lock className="h-3 w-3" />} Verdict
        </a>
      </div>

      {steps.map((s, i) => (
        <PremiumGate
          key={`${config.id}-${i}-${JSON.stringify(sel)}`}
          locked={!unlocked && i >= 2}
          productName={config.name}
          variant={i === 2 ? "full" : "compact"}
          vh={i === 2 ? "half" : "auto"}
        >
          <StepSection i={i + 1} step={s} />
        </PremiumGate>
      ))}

      <PremiumGate locked={!unlocked} productName={config.name} variant="compact">
        <VerdictPanel config={config} sel={sel} verdict={verdict} summary={summary} unlocked={unlocked} />
      </PremiumGate>
    </div>
  );
}
