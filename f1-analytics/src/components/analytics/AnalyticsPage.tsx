"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useMemo } from "react";
import {
  ArrowRight, Check, ChevronRight, Compass, Crown, Flag, Layers, Lock,
  MousePointerClick, Sparkles, Trophy, Users,
} from "lucide-react";
import type { AnalyticsConfig } from "@/lib/analytics/types";
import { defaultSelection, PRICE_PER_PRODUCT } from "@/lib/analytics/registry";
import { ChartRender } from "@/components/analytics/Charts";
import { Titbits, WhiteQuotePanel } from "@/components/ui/Tidbit";
import { usePremium } from "@/components/ui/Premium";
import { useAssistant } from "@/components/ui/Assistant";
import { useSpotlight, DriverChip } from "@/components/ui/DriverSpotlight";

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
  const { open } = useSpotlight();

  // run the real engine once with the default selection for the live preview
  const preview = useMemo(() => {
    const { steps, verdict, summary } = product.compute(defaultSelection(product));
    return { step: steps[0], verdict, summary, count: steps.length };
  }, [product]);

  const chooserKinds = [...new Set(product.choosers.map(c => c.kind))];

  return (
    <motion.article
      initial={{ opacity: 0, y: 42 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: "-60px", amount: 0.15 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-[26px] border border-white/10"
      style={{ background: `linear-gradient(125deg, rgba(14,20,34,0.96) 0%, rgba(8,12,22,0.98) 100%)` }}
    >
      {/* index watermark */}
      <span className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[120px] font-black leading-none text-white/[0.03]">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="grid gap-0 lg:grid-cols-5">
        {/* ---- 60%: live preview ---- */}
        <div className="relative border-b border-white/8 p-5 sm:p-6 lg:col-span-3 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.2em]"
              style={{ borderColor: `${accent}50`, color: accent, background: `${accent}12` }}>
              <Sparkles className="h-3 w-3" /> live preview
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/50">
              {preview.count} steps · verdict · pdf
            </span>
            <span className="rounded-full border border-[#27F4D2]/30 bg-[#27F4D2]/10 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">
              first 2 steps free
            </span>
          </div>

          <div className="min-h-[300px] rounded-2xl border border-white/8 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(77,159,255,0.05),transparent_60%)] p-4 sm:min-h-[340px]">
            <ChartRender spec={preview.step.chart} />
          </div>

          <p className="mt-2.5 text-[10.5px] leading-snug text-white/35">
            <span className="font-semibold text-white/55">Step 1 · {preview.step.title}</span> — the chart above is the real
            engine output for a sample selection. It re-runs live with your choices inside the product.
          </p>
        </div>

        {/* ---- 40%: the explainer ---- */}
        <div className="nice-scroll flex max-h-none flex-col gap-3.5 overflow-y-auto p-5 sm:p-6 lg:col-span-2 lg:max-h-[520px]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10"
                style={{ background: `${accent}18`, color: accent }}>
                <ProductIcon name={product.icon} className="h-5 w-5" />
              </span>
              <h3 className="font-display text-[19px] font-black leading-tight text-white">{product.name}</h3>
              {owned && (
                <span className="ml-auto flex items-center gap-1 rounded-full bg-[#8BFF6B]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#8BFF6B]">
                  <Check className="h-3 w-3" /> owned
                </span>
              )}
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/60">{product.tagline}</p>
          </div>

          {/* what it is */}
          <p className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5 text-[12px] leading-relaxed text-white/55">
            {product.what}
          </p>

          {/* what you get */}
          <div>
            <p className="mb-2 font-display text-[10px] font-bold uppercase tracking-[0.26em]" style={{ color: accent }}>
              the run-through
            </p>
            <ul className="space-y-1.5">
              {product.howTo.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-[11.5px] leading-snug text-white/55">
                  <span className="mt-px font-mono text-[10.5px] font-bold" style={{ color: accent }}>{String(i + 1).padStart(2, "0")}</span>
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
                <span key={k} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white/45">
                  <Ico className="h-3 w-3" /> {k} selector
                </span>
              );
            })}
          </div>

          {/* verdict preview */}
          <div className="mt-auto rounded-xl border border-white/8 bg-gradient-to-br from-white/[0.05] to-transparent p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-[0.22em] text-[#FFD23F]">
                <Trophy className="h-3.5 w-3.5" /> verdict preview
              </p>
              <span className="font-mono text-[15px] font-bold" style={{ color: accent }}>{preview.verdict.rating}/100</span>
            </div>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-white/45">{preview.verdict.headline}</p>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href={`/analytics/${product.id}`}
              onClick={() => say(`Opening ${product.name} — pick your customizer, and the six steps will run to a verdict. First two steps are on the house!`, "teal")}
              className="sweep group flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-head text-[12px] font-bold uppercase tracking-wider text-white transition active:scale-[0.98]"
              style={{ background: `linear-gradient(92deg, ${accent}, ${accent}CC)`, boxShadow: `0 8px 26px ${accent}45` }}>
              Open analytics
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            {owned ? (
              <span className="flex items-center gap-1.5 rounded-xl border border-[#8BFF6B]/35 bg-[#8BFF6B]/10 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8BFF6B]">
                <Check className="h-3.5 w-3.5" /> unlocked
              </span>
            ) : (
              <span className="flex items-center gap-1.5 rounded-xl border border-[#FFD23F]/35 bg-[#FFD23F]/10 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#FFD23F]">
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
  const { say } = useAssistant();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.96) 0%, rgba(7,12,24,0.98) 100%)" }}>
        <motion.span className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${config.accent}30, transparent 70%)` }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.85, 0.5] }} transition={{ duration: 5, repeat: Infinity }} />

        <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.26em]"
              style={{ borderColor: `${config.accent}55`, color: config.accent, background: `${config.accent}12` }}>
              <Sparkles className="h-3 w-3" /> {config.eyebrow}
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.6 }}
              className="mt-4 font-display text-[34px] font-black leading-[1.05] tracking-tight text-white sm:text-[52px]">
              {config.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="text-gradient-warm">{config.title.split(" ").slice(-1)}</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}
              className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/60">
              {config.what}
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.46 }}
              className="glass mt-6 rounded-2xl p-5">
              <p className="flex items-center gap-2 font-display text-[10.5px] font-bold uppercase tracking-[0.26em]" style={{ color: config.accent }}>
                <Compass className="h-3.5 w-3.5" /> How to use this hub
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {config.how.map((h, i) => (
                  <div key={i} className="flex gap-2.5">
                    <span className="font-mono text-[12px] font-bold" style={{ color: `${config.accent}` }}>{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-[12px] leading-snug text-white/60">{h}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 0.7 }}
            className="relative lg:col-span-2">
            <div className="anim-float relative overflow-hidden rounded-3xl border border-white/12"
              style={{ boxShadow: `0 24px 70px rgba(0,0,0,0.5), 0 0 50px ${config.accent}26` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={config.heroImage} alt={config.title} className="h-64 w-full object-cover sm:h-80" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#070C18] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-white/85">{config.why}</p>
                <span className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-black" style={{ background: config.accent }}>F1 2026</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============ PRODUCTS ============ */}
      {config.modules.map((m, i) => (
        <div key={m.id} className="mt-10">
          <ProductCard product={m} accent={config.accent} index={i} />
          {i < config.modules.length - 1 && (
            <div className="mt-8">
              {i === 0 && config.quote ? (
                <WhiteQuotePanel
                  photo={config.quote.photo} quote={config.quote.quote} who={config.quote.who}
                  where={config.quote.where} chip={config.quote.chip} accent={config.accent}
                />
              ) : (
                <Titbits facts={config.facts[i % config.facts.length]} accent={config.accent} label={`${config.title} · Titbits`} />
              )}
              {i === 0 && config.quote?.drivers?.length ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-white/30">meet the drivers</span>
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
            Love the free previews? <span className="font-semibold text-[#FFD23F]">$18/month</span> unlocks all 15 products,
            every verdict and unlimited PDFs.
          </p>
          <Link href="/premium" className="sweep rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-3.5 py-1.5 font-head text-[11px] font-bold uppercase tracking-wider text-[#0A0D12] transition hover:brightness-110">
            Compare plans
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[12px] text-white/40">
        <ChevronRight className="h-3.5 w-3.5" style={{ color: config.accent }} />
        Every product runs on its own page — customizer, animated steps, verdict card and premium PDF export.
      </div>
    </div>
  );
}
