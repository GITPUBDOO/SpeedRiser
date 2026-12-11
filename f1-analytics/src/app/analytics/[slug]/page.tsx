"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronRight, Compass, SearchX } from "lucide-react";
import { getProduct, hubOf, PRODUCTS, PRICE_PER_PRODUCT, PRICE_MONTHLY } from "@/lib/analytics/registry";
import { AnalyticsRunner } from "@/components/analytics/AnalyticsRunner";
import { Titbits } from "@/components/ui/Tidbit";
import { usePremium } from "@/components/ui/Premium";
import { useAssistant } from "@/components/ui/Assistant";

function ProductPageInner() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProduct(String(slug));
  const { has } = usePremium();
  const { say } = useAssistant();

  if (!product) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-6 py-28 text-center">
        <SearchX className="h-12 w-12 text-white/25" />
        <h1 className="font-display text-2xl font-black text-white">Product not found</h1>
        <p className="text-[13.5px] text-white/50">
          That analytics product isn&apos;t on the 2026 grid. Browse the hubs — every product lives in one of the five sections.
        </p>
        <Link href="/" className="sweep rounded-xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-5 py-2.5 font-head text-[12px] font-bold uppercase tracking-wider text-white">
          Back to the home grid
        </Link>
      </div>
    );
  }

  const hub = hubOf(product.hubSlug)!;
  const siblings = PRODUCTS.filter(p => p.hubSlug === product.hubSlug && p.slug !== product.slug);
  const owned = has(product.config.name);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      {/* breadcrumb + unlock state */}
      <motion.nav
        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-white/8 bg-[#0B111C]/70 px-4 py-2.5 backdrop-blur"
      >
        <Link href={`/${product.hubSlug}`} className="flex items-center gap-1.5 text-[11.5px] font-semibold text-white/55 transition hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> {hub.name}
        </Link>
        <ChevronRight className="h-3 w-3 text-white/25" />
        <span className="text-[11.5px] font-semibold" style={{ color: product.accent }}>{product.config.name}</span>
        <span className="ml-auto flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/40">
          {owned ? (
            <span className="rounded-full border border-[#8BFF6B]/35 bg-[#8BFF6B]/10 px-2.5 py-1 font-bold text-[#8BFF6B]">unlocked</span>
          ) : (
            <>
              <span className="rounded-full border border-[#27F4D2]/30 bg-[#27F4D2]/10 px-2.5 py-1 font-bold text-[#27F4D2]">first 2 steps free</span>
              <Link href="/premium" className="rounded-full border border-[#FFD23F]/35 bg-[#FFD23F]/10 px-2.5 py-1 font-bold text-[#FFD23F] transition hover:bg-[#FFD23F]/20">
                ${PRICE_PER_PRODUCT} product · ${PRICE_MONTHLY}/mo premium
              </Link>
            </>
          )}
        </span>
      </motion.nav>

      {/* product hero band */}
      <motion.section
        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.08 }}
        className="relative mb-7 overflow-hidden rounded-[24px] border border-white/10 p-6 sm:p-8"
        style={{
          background: `linear-gradient(115deg, ${product.accent}16 0%, rgba(10,15,26,0.96) 42%)`,
          boxShadow: `0 18px 60px rgba(0,0,0,0.4)`,
        }}
      >
        <motion.span className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${product.accent}2e, transparent 70%)` }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 5, repeat: Infinity }} />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.3em]" style={{ color: product.accent }}>
              <Compass className="h-3.5 w-3.5" /> premium analytics product · {hub.name}
            </p>
            <h1 className="mt-2 font-display text-[30px] font-black leading-tight tracking-tight text-white sm:text-[40px]">
              {product.config.name}
            </h1>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/60">{product.config.tagline}</p>
          </div>
          <div className="flex flex-col items-start gap-1.5">
            <span className="rounded-full px-3 py-1 font-mono text-[11px] font-bold text-[#0A0D12]" style={{ background: product.accent }}>
              {product.config.id}
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/35">product {product.slug}</span>
          </div>
        </div>
      </motion.section>

      {/* the runner: chooser → gated steps → verdict → PDF */}
      <AnalyticsRunner config={product.config} />

      {/* siblings */}
      <section className="mt-12">
        <p className="mb-4 flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.26em] text-white/45">
          More from {hub.name} <ChevronRight className="h-3.5 w-3.5" style={{ color: product.accent }} />
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {siblings.map((s, i) => (
            <motion.div key={s.slug}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}>
              <Link href={`/analytics/${s.slug}`}
                onClick={() => say(`Switching to ${s.config.name} — same hub, different weapon.`, "green")}
                className="lift group flex h-full flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#0D1420]/80 p-5 transition hover:border-white/25">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-[15px] font-bold text-white transition group-hover:text-glow-teal">{s.config.name}</h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 transition group-hover:border-white/30">
                    <ArrowRight className="h-4 w-4 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white" />
                  </span>
                </div>
                <p className="text-[12px] leading-relaxed text-white/50">{s.config.tagline}</p>
                <div className="mt-auto flex items-center gap-2 pt-1">
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-widest" style={{ color: s.accent }}>
                    deep run
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-white/30">
                    {has(s.config.name) ? "owned" : "first 2 steps free"}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="mt-10">
        <Titbits accent={product.accent} label="Titbits · while you're here" />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-[12px] text-white/45">
        <Link href={`/${product.hubSlug}`} className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 font-semibold text-white/65 transition hover:border-white/25 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {hub.name} storefront
        </Link>
        <Link href="/premium" className="rounded-xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-4 py-2 font-head text-[11px] font-bold uppercase tracking-wider text-[#0A0D12] transition hover:brightness-110">
          Unlock everything
        </Link>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-40">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-4">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-[#E10600]" />
          <span className="font-head text-[13px] font-semibold text-white/60">Loading the analytics module…</span>
        </div>
      </div>
    }>
      <ProductPageInner />
    </Suspense>
  );
}
