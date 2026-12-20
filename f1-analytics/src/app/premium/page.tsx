"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { motion as m } from "framer-motion";
import { Crown, Check, X, Zap, FileDown, Sparkles, ShieldCheck, CalendarDays, Gauge, Lock } from "lucide-react";
import { useAssistant } from "@/components/ui/Assistant";
import { usePremium } from "@/components/ui/Premium";
import { CheckoutPanel } from "@/components/payments/CheckoutPanel";
import { useEffect, useState } from "react";

const PRODUCTS: { name: string; page: string }[] = [
  { name: "Tyre Decoder", page: "/race-center" },
  { name: "Race Pace Lab", page: "/race-center" },
  { name: "Overtake Radar", page: "/race-center" },
  { name: "Team Form Cycle", page: "/paddock-corner" },
  { name: "Development War Room", page: "/paddock-corner" },
  { name: "Points Efficiency Engine", page: "/paddock-corner" },
  { name: "Driver DNA Print", page: "/drivers-lounge" },
  { name: "Qualifying Mastery", page: "/drivers-lounge" },
  { name: "Team-mate Duel", page: "/drivers-lounge" },
  { name: "Aero Balance Lab", page: "/cars-garage" },
  { name: "Power Unit Gauge", page: "/cars-garage" },
  { name: "Setup Matrix", page: "/cars-garage" },
  { name: "Title Race Tracker", page: "/season-pulse" },
  { name: "Momentum Forecast", page: "/season-pulse" },
  { name: "Points Pyramid", page: "/season-pulse" },
];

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
      { t: "Charts Catalogue + exact PDF print", ok: false },
      { t: "Mr. Prix paddock pro-tips", ok: false },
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
      { t: "Charts Catalogue + exact PDF print", ok: true },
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
      { t: "ALL 6 steps across Riser's Analytics", ok: true },
      { t: "Every verdict card", ok: true },
      { t: "Charts Catalogue + exact PDF print", ok: true },
      { t: "Unlimited premium PDF exports", ok: true },
      { t: "Mr. Prix paddock pro-tips", ok: true },
      { t: "2027 calendar data as it drops", ok: true },
    ],
  },
];

const CHART_BARS = [
  { label: "Free", value: 20, color: "#4D9FFF", sub: "2 of 6 steps · no PDF" },
  { label: "$4 product", value: 62, color: "#FF8A3B", sub: "1 product · full + PDF" },
  { label: "$18 premium", value: 100, color: "#FFD23F", sub: "Riser's Analytics · unlimited PDFs" },
];

