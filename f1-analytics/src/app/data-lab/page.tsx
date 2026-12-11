"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle, BrainCircuit, CheckCircle2, ChevronDown, Cpu, Database, FileJson,
  FileCheck, FlaskConical, Network, Play, RotateCcw, Share2, Sparkles, Wand2,
} from "lucide-react";
import { runPipeline } from "@/lib/engine/pipeline";
import { buildSampleFeed } from "@/lib/engine/sample";
import type { PipelineResult } from "@/lib/engine/types";
import { DOMAIN_COLORS } from "@/lib/engine/types";
import { ChartRender } from "@/components/analytics/Charts";
import { Titbits } from "@/components/ui/Tidbit";
import { useAssistant } from "@/components/ui/Assistant";

const STAGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  FileCheck, Network, BrainCircuit, Share2,
};

const LOG_LEVEL_STYLE: Record<string, string> = {
  fix: "text-[#8BFF6B]", warn: "text-[#FFD23F]", info: "text-white/50", drop: "text-[#FF3B3F]",
};

export default function DataLabPage() {
  const { say } = useAssistant();
  const [raw, setRaw] = useState<string>("");
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openStage, setOpenStage] = useState<number | null>(3);
  const [productIdx, setProductIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [running, setRunning] = useState(false);

  const loadSample = () => {
    setRaw(JSON.stringify(buildSampleFeed(), null, 2));
    setError(null);
    say("Sample feed loaded — it's a synthetic demo race on the 2026 grid. Hit RUN and watch the engine reason.", "teal");
  };

  const run = () => {
    setError(null);
    setRunning(true);
    try {
      const parsed = JSON.parse(raw);
      // brief pause so the console shows the "running" state — the engine itself is synchronous & instant
      setTimeout(() => {
        try {
          const res = runPipeline(parsed);
          setResult(res);
          setProductIdx(0); setStepIdx(0);
          setOpenStage(3);
          say(`Pipeline complete: ${res.products.length} products populated. Drama index ${res.intel.dramaIndex}/100, confidence ${res.intel.confidence}%. Scroll into the intelligence room!`, "green");
        } catch (e) {
          setError(e instanceof Error ? e.message : "Pipeline failed — check the feed shape.");
        }
        setRunning(false);
      }, 650);
    } catch {
      setError("Invalid JSON — paste a valid feed or load the sample first.");
      setRunning(false);
    }
  };

  const product = result?.products[productIdx];
  const step = product?.steps[stepIdx];

  const stageLogCount = useMemo(() => result?.stages.reduce((a, s) => a + s.log.length, 0) ?? 0, [result]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6">
      {/* ============ HERO + INPUT ============ */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 p-6 sm:p-10"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.96) 0%, rgba(7,12,24,0.98) 100%)" }}>
        <motion.span className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(178,155,255,0.22), transparent 70%)" }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.85, 0.5] }} transition={{ duration: 5, repeat: Infinity }} />

        <div className="relative grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#B29BFF]/45 bg-[#B29BFF]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#B29BFF]">
              <FlaskConical className="h-3 w-3" /> The Data Engine · live console
            </p>
            <h1 className="mt-4 font-display text-[30px] font-black leading-[1.05] tracking-tight text-white sm:text-[44px]">
              Data <span className="text-gradient">Lab</span>
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/60">
              Feed the raw race data — classifications, qualifying, pit stops and the lap log, exactly as timing
              systems spit them out. The engine cleanses, integrates, reasons and dispatches the story into all
              15 analytics products. Messy input is handled: every repair, guess and drop is logged.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["Accepts messy raw feeds", "Every fix logged", "Reasons across 8 domains", "Populates 15 products", "Future-tool ready"].map(t => (
                <span key={t} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-white/55">
                  <CheckCircle2 className="h-3 w-3 text-[#8BFF6B]" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* input console */}
          <div className="lg:col-span-2">
            <div className="glass rounded-2xl p-4">
              <p className="mb-2 flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#B29BFF]">
                <FileJson className="h-3.5 w-3.5" /> raw feed · json
              </p>
              <textarea
                value={raw}
                onChange={e => setRaw(e.target.value)}
                spellCheck={false}
                placeholder={`{\n  "season": 2026, "round": 21, "raceName": "...",\n  "results": [{ "pos": "1", "driver": "Kimi Antonelli", ... }],\n  "quali": [...], "pitStops": [...], "laps": [...]\n}`}
                className="nice-scroll h-40 w-full resize-y rounded-xl border border-white/10 bg-[#0A0F1C]/80 p-3 font-mono text-[11px] leading-relaxed text-[#9BEFE6] outline-none placeholder:text-white/20 focus:border-[#B29BFF]/50"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button onClick={run} disabled={running || !raw.trim()}
                  className="sweep flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B29BFF] to-[#4D9FFF] px-4 py-2.5 font-head text-[12px] font-bold uppercase tracking-wider text-[#0A0D12] shadow-[0_8px_26px_rgba(140,120,255,0.4)] transition hover:brightness-110 disabled:opacity-40">
                  {running ? <Cpu className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {running ? "Running…" : "Run the engine"}
                </button>
                <button onClick={loadSample}
                  className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 font-head text-[11.5px] font-bold text-white/75 transition hover:border-white/30 hover:text-white">
                  <Wand2 className="h-3.5 w-3.5" /> Load sample feed
                </button>
                {result && (
                  <button onClick={() => { setResult(null); setRaw(""); }}
                    className="flex items-center gap-1.5 rounded-xl border border-white/12 px-3 py-2.5 text-[11.5px] font-semibold text-white/50 transition hover:text-white/80">
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                )}
              </div>
              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="mt-3 flex items-start gap-2 rounded-xl border border-[#FF3B3F]/30 bg-[#FF3B3F]/10 p-3 text-[11.5px] leading-snug text-[#FF9B9D]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="mt-2.5 text-[10px] leading-snug text-white/30">
                The sample feed is synthetic demo data on the real 2026 grid — not an official result. Paste any real
                feed in the same shape after a race.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PIPELINE STAGES ============ */}
      <AnimatePresence>
        {result && (
          <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <p className="mb-4 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.26em] text-white/50">
              <Database className="h-4 w-4 text-[#B29BFF]" /> pipeline · {stageLogCount} log entries
            </p>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {result.stages.map((st, i) => {
                const Ico = STAGE_ICONS[st.icon] ?? Cpu;
                const open = openStage === i;
                return (
                  <motion.div key={st.name}
                    initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.14 }}
                    className={`overflow-hidden rounded-2xl border transition-colors ${open ? "border-[#B29BFF]/40" : "border-white/10"}`}
                    style={{ background: `linear-gradient(150deg, ${i % 2 ? "rgba(77,159,255,0.05), " : ""}rgba(12,17,30,0.95))` }}
                  >
                    <button onClick={() => setOpenStage(open ? null : i)} className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#8BFF6B]/30 bg-[#8BFF6B]/10">
                        <CheckCircle2 className="h-4 w-4 text-[#8BFF6B]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-white/85">
                          <Ico className="h-3.5 w-3.5 text-[#B29BFF]" /> {i + 1} · {st.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-white/45">{st.headline}</span>
                      </span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-white/40 transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {open && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                          className="nice-scroll max-h-44 overflow-y-auto border-t border-white/8 px-4 py-3">
                          {st.log.map((l, k) => (
                            <p key={k} className={`mb-1.5 flex gap-2 text-[10.5px] leading-snug ${LOG_LEVEL_STYLE[l.level]}`}>
                              <span className="shrink-0 rounded bg-white/8 px-1 font-mono text-[9px] uppercase" style={{ color: "inherit" }}>{l.level}</span>
                              {l.detail}
                            </p>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* ============ INTELLIGENCE ROOM ============ */}
      {result && (
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.1 }}
          className="mt-10 overflow-hidden rounded-[26px] border border-white/10"
          style={{ background: "linear-gradient(120deg, rgba(15,20,36,0.97), rgba(8,12,24,0.98))" }}>
          <div className="flex flex-wrap items-center gap-2 border-b border-white/8 px-6 py-4">
            <BrainCircuit className="h-4 w-4 text-[#B29BFF]" />
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-white/80">intelligence room · {result.intel.raceName}</p>
            <span className="ml-auto rounded-full bg-[#8BFF6B]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#8BFF6B]">
              {result.intel.insights.length} insights
            </span>
          </div>

          <div className="grid gap-0 lg:grid-cols-5">
            {/* 60: metrics + gauges */}
            <div className="border-b border-white/8 p-5 sm:p-6 lg:col-span-3 lg:border-b-0 lg:border-r">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {result.intel.metrics.map((m, i) => (
                  <motion.div key={m.label} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.3 }} transition={{ delay: i * 0.06 }}
                    className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5">
                    <p className="text-[9.5px] uppercase tracking-[0.18em] text-white/40">{m.label}</p>
                    <p className="mt-1 font-mono text-[17px] font-bold" style={{ color: m.color ?? "#fff" }}>{m.value}</p>
                    {m.sub && <p className="mt-0.5 truncate text-[10px] text-white/40">{m.sub}</p>}
                  </motion.div>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <ChartRender spec={{ kind: "gauge", value: result.intel.dramaIndex, max: 100, color: "#B29BFF", label: "Drama index", sub: "lead changes · SC · DNFs · swings" }} />
                <ChartRender spec={{ kind: "gauge", value: result.intel.confidence, max: 100, color: "#8BFF6B", label: "Feed confidence", sub: "lap & session coverage" }} />
              </div>
            </div>
            {/* 40: story + insights */}
            <div className="nice-scroll max-h-[560px] overflow-y-auto p-5 sm:p-6 lg:col-span-2">
              <p className="font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD23F]">the story</p>
              <div className="mt-2 space-y-2">
                {result.intel.story.map((s, i) => (
                  <p key={i} className="text-[12.5px] leading-relaxed text-white/65">{s}</p>
                ))}
              </div>
              <p className="mt-5 font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#27F4D2]">insight stream</p>
              <div className="mt-2 space-y-2">
                {result.intel.insights.map((ins, i) => (
                  <motion.div key={ins.id} initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: false, amount: 0.3 }} transition={{ delay: i * 0.04 }}
                    className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-[#0A0D12]"
                        style={{ background: DOMAIN_COLORS[ins.domain] }}>{ins.domain}</span>
                      <p className="min-w-0 truncate font-head text-[12px] font-bold text-white/85">{ins.title}</p>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-white/55">{ins.detail}</p>
                    <p className="mt-1 font-mono text-[9.5px] text-white/35">evidence: {ins.evidence}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* ============ DISPATCH VIEWER ============ */}
      {result && product && step && (
        <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.1 }} className="mt-10">
          <p className="mb-4 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.26em] text-white/50">
            <Share2 className="h-4 w-4 text-[#B29BFF]" /> dispatch · {result.products.length} products populated
          </p>

          {/* product chips */}
          <div className="nice-scroll mb-4 flex gap-2 overflow-x-auto pb-2">
            {result.products.map((p, i) => (
              <button key={p.id} onClick={() => { setProductIdx(i); setStepIdx(0); }}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                  i === productIdx ? "border-transparent text-[#0A0D12]" : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/30 hover:text-white"
                }`}
                style={i === productIdx ? { background: p.accent, boxShadow: `0 0 22px ${p.accent}55` } : undefined}>
                <span className="block font-head text-[11.5px] font-bold">{p.name}</span>
                <span className="block text-[9px] uppercase tracking-widest opacity-70">{p.page}</span>
              </button>
            ))}
          </div>

          {/* step chips */}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {product.steps.map((s, i) => (
              <button key={i} onClick={() => setStepIdx(i)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[10.5px] transition ${
                  i === stepIdx ? "border-[#B29BFF]/50 bg-[#B29BFF]/15 text-[#B29BFF]" : "border-white/10 text-white/45 hover:text-white/80"
                }`}>
                {String(i + 1).padStart(2, "0")}
              </button>
            ))}
            <span className="ml-auto text-[10px] uppercase tracking-[0.2em] text-white/30">bridged output · reasoned from the feed</span>
          </div>

          {/* 60/40 */}
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="min-h-[330px] rounded-2xl border border-white/10 bg-gradient-to-b from-[#131A26] to-[#0D1219] p-4 sm:p-5 lg:col-span-3">
              <ChartRender spec={step.chart} />
            </div>
            <div className="nice-scroll flex max-h-[460px] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#0E131B]/70 p-5 lg:col-span-2">
              <p className="font-display text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: product.accent }}>
                {step.eyebrow}
              </p>
              <p className="font-display text-[15px] font-semibold leading-snug text-white">{step.title}</p>
              <p className="text-[13px] font-semibold text-white/80">{step.headline}</p>
              {step.body.map((b, j) => (
                <p key={j} className="text-[12.5px] leading-relaxed text-white/60">{b}</p>
              ))}
              {stepIdx === product.steps.length - 1 && (
                <div className="mt-2 rounded-xl border border-[#FFD23F]/25 bg-[#FFD23F]/8 p-3.5">
                  <p className="font-display text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD23F]">verdict · {product.verdict.verdictBadge}</p>
                  <p className="mt-1.5 text-[12px] leading-snug text-white/75">{product.verdict.headline}</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* ============ static explainer when idle ============ */}
      {!result && (
        <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            { t: "1 · Ingest & Cleanse", d: "Names, teams, laps, gaps, statuses — normalised against the real 2026 entry list. Duplicate rows dropped, blanks repaired, tyre codes mapped.", c: "#8BFF6B" },
            { t: "2 · Integrate", d: "Stints built from the lap log, position curves forward-filled, pace stats computed, safety cars detected from the pace signature.", c: "#4D9FFF" },
            { t: "3 · Reason", d: "Eight analytical domains — start, pace, strategy, pitwall, overtaking, reliability, championship, conditions — each writes evidence-backed insights.", c: "#B29BFF" },
            { t: "4 · Dispatch", d: "The bridges convert the reasoning into steps, charts and verdicts for every analytics product on SPEEDRISE — future tools plug in here.", c: "#FFD23F" },
          ].map((s, i) => (
            <motion.div key={s.t} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}
              className="glass rounded-2xl p-5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: s.c }}>{s.t}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-white/55">{s.d}</p>
            </motion.div>
          ))}
        </motion.section>
      )}

      <div className="mt-10">
        <Titbits accent="#B29BFF" label="Titbits · engine edition" facts={[
          "The cleanse stage trusts the 2026 entry list over the feed: a wrong team name never survives to the reasoning layer.",
          "Safety cars are detected from pace alone — a field running 8%+ above its median lap time is a neutralisation fingerprint.",
          "Every insight carries its evidence string and a confidence score — nothing in the intelligence room is hand-waved.",
        ]} />
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] text-white/35">
        <Sparkles className="h-3.5 w-3.5 text-[#B29BFF]" />
        Sample feeds are synthetic demos. Real SPEEDRISE season stats remain the official 2026 figures.
      </p>
    </div>
  );
}
