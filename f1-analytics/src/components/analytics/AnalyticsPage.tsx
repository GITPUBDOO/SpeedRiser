"use client";

import { motion } from "framer-motion";
import { ChevronRight, Compass, Sparkles } from "lucide-react";
import type { AnalyticsConfig } from "@/lib/analytics/types";
import { AnalyticsRunner } from "@/components/analytics/AnalyticsRunner";
import { TidbitPanel } from "@/components/ui/Tidbit";
import { useAssistant } from "@/components/ui/Assistant";
import { useEffect } from "react";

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
}

export default function AnalyticsPage({ config }: { config: PageConfig }) {
  const { say } = useAssistant();

  useEffect(() => {
    const t = setTimeout(() => say(
      `${config.title} has three analytics products: ${config.modules.map(m => m.name).join(", ")}. Each starts with a customizer — pick your race, drivers or cars, then watch the steps run to a verdict. PDF export is on every verdict card!`,
      "teal"
    ), 2600);
    return () => clearTimeout(t);
  }, [config, say]);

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
                <Compass className="h-3.5 w-3.5" /> How to use this page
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
            <div className="anim-float relative overflow-hidden rounded-3xl border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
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

      {/* ============ MODULES ============ */}
      {config.modules.map((m, i) => (
        <div key={m.id}>
          <div className="mt-12">
            <AnalyticsRunner config={m} />
          </div>
          {i < config.modules.length - 1 && (
            <div className="mt-10">
              <TidbitPanel facts={config.facts[i % config.facts.length]} accent={config.accent} label={`${config.title} tidbit`} />
            </div>
          )}
        </div>
      ))}

      {/* page footer nav hint */}
      <div className="mt-14 flex flex-wrap items-center justify-center gap-2 text-[12px] text-white/40">
        <ChevronRight className="h-3.5 w-3.5" style={{ color: config.accent }} />
        Every product on this page ends with a verdict card and a premium PDF export — build your collection.
      </div>
    </div>
  );
}
