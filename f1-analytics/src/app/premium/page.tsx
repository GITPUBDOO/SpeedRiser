"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { motion as m } from "framer-motion";
import { Crown, Check, X, Zap, FileDown, Sparkles, Gift, ShieldCheck, Infinity as InfIcon, CalendarDays, Newspaper, Gauge } from "lucide-react";
import { useAssistant } from "@/components/ui/Assistant";
import { useEffect, useState } from "react";

const PLANS = [
  {
    name: "Free Explorer", price: "$0", per: "forever", accent: "#4D9FFF",
    tag: "Taste the grid",
    features: [
      { t: "Home dashboard & newsroom", ok: true },
      { t: "2026 race calendar (all 23 races)", ok: true },
      { t: "First 2 steps of every product", ok: true },
      { t: "Step 3-6 analytics steps", ok: false },
      { t: "Final verdict cards", ok: false },
      { t: "Premium PDF reports", ok: false },
      { t: "VELO AI companion pro-tips", ok: false },
      { t: "2027 calendar data as it drops", ok: false },
    ],
  },
  {
    name: "Single Product", price: "$4", per: "per product · yours forever", accent: "#FF8A3B", popular: false,
    tag: "One deep dive, unlocked",
    features: [
      { t: "Home dashboard & newsroom", ok: true },
      { t: "2026 race calendar (all 23 races)", ok: true },
      { t: "First 2 steps of every product", ok: true },
      { t: "ALL 6 steps of ONE product", ok: true },
      { t: "That product's verdict card", ok: true },
      { t: "That product's premium PDF", ok: true },
      { t: "Unlimited re-runs & re-customises", ok: true },
      { t: "All other products unlocked", ok: false },
    ],
  },
  {
    name: "Monthly Premium", price: "$18", per: "per month · everything", accent: "#FFD23F", popular: true,
    tag: "The whole grid, unlimited",
    features: [
      { t: "Home dashboard & newsroom", ok: true },
      { t: "2026 race calendar (all 23 races)", ok: true },
      { t: "First 2 steps of every product", ok: true },
      { t: "ALL 6 steps of ALL 15 products", ok: true },
      { t: "Every verdict card", ok: true },
      { t: "Unlimited premium PDF exports", ok: true },
      { t: "VELO AI companion pro-tips", ok: true },
      { t: "2027 calendar data as it drops", ok: true },
    ],
  },
];

const CHART_BARS = [
  { label: "Free", value: 20, color: "#4D9FFF", sub: "2 of 6 steps · no PDF" },
  { label: "$4 product", value: 62, color: "#FF8A3B", sub: "1 product · full + PDF" },
  { label: "$18 premium", value: 100, color: "#FFD23F", sub: "15 products · unlimited PDFs" },
];

