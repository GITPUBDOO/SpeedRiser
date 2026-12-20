"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Check, Clock, Compass, Eye, Flame, Newspaper, Share2, ShieldCheck, Sparkles, TrendingUp, Zap,
} from "lucide-react";
import type { VerifiedNewsItem } from "@/lib/live/newsPipeline";
import { buildEditorialArticle } from "@/lib/live/editorialEngine";
import { GlowReveal, Odometer } from "@/components/ui/MotionPrimitives";

export function StoryDetailClient({ slug }: { slug: string }) {
  const [articles, setArticles] = useState<VerifiedNewsItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/f1/news", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed");
        const json = (await res.json()) as { articles: VerifiedNewsItem[] };
        if (active) setArticles(json.articles ?? []);
      } catch {
        if (active) setArticles([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [slug]);

  const { article, related } = useMemo(() => {
    if (!articles || articles.length === 0) return { article: null, related: [] as VerifiedNewsItem[] };
    const found = articles.find(a => a.slug === slug) ?? null;
    if (!found) return { article: null, related: articles.slice(0, 3) };
    const sameDesk = articles.filter(a => a.slug !== slug && a.desk === found.desk);
    const others = articles.filter(a => a.slug !== slug && a.desk !== found.desk);
    return {
      article: buildEditorialArticle(found, articles),
      related: [...sameDesk, ...others].slice(0, 3),
    };
  }, [articles, slug]);

  const copyShot = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      /* clipboard denied */
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="shimmer-line h-4 w-36 rounded-full" />
        <div className="shimmer-line mt-6 h-12 w-full rounded-xl" />
        <div className="shimmer-line mt-3 h-12 w-4/5 rounded-xl" />
        <div className="shimmer-line mt-8 h-56 w-full rounded-3xl" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-6 py-24 text-center">
        <Newspaper className="h-11 w-11 text-white/75" />
        <h1 className="font-display text-2xl font-black text-white">Story rotated off the live wire</h1>
        <p className="max-w-md text-[13.5px] leading-relaxed text-white/85">
          The live newsroom refreshes automatically as new F1 stories arrive. Head back to the Newsroom to read the latest SPEEDRISER briefings.
        </p>
        <Link
          href="/newsroom"
          className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-5 py-2.5 font-head text-[12px] font-bold uppercase tracking-wider text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Newsroom
        </Link>
      </div>
    );
  }

  const publishedLabel = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "SPEEDRISER Archive";

  const copyAllShots = () => {
    const caption = [
      `🏎️ ${article.headline}`,
      ``,
      ...article.pitstopShots.map(s => `${s.num} · ${s.kicker.toUpperCase()}: ${s.body}`),
      ``,
      `Read the full breakdown on SPEEDRISER · #F1 #Formula1 #SPEEDRISER`,
    ].join("\n");
    void copyShot("all", caption);
  };

  return (
    <article className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6">
      {/* back breadcrumb */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-wrap items-center justify-between gap-3"
      >
        <Link
          href="/newsroom"
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-head text-[12px] font-bold text-white/75 transition hover:border-[#27F4D2]/40 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Newsroom
        </Link>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] text-white/80">
            <span className="rounded-full border border-[#FFD23F]/40 bg-[#FFD23F]/10 px-2.5 py-0.5 font-bold text-[#FFD23F]">{article.byline}</span>
            <Clock className="h-3.5 w-3.5" /> {article.wordCount} words · {publishedLabel}
          </div>
      </motion.div>

      {/* EDITORIAL HERO */}
      <motion.header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden rounded-[28px] border border-white/10 p-6 sm:p-10"
        style={{ background: "linear-gradient(135deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${article.productBridge.color}2e, transparent 70%)` }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 6, repeat: Infinity }}
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#E10600]/45 bg-[#E10600]/15 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.22em] text-[#FF6B62]">
              {article.kicker}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#27F4D2]/35 bg-[#27F4D2]/10 px-2.5 py-1 text-[12px] font-bold text-[#27F4D2]">
              <BadgeCheck className="h-3 w-3" /> {article.verificationLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FFD23F]/35 bg-[#FFD23F]/10 px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-[#FFD23F]">
              <Flame className="h-3 w-3" /> {article.importanceLabel}
            </span>
          </div>

          <h1 className="mt-5 font-display text-[26px] font-black leading-[1.1] tracking-tight text-white sm:text-[38px]">
            {article.headline}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/65">
            {article.deck}
          </p>

          {/* impact bar */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#070C18]/65 p-4">
            <div className="flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.18em]">
              <span className="text-white/85">SPEEDRISER Relevance &amp; Impact Score</span>
              <span className="font-mono text-[15px] text-[#27F4D2]">
                <Odometer value={article.importanceScore} suffix="/100" />
              </span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/8">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${article.importanceScore}%` }}
                transition={{ duration: 1.1, delay: 0.2, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#E10600] via-[#FFD23F] to-[#27F4D2]"
              />
            </div>
          </div>
        </div>
      </motion.header>

      {/* THE THIN LINE (sleek strip: editorial stance + source confidence) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-5 flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#0A1120]/80 px-4 py-3 text-[12px] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <p className="flex items-center gap-2 font-semibold text-white/80">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FFD23F]" />
          <span>{article.thinLine.stance}</span>
        </p>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-bold ${article.thinLine.corroborated
              ? "border-[#8BFF6B]/35 bg-[#8BFF6B]/10 text-[#8BFF6B]"
              : "border-white/15 bg-white/[0.04] text-white/85"
            }`}
        >
          <ShieldCheck className="h-3 w-3" /> {article.thinLine.confidence}
        </span>
      </motion.div>

      {/* BY THE NUMBERS */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {article.stats.map((s, i) => (
          <GlowReveal key={s.label} color={s.color} delay={i * 0.06} className="rounded-2xl">
            <div className="glass h-full rounded-2xl p-4">
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-white/80">{s.label}</p>
              <p className="mt-2 font-mono text-[16px] font-bold leading-tight text-white">{s.value}</p>
              <p className="mt-1 text-[12px] text-white/80">{s.sub}</p>
            </div>
          </GlowReveal>
        ))}
      </section>

      {/* THE BRIEFING — FULL 350+ WORD WRITE-UP */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass mt-8 rounded-3xl p-6 sm:p-9"
      >
        <p className="flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.24em] text-[#27F4D2]">
          <Newspaper className="h-3.5 w-3.5" /> The Briefing · {article.wordCount} Words, Zero Fluff
        </p>
        <div className="mt-5 space-y-5 text-[15.5px] leading-[1.8] text-white/88">
          {article.storyParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        {article.featuredQuote && (
          <blockquote
            className="mt-6 rounded-2xl border-l-4 bg-white/[0.04] px-5 py-4"
            style={{ borderColor: article.featuredQuote.color }}
          >
            <p className="font-head text-[15px] font-semibold italic leading-relaxed text-white">
              &ldquo;{article.featuredQuote.text}&rdquo;
            </p>
            <footer className="mt-2 font-mono text-[12px] text-white/80">
              — <span className="font-bold" style={{ color: article.featuredQuote.color }}>{article.featuredQuote.who}</span> · {article.featuredQuote.where}
            </footer>
          </blockquote>
        )}
      </motion.section>

      {/* PITSTOP SHOTS — 6 QUIRKY, SOCIAL-READY SNIPPETS */}
      <section id="pitstop-shots" className="mt-10 scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD23F] to-[#FF8A3B] text-[#070C18]">
              <Zap className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <div>
              <h2 className="font-display text-[16px] font-black uppercase tracking-[0.18em] text-white">
                Pitstop Shots
              </h2>
              <p className="text-[12px] text-white/85">
                6 bite-sized takeaways built to save &amp; share on Instagram, Facebook &amp; X
              </p>
            </div>
          </div>
          <button
            onClick={copyAllShots}
            className="sweep ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#FFD23F]/35 bg-[#FFD23F]/10 px-3.5 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-[#FFD23F] transition hover:bg-[#FFD23F]/20"
          >
            {copiedId === "all" ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {copiedId === "all" ? "Copied caption!" : "Copy all 6 for social"}
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {article.pitstopShots.map((shot, i) => (
            <GlowReveal key={shot.num} color={shot.color} delay={i * 0.05} className="rounded-2xl">
              <div className="glass flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-black uppercase tracking-[0.22em]" style={{ color: shot.color }}>
                    {shot.num} · {shot.kicker}
                  </span>
                  <button
                    onClick={() => void copyShot(shot.num, `${shot.kicker.toUpperCase()} — ${shot.body}\n\nvia SPEEDRISER`)}
                    aria-label={`Copy ${shot.kicker}`}
                    className="rounded-full p-1 text-white/75 transition hover:bg-white/10 hover:text-white"
                  >
                    {copiedId === shot.num ? <Check className="h-3.5 w-3.5 text-[#8BFF6B]" /> : <Share2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <h3 className="mt-2 font-display text-[15px] font-bold leading-snug text-white">
                  {shot.title}
                </h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/68">
                  {shot.body}
                </p>
                {shot.linkedSlug && shot.linkedLabel && (
                  <Link
                    href={`/newsroom/${shot.linkedSlug}`}
                    className="mt-auto inline-flex items-center gap-1 pt-3 text-[12px] font-bold transition hover:brightness-125"
                    style={{ color: shot.color }}
                  >
                    {shot.linkedLabel} <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </GlowReveal>
          ))}
        </div>
      </section>

      {/* THE CRYSTAL LAP — WHAT TO WATCH NEXT */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass mt-8 rounded-3xl p-6 sm:p-7"
      >
        <p className="flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.24em] text-[#FF8A3B]">
          <Eye className="h-3.5 w-3.5" /> The Crystal Lap · What to Watch Next
        </p>
        <ul className="mt-4 space-y-3">
          {article.watchNext.map((w, i) => (
            <li key={i} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-white/75">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#FF8A3B]/20 font-mono text-[12px] font-bold text-[#FF8A3B]">
                {i + 1}
              </span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </motion.section>

      {/* LAB CHECK — CONNECTED ANALYTICS PRODUCT */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-8 overflow-hidden rounded-3xl border border-white/12 p-6 sm:p-8"
        style={{ background: `linear-gradient(120deg, ${article.productBridge.color}1c 0%, rgba(10,15,26,0.96) 58%)` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <p className="flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.24em]" style={{ color: article.productBridge.color }}>
              <Compass className="h-3.5 w-3.5" /> Lab Check · Pressure-test with data
            </p>
            <h3 className="mt-2 font-display text-[22px] font-black text-white">
              {article.productBridge.name}
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/65">
              {article.productBridge.pitch}
            </p>
          </div>
          <Link
            href={`/analytics/${article.productBridge.slug}`}
            className="sweep inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-head text-[13px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
            style={{ background: article.productBridge.color }}
          >
            Launch {article.productBridge.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.section>

      {/* MORE INSIDE SPEEDRISER */}
      {related.length > 0 && (
        <section className="mt-10">
          <p className="mb-4 flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.24em] text-white/80">
            <TrendingUp className="h-3.5 w-3.5 text-[#27F4D2]" /> More from SPEEDRISER Newsroom
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {related.map(item => (
              <Link
                key={item.slug}
                href={`/newsroom/${item.slug}`}
                className="lift glass flex min-w-0 flex-col rounded-2xl p-4"
              >
                <span className="text-[12px] font-bold uppercase tracking-wider text-white/80">{item.desk}</span>
                <p className="mt-2 line-clamp-3 font-display text-[13.5px] font-bold leading-snug text-white">
                  {item.displayTitle ?? item.title}
                </p>
                <span className="mt-auto pt-3 text-[12px] font-bold text-[#27F4D2]">
                  Read Pitstop Shots →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* SUBTLE SOURCE ATTRIBUTION AT BOTTOM */}
      <footer className="mt-10 border-t border-white/15 pt-5 text-[12.5px] leading-relaxed text-white/95">
        <p>
          Original briefing and <span className="font-semibold text-[#FFD23F]">Pitstop Shots</span> written by <span className="font-bold text-white">SPEEDRISER</span> using 2026 season benchmarks.
          {" "}Original reporting reference:{" "}
          <a
            href={article.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#27F4D2] underline decoration-[#27F4D2]/50 underline-offset-2 transition hover:text-white"
          >
            {article.sourceName}
          </a>
          .
        </p>
      </footer>
    </article>
  );
}
