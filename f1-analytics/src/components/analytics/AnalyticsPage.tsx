"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import {
  ArrowRight, Check, ChevronRight, Compass, Crown, Flag, Layers, Lock,
  MousePointerClick, Sparkles, Trophy, Users,
} from "lucide-react";
import type { AnalyticsConfig, ChartSpec } from "@/lib/analytics/types";
import { defaultSelection, PRICE_PER_PRODUCT } from "@/lib/analytics/registry";
import { ChartRender } from "@/components/analytics/Charts";
import { ChartCatalogueRail, type RailStyle } from "@/components/charts/ChartCatalogueRail";
import { Titbits } from "@/components/ui/Tidbit";
import { usePremium } from "@/components/ui/Premium";
import { useAssistant } from "@/components/ui/Assistant";
import { DriverChip } from "@/components/ui/DriverSpotlight";
import { DataTrust } from "@/components/ui/DataTrust";

export interface PageConfig {
  title: string;
  eyebrow: string;
  accent: string;
  heroImage: string;
  what: string;
  why: string;
  how: string[];
  modules: AnalyticsConfig[];
  facts: string[][];
  quote?: {
    photo: string; quote: string; who: string; where: string; chip?: string;
    drivers?: string[];
  };
}

// small icon registry for product icons
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {};
function ProductIcon({ name, className }: { name: string; className?: string }) {
  const Ico = ICONS[name] ?? Flag;
  return <Ico className={className} />;
}

const chooserIcon = (kind: string) =>
  kind === "race" ? Flag : kind === "drivers" ? Users : kind === "teams" || kind === "cars" ? Layers
  : kind === "compound" ? Layers : MousePointerClick;