export default function PremiumPage() {
  const { say } = useAssistant();
  const { premium, owned, unlockAll, unlockProduct, resetDemo } = usePremium();
  const [picked, setPicked] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => say(
      "Here's the honest maths: $4 unlocks ONE product forever — perfect if you only need Tyre Decoder. But $18/month unlocks all of Riser's Analytics, unlimited PDFs and 2027 data the moment it exists. The comparison chart below shows every difference!",
      "pink"
    ), 2400);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      {/* current plan status */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2 text-[12px]">
        {premium ? (
          <span className="glass-gold flex items-center gap-2 rounded-full px-4 py-1.5 font-head font-bold uppercase tracking-wider text-[#FFD23F]">
            <Crown className="h-3.5 w-3.5" /> Monthly Premium active — the whole grid is yours
          </span>
        ) : owned.length > 0 ? (
          <span className="glass-teal flex items-center gap-2 rounded-full px-4 py-1.5 font-head font-bold uppercase tracking-wider text-[#27F4D2]">
            <Check className="h-3.5 w-3.5" /> {owned.length} product{owned.length > 1 ? "s" : ""} in your garage
          </span>
        ) : (
          <span className="glass flex items-center gap-2 rounded-full px-4 py-1.5 font-head font-bold uppercase tracking-wider text-white/85">
            <Lock className="h-3.5 w-3.5" /> Free Explorer — 2 free steps inside every product
          </span>
        )}
      </div>
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10"
        style={{ background: "linear-gradient(120deg, rgba(13,21,38,0.96), rgba(7,12,24,0.98))" }}>
        <motion.span className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, #FFD23F2E, transparent 70%)" }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 5.5, repeat: Infinity }} />
        <div className="relative px-6 py-12 text-center sm:px-10 sm:py-16">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD23F]/40 bg-[#FFD23F]/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.26em] text-[#FFD23F]">
            <Crown className="h-3 w-3" /> Premium — the fast lane
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }}
            className="mx-auto mt-4 max-w-2xl font-display text-[32px] font-black leading-[1.08] tracking-tight text-white sm:text-[48px]">
            Analytics that make you the smartest fan in the room
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="mx-auto mt-4 max-w-xl text-[14px] leading-relaxed text-white/85">
            $4 unlocks a single analytics product forever. $18/month unlocks the entire grid —
            all of Riser's Analytics, unlimited verdict PDFs, and 2027 data the moment it exists.
          </motion.p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-[12px] text-white/80">
            {([["Cancel anytime", ShieldCheck], ["Instant unlock", Zap], ["PDFs included", FileDown]] as const).map(([t, Icon], i) => (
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
              <p className="mt-3 text-[12px] text-white/85">{b.sub}</p>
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
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-3 py-1 font-head text-[12px] font-black uppercase tracking-widest text-black">
                  Most popular
                </span>
              )}
              <p className="font-head text-[13px] font-bold uppercase tracking-[0.18em]" style={{ color: p.accent }}>{p.tag}</p>
              <p className="mt-2 font-display text-[22px] font-black text-white">{p.name}</p>
              <div className="mt-3 flex items-end gap-1.5">
                <span className="font-mono text-[40px] font-bold leading-none" style={{ color: p.accent }}>{p.price}</span>
                <span className="pb-1 text-[12px] text-white/80">{p.per}</span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((f, k) => (
                  <motion.li key={f.t} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    transition={{ delay: 0.15 + k * 0.05 }} className="flex items-start gap-2.5 text-[12.5px] leading-snug">
                    {f.ok
                      ? <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent }} />
                      : <X className="mt-0.5 h-4 w-4 shrink-0 text-white/75" />}
                    <span className={f.ok ? "text-white/75" : "text-white/28"}>{f.t}</span>
                  </motion.li>
                ))}
              </ul>
              <button
                onClick={() => {
                  setPicked(p.name);
                  if (p.price === "$0") { resetDemo(); setPickerOpen(false); say("Back to Free Explorer — you'll keep 2 free steps in every product. Upgrade again anytime!", "teal"); }
                  else if (p.price === "$4") { setPickerOpen(v => !v); }
                  else { unlockAll(); setPickerOpen(false); say("Monthly Premium unlocked — all of Riser's Analytics, every verdict, unlimited PDFs and 2027 data the moment it lands. Welcome to the fast lane!", "gold"); }
                }}
                className={`sweep mt-6 w-full rounded-xl py-3 font-head text-[13px] font-bold uppercase tracking-wider transition active:scale-[0.98] ${p.popular ? "bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] text-black" : "border border-white/15 bg-white/5 text-white hover:bg-white/10"}`}
                style={!p.popular && p.price !== "$0" ? { borderColor: `${p.accent}66`, color: p.accent } : undefined}>
                {premium && p.price === "$18"
                  ? "✓ Active — enjoy the grid"
                  : p.price === "$0" && !premium && owned.length === 0
                    ? "Current plan"
                    : p.price === "$4"
                      ? pickerOpen ? "Close the garage picker ↑" : "Pick your product →"
                      : `Get ${p.name}`}
              </button>
            </motion.div>
          ))}
        </div>

        {/* $4 product picker — the garage door */}
        <m.div
          initial={false}
          animate={{ height: pickerOpen ? "auto" : 0, opacity: pickerOpen ? 1 : 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="mx-auto mt-6 max-w-6xl rounded-3xl border border-[#FF8A3B]/25 bg-[#0B1220]/90 p-6">
            <p className="text-center font-head text-[14px] font-bold uppercase tracking-[0.2em] text-[#FF8A3B]">Pick your product — $4 unlocks one, forever</p>
            <p className="mx-auto mt-1.5 max-w-lg text-center text-[12px] text-white/80">
              Every product below runs 6 steps of animated analytics and a verdict with PDF export.
              Choose the one you love; come back for the rest anytime.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PRODUCTS.map((pr, i) => {
                const ownedOne = premium || owned.includes(pr.name);
                return (
                  <motion.div key={pr.name} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition ${ownedOne ? "border-[#8BFF6B]/40 bg-[#8BFF6B]/8" : picked === pr.name ? "border-[#FFD23F]/60 bg-[#FFD23F]/10" : "border-white/10 bg-white/[0.03] hover:border-[#FF8A3B]/50 hover:bg-[#FF8A3B]/8"}`}>
                    <span className="text-[12.5px] font-semibold text-white/85">{pr.name}</span>
                    {ownedOne ? (
                      <Link href={pr.page} className="flex items-center gap-1 rounded-full bg-[#8BFF6B]/15 px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-[#8BFF6B] transition hover:bg-[#8BFF6B]/25">
                        Open <Zap className="h-3 w-3" />
                      </Link>
                    ) : (
                      <button onClick={() => { setPicked(pr.name); unlockProduct(pr.name); say(`${pr.name} unlocked — forever! All 6 steps, the verdict and PDF exports are live. Tap Open to jump straight in.`, "green"); }}
                        className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-[#0A0D12] transition hover:brightness-110 active:scale-95">
                        <Crown className="h-3 w-3" /> $4
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
            {owned.length > 0 && !premium && (
              <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-[12px] text-white/80">
                In your garage: {owned.join(" · ")}
                <button onClick={() => { resetDemo(); say("Garage cleared — demoing the free state again.", "teal"); }}
                  className="rounded-full border border-white/12 px-2.5 py-1 text-[12px] text-white/85 transition hover:text-white">
                  Reset demo
                </button>
              </p>
            )}
          </div>
        </m.div>

        <p className="mx-auto mt-5 max-w-xl text-center text-[12px] leading-relaxed text-white/75">
          Payments are processed securely. $4 products are yours forever — including future re-runs on 2027 data.
          Monthly premium cancels in one click, no questions, no grid penalty.
        </p>
      </section>

      {/* REAL FIREBASE AUTH + STRIPE & RAZORPAY CHECKOUT */}
      <CheckoutPanel />

      {/* PREMIUM PERKS STRIP */}
      <section className="mt-12 grid gap-4 md:grid-cols-4">
        {[
          { icon: Gauge, t: "Riser's Analytics Suite", d: "Tyres to titles — every analytics engine, unlimited runs", c: "#22C55E" },
          { icon: FileDown, t: "Premium PDFs", d: "Verdict reports with your selections, ready to share", c: "#FACC15" },
          { icon: Sparkles, t: "Mr. Prix tips", d: "Contextual pro-tips as you move through every step", c: "#F97316" },
          { icon: CalendarDays, t: "Official race archive", d: "Source-linked 2026 calendar and results", c: "#3B82F6" },
        ].map((k, i) => (
          <motion.div key={k.t} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.09 }} className="glass lift rounded-2xl p-5">
            <k.icon className="h-5 w-5" style={{ color: k.c }} />
            <p className="mt-3 font-head text-[14px] font-bold text-white">{k.t}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-white/85">{k.d}</p>
          </motion.div>
        ))}
      </section>

      <div className="mt-12 text-center">
        <Link href="/" className="text-[12.5px] text-white/80 transition hover:text-white">
          ← Back to the paddock
        </Link>
      </div>
    </div>
  );
}