export default function PremiumPage() {
  const { say } = useAssistant();
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => say(
      "Here's the honest maths: $4 unlocks ONE product forever — perfect if you only need Tyre Decoder. But $18/month unlocks all 15 products, unlimited PDFs and 2027 data the moment it exists. The comparison chart below shows every difference!",
      "pink"
    ), 2400);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.96), rgba(7,12,24,0.98))" }}>
        <motion.span className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, #FFD23F2E, transparent 70%)" }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 5.5, repeat: Infinity }} />
        <div className="relative px-6 py-12 text-center sm:px-10 sm:py-16">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD23F]/40 bg-[#FFD23F]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.26em] text-[#FFD23F]">
            <Crown className="h-3 w-3" /> Premium — the fast lane
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}
            className="mx-auto mt-4 max-w-2xl font-display text-[32px] font-black leading-[1.08] tracking-tight text-white sm:text-[48px]">
            Analytics that make you the smartest fan in the room
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="mx-auto mt-4 max-w-xl text-[14px] leading-relaxed text-white/55">
            $4 unlocks a single analytics product forever. $18/month unlocks the entire grid —
            all 15 products, unlimited verdict PDFs, and 2027 data the moment it exists.
          </motion.p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-[11px] text-white/45">
            {[[ShieldCheck, "Cancel anytime"], [Zap, "Instant unlock"], [FileDown, "PDFs included"]].map(([Icon, t]: any, i) => (
              <span key={i} className="glass flex items-center gap-1.5 rounded-full px-3 py-1.5"><Icon className="h-3.5 w-3.5 text-[#27F4D2]" /> {t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT $ GETS YOU — bar chart */}
      <section className="mt-10">
        <h2 className="text-center font-display text-[15px] font-bold uppercase tracking-[0.24em] text-white/80">What your money unlocks</h2>
        <div className="mx-auto mt-6 grid max-w-4xl gap-4 md:grid-cols-3">
          {CHART_BARS.map((b, i) => (
            <motion.div key={b.label} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="lift rounded-2xl border border-white/10 bg-[#0B1220]/85 p-5 text-center">
              <p className="font-display text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: b.color }}>{b.label}</p>
              <div className="mx-auto mt-4 h-40 w-full max-w-[180px] rounded-xl bg-white/5 p-2">
                <div className="flex h-full items-end">
                  <motion.div initial={{ height: 0 }} whileInView={{ height: `${b.value}%` }} viewport={{ once: true }}
                    transition={{ duration: 1.1, delay: 0.25 + i * 0.15, ease: "easeOut" }}
                    className="w-full rounded-lg"
                    style={{ background: `linear-gradient(180deg, ${b.color}, ${b.color}66)`, boxShadow: `0 0 24px ${b.color}44` }}>
                    <p className="pt-2 font-mono text-[15px] font-bold text-black/70">{b.value}%</p>
                  </motion.div>
                </div>
              </div>
              <p className="mt-3 text-[11.5px] text-white/50">{b.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* COMPARISON TABLE */}
      <section className="mt-12">
        <h2 className="text-center font-display text-[15px] font-bold uppercase tracking-[0.24em] text-white/80">Everything, side by side</h2>
        <div className="mx-auto mt-6 grid max-w-6xl gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.55 }}
              className={`relative rounded-3xl border p-6 ${p.popular ? "border-[#FFD23F]/50 bg-gradient-to-b from-[#FFD23F]/10 to-[#0B1220]" : "border-white/10 bg-[#0B1220]/85"}`}
              style={p.popular ? { boxShadow: "0 0 44px rgba(255,210,63,0.16)" } : undefined}>
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-3 py-1 font-head text-[10px] font-black uppercase tracking-widest text-black">
                  Most popular
                </span>
              )}
              <p className="font-head text-[13px] font-bold uppercase tracking-[0.18em]" style={{ color: p.accent }}>{p.tag}</p>
              <p className="mt-2 font-display text-[22px] font-black text-white">{p.name}</p>
              <div className="mt-3 flex items-end gap-1.5">
                <span className="font-mono text-[40px] font-bold leading-none" style={{ color: p.accent }}>{p.price}</span>
                <span className="pb-1 text-[11px] text-white/40">{p.per}</span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((f, k) => (
                  <motion.li key={f.t} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    transition={{ delay: 0.15 + k * 0.05 }} className="flex items-start gap-2.5 text-[12.5px] leading-snug">
                    {f.ok
                      ? <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent }} />
                      : <X className="mt-0.5 h-4 w-4 shrink-0 text-white/20" />}
                    <span className={f.ok ? "text-white/75" : "text-white/28"}>{f.t}</span>
                  </motion.li>
                ))}
              </ul>
              <button onClick={() => setPicked(p.name)}
                className={`sweep mt-6 w-full rounded-xl py-3 font-head text-[13px] font-bold uppercase tracking-wider transition active:scale-[0.98] ${p.popular ? "bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] text-black" : "border border-white/15 bg-white/5 text-white hover:bg-white/10"}`}
                style={!p.popular && p.price !== "$0" ? { borderColor: `${p.accent}66`, color: p.accent } : undefined}>
                {picked === p.name ? "✓ Added to your garage" : p.price === "$0" ? "Current plan" : `Get ${p.name}`}
              </button>
            </motion.div>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-xl text-center text-[11px] leading-relaxed text-white/35">
          Payments are processed securely. $4 products are yours forever — including future re-runs on 2027 data.
          Monthly premium cancels in one click, no questions, no grid penalty.
        </p>
      </section>

      {/* PREMIUM PERKS STRIP */}
      <section className="mt-12 grid gap-4 md:grid-cols-4">
        {[
          { icon: Gauge, t: "15 deep products", d: "Tyres to titles — every analytics engine, unlimited runs", c: "#27F4D2" },
          { icon: FileDown, t: "Premium PDFs", d: "Verdict reports with your selections, ready to share", c: "#FFD23F" },
          { icon: Sparkles, t: "VELO AI tips", d: "Contextual pro-tips as you move through every step", c: "#FF7AC8" },
          { icon: CalendarDays, t: "2027 wired", d: "Calendar data flows into your premium view first", c: "#4D9FFF" },
        ].map((k, i) => (
          <motion.div key={k.t} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.09 }} className="glass lift rounded-2xl p-5">
            <k.icon className="h-5 w-5" style={{ color: k.c }} />
            <p className="mt-3 font-head text-[14px] font-bold text-white">{k.t}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-white/50">{k.d}</p>
          </motion.div>
        ))}
      </section>

      <div className="mt-12 text-center">
        <Link href="/" className="text-[12.5px] text-white/45 transition hover:text-white">
          ← Back to the paddock
        </Link>
      </div>
    </div>
  );
}