// ------------------------------------------------------------
// PRODUCT CONTAINER — the storefront card.
// 60% live preview chart (real compute output, animated),
// 40% scrollable explainer: what it is, what you get, the
// choosers it asks, and the price/CTA. No analytics runs here —
// hubs are free storefronts; the product runs on its own page.
// ------------------------------------------------------------
function ProductCard({ product, accent, index }: { product: AnalyticsConfig; accent: string; index: number }) {
  const { has } = usePremium();
  const owned = has(product.name);
  const { say } = useAssistant();
  const [railStyle, setRailStyle] = useState<RailStyle>("auto");
  const [railColor, setRailColor] = useState<string>(accent);

  // run the real engine once with the default selection for the live preview
  const preview = useMemo(() => {
    const { steps, verdict, summary } = product.compute(defaultSelection(product));
    return { step: steps[0], verdict, summary, count: steps.length };
  }, [product]);

  // Apply paid user's live color/style customization cleanly
  const displaySpec: ChartSpec = useMemo(() => {
    const base = preview.step.chart;
    if (railStyle === "auto" && railColor === accent) return base;
    const recolorSeries = (sList: { name: string; color: string; points: number[] }[]) =>
      sList.map((s, idx) => ({ ...s, color: idx === 0 ? railColor : s.color }));

    if (base.kind === "hbar") {
      const items = base.items.map((it, idx) => ({ ...it, color: idx === 0 ? railColor : it.color }));
      if (railStyle === "donut") {
        return { kind: "donut", center: product.name, slices: items.map(it => ({ label: it.label, value: Math.max(1, Math.abs(it.value)), color: it.color })) };
      }
      return { ...base, items };
    }
    if (base.kind === "line" || base.kind === "wave" || base.kind === "bar") {
      const series = recolorSeries(base.series);
      if (railStyle === "donut") {
        return {
          kind: "donut",
          center: product.name,
          slices: series.map(s => ({ label: s.name, value: Math.max(1, Math.round(s.points.reduce((a, b) => a + Math.abs(b), 0) / Math.max(1, s.points.length))), color: s.color })),
        };
      }
      if (railStyle === "bar") return { kind: "bar", xLabels: base.xLabels, series, yLabel: base.yLabel };
      if (railStyle === "line") return { kind: "line", xLabels: base.xLabels, series, yLabel: base.yLabel };
      return { ...base, series };
    }
    if (base.kind === "donut") {
      return { ...base, slices: base.slices.map((s, idx) => ({ ...s, color: idx === 0 ? railColor : s.color })) };
    }
    return base;
  }, [preview.step.chart, railStyle, railColor, accent, product.name]);

  const chooserKinds = [...new Set(product.choosers.map(c => c.kind))];

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sr-frame relative overflow-hidden rounded-[26px] lg:min-h-[540px]"
      style={{ background: `linear-gradient(125deg, rgba(14,20,34,0.96) 0%, rgba(8,12,22,0.98) 100%)` }}
    >
      {/* index watermark */}
      <span className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[120px] font-black leading-none text-white/[0.03]">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="grid items-stretch gap-0 lg:grid-cols-[minmax(0,3fr)_56px_minmax(0,2fr)]">
        {/* ---- 60%: standard 3:2 live chart pane ---- */}
        <div className="relative flex flex-col justify-between p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.2em]"
              style={{ borderColor: `${railColor}50`, color: railColor, background: `${railColor}12` }}>
              <Sparkles className="h-3 w-3" /> live preview
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.2em] text-white/85">
              {preview.count} steps · verdict · pdf
            </span>
            <span className="rounded-full border border-[#22C55E]/40 bg-[#22C55E]/10 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.2em] text-[#22C55E]">
              modelled preview
            </span>
          </div>

          {/* Standard 3:2 chart container (rulebook standard) */}
          <div className="aspect-[3/2] w-full rounded-2xl border border-white/8 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(59,130,246,0.05),transparent_60%)] p-3 sm:p-4">
            <ChartRender spec={displaySpec} />
          </div>

          <p className="mt-2.5 text-[12px] leading-snug text-white/75">
            <span className="font-semibold text-white/85">Step 1 · {preview.step.title}</span> — an illustrative model preview. It recalculates with your choices inside the product.
          </p>
        </div>

        {/* ---- MIDDLE: Chart Catalogue Rail (customize for $4/$18, warm prompt for free users) ---- */}
        <ChartCatalogueRail
          activeStyle={railStyle}
          activeColor={railColor}
          onStyleChange={setRailStyle}
          onColorChange={setRailColor}
          productName={product.name}
        />

        {/* ---- 40%: balanced scrollable text pane (matches 3:2 chart height by default) ---- */}
        <div className="nice-scroll flex max-h-[520px] flex-col justify-between gap-3.5 overflow-y-auto p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10"
                style={{ background: `${accent}18`, color: accent }}>
                <ProductIcon name={product.icon} className="h-5 w-5" />
              </span>
              <h3 className="font-display text-[19px] font-black leading-tight text-white">{product.name}</h3>
              {owned && (
                <span className="ml-auto flex items-center gap-1 rounded-full bg-[#8BFF6B]/15 px-2 py-0.5 text-[12px] font-bold uppercase tracking-widest text-[#8BFF6B]">
                  <Check className="h-3 w-3" /> owned
                </span>
              )}
            </div>
            <p className="mt-2 text-[14.5px] leading-relaxed text-white/85">{product.tagline}</p>
          </div>

          {/* what it is */}
          <p className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-[14px] leading-relaxed text-white/90">
            {product.what}
          </p>

          {/* what you get */}
          <div>
            <p className="mb-2 font-display text-[12px] font-bold uppercase tracking-[0.26em]" style={{ color: accent }}>
              the run-through
            </p>
            <ul className="space-y-1.5">
              {product.howTo.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-[14px] leading-snug text-white/90">
                  <span className="mt-px font-mono text-[12px] font-bold" style={{ color: accent }}>{String(i + 1).padStart(2, "0")}</span>
                  {h}
                </li>
              ))}
            </ul>
          </div>

          {/* customizer chips */}
          <div className="flex flex-wrap gap-1.5">
            {chooserKinds.map(k => {
              const Ico = chooserIcon(k);
              return (
                <span key={k} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[12px] font-semibold uppercase tracking-wider text-white/80">
                  <Ico className="h-3 w-3" /> {k} selector
                </span>
              );
            })}
          </div>

          {/* verdict preview */}
          <div className="mt-auto rounded-xl border border-white/8 bg-gradient-to-br from-white/[0.05] to-transparent p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.22em] text-[#FFD23F]">
                <Trophy className="h-3.5 w-3.5" /> verdict preview
              </p>
              <span className="font-mono text-[15px] font-bold" style={{ color: accent }}>{preview.verdict.rating}/100</span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-white/80">{preview.verdict.headline}</p>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href={`/analytics/${product.id}`}
              onClick={() => say(`Opening ${product.name} — pick your customizer, and the six steps will run to a verdict. First two steps are on the house!`, "teal")}
              className="group flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110 active:scale-[0.98]"
              style={{ background: accent, boxShadow: `0 6px 20px ${accent}38` }}>
              Open analytics
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            {owned ? (
              <span className="flex items-center gap-1.5 rounded-xl border border-[#8BFF6B]/35 bg-[#8BFF6B]/10 px-3 py-2.5 text-[12px] font-bold uppercase tracking-wider text-[#8BFF6B]">
                <Check className="h-3.5 w-3.5" /> unlocked
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-xl border border-[#FFD23F]/35 bg-[#FFD23F]/10 px-3 py-2.5 text-[12px] font-bold uppercase tracking-wider text-[#FFD23F]">
                <Lock className="h-3.5 w-3.5" /> ${PRICE_PER_PRODUCT} · or premium
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ------------------------------------------------------------
// THE HUB STOREFRONT
// ------------------------------------------------------------
export default function AnalyticsPage({ config }: { config: PageConfig }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* ============ HERO (540px · 60% Image / 40% Text) ============ */}
      <section className="sr-frame relative overflow-hidden rounded-[28px] lg:grid lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px] lg:grid-cols-5"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}>
        <motion.span className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${config.accent}35, transparent 70%)` }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.85, 0.45] }} transition={{ duration: 5.5, repeat: Infinity }} />

        {/* 40% Text */}
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:col-span-2">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-bold uppercase tracking-[0.26em]"
            style={{ borderColor: `${config.accent}60`, color: config.accent, background: `${config.accent}18` }}>
            <Sparkles className="h-3 w-3" /> {config.eyebrow}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6 }}
            className="mt-4 font-display text-[32px] font-black leading-[1.04] tracking-tight text-white sm:text-[44px]">
            {config.title.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="text-gradient-warm">{config.title.split(" ").slice(-1)}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
            className="mt-4 text-[14px] leading-relaxed text-white/70">
            {config.what}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
            className="glass mt-6 rounded-2xl p-4">
            <p className="flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.24em]" style={{ color: config.accent }}>
              <Compass className="h-3.5 w-3.5" /> How to use this hub
            </p>
            <div className="mt-2.5 space-y-2">
              {config.how.map((h, i) => (
                <div key={i} className="flex gap-2.5">
                  <span className="font-mono text-[12px] font-bold" style={{ color: config.accent }}>{String(i + 1).padStart(2, "0")}</span>
                  <p className="text-[12px] leading-snug text-white/65">{h}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* 60% Bright Gorgeous Image */}
        <motion.div initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.85, ease: "easeOut" }}
          className="relative min-h-[280px] overflow-hidden lg:col-span-3 lg:h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={config.heroImage}
            alt={config.title}
            className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/50 to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070C18]/80 to-transparent" />
          <span
            className="absolute bottom-5 right-5 rounded-full border px-3.5 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md"
            style={{ borderColor: `${config.accent}66`, background: "rgba(7,12,24,0.65)" }}
          >
            {config.modules.length} interactive modules
          </span>
        </motion.div>
      </section>

      <div className="mt-5"><DataTrust compact /></div>

      {/* ============ PRODUCTS ============ */}
      {config.modules.map((m, i) => (
        <div key={m.id} className="mt-14 scroll-mt-24">
          <ProductCard product={m} accent={config.accent} index={i} />
          {i < config.modules.length - 1 && (
            <div className="mt-8">
              <Titbits facts={config.facts[i % config.facts.length]} accent={config.accent} label={`${config.title} · analysis notes`} />
              {i === 0 && config.quote?.drivers?.length ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[12px] uppercase tracking-[0.22em] text-white/75">meet the drivers</span>
                  {config.quote.drivers.map(code => (
                    <DriverChip key={code} code={code} />
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      ))}

      {/* ============ hub footer ============ */}
      <div className="mt-12 grid gap-3 sm:grid-cols-2">
        <Titbits facts={config.facts[(config.facts.length - 1) % config.facts.length]} accent="#FF7AC8" label="Titbits · did you know" />
        <div className="glass flex flex-wrap items-center justify-center gap-2.5 rounded-2xl px-5 py-4 text-center">
          <Crown className="h-4 w-4 text-[#FFD23F]" />
          <p className="text-[12px] text-white/60">
            Love the free previews? <span className="font-semibold text-[#FFD23F]">$18/month</span> unlocks all of Riser's Analytics,
            every verdict and unlimited PDFs.
          </p>
          <Link href="/premium" className="sweep rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-3.5 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-[#0A0D12] transition hover:brightness-110">
            Compare plans
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[12px] text-white/80">
        <ChevronRight className="h-3.5 w-3.5" style={{ color: config.accent }} />
        Every product runs on its own page — customizer, animated steps, verdict card and premium PDF export.
      </div>
    </div>
  );
}
