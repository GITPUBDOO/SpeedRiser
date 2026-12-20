"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, BadgeCheck, ChevronDown, Newspaper, Radio, RefreshCw, Search, ShieldCheck, Sparkles, Archive,
} from "lucide-react";
import type { NewsDesk, PipelineHealthSummary, VerifiedNewsItem } from "@/lib/live/newsPipeline";

const DESKS: ("All" | NewsDesk)[] = [
  "All",
  "Race Weekend",
  "Strategy",
  "Tech & Aero",
  "Drivers & Market",
  "FIA & Stewards",
  "Formula 1",
];

const DESK_META: Record<NewsDesk, { label: string; subtitle: string; color: string }> = {
  "Race Weekend": {
    label: "Race Weekend",
    subtitle: "Qualifying battles, sprints, podiums & Sunday pace breakdowns.",
    color: "#E10600",
  },
  Strategy: {
    label: "Strategy & Pit Wall",
    subtitle: "Tyre windows, undercuts, safety-car timing & decisive pit calls.",
    color: "#FFD23F",
  },
  "Tech & Aero": {
    label: "Tech & Aero",
    subtitle: "Floors, wings, upgrades, power units & 2027 engineering clues.",
    color: "#4D9FFF",
  },
  "Drivers & Market": {
    label: "Drivers & Market",
    subtitle: "Contracts, seats, rookies, teammate duels & paddock moves.",
    color: "#27F4D2",
  },
  "FIA & Stewards": {
    label: "FIA & Stewards",
    subtitle: "Regulations, technical directives, rulings & governance calls.",
    color: "#FF8A3B",
  },
  "Formula 1": {
    label: "Formula 1 Desk",
    subtitle: "Championship stories, calendar updates & wider grid narratives.",
    color: "#FFFFFF",
  },
};

const DESK_IMAGE: Record<NewsDesk, string> = {
  "Race Weekend": "/images/race-center-start.jpg",
  Strategy: "/images/tyres-stack.jpg",
  "Tech & Aero": "/images/eng-hybrid-aero.jpg",
  "Drivers & Market": "/images/drivers-grid-podium.jpg",
  "FIA & Stewards": "/images/circuits-halo-safety.jpg",
  "Formula 1": "/images/newsroom-paddock.jpg",
};

const DESK_TO_PRODUCT: Record<NewsDesk, { slug: string; name: string; color: string; cta: string }> = {
  "Race Weekend": { slug: "race-pace-lab", name: "Race Pace Lab", color: "#E10600", cta: "Decode the weekend pace" },
  Strategy: { slug: "tyre-decoder", name: "Tyre Decoder", color: "#FFD23F", cta: "Explore tyre & undercut strategy" },
  "Tech & Aero": { slug: "aero-balance-lab", name: "Aero Balance Lab", color: "#4D9FFF", cta: "Inspect the engineering delta" },
  "Drivers & Market": { slug: "driver-dna", name: "Driver DNA Print", color: "#27F4D2", cta: "Compare driver profiles" },
  "FIA & Stewards": { slug: "title-race-tracker", name: "Title Race Tracker", color: "#FF8A3B", cta: "Check championship impact" },
  "Formula 1": { slug: "team-form-cycle", name: "Team Form Cycle", color: "#B29BFF", cta: "See who holds momentum" },
};

const VERIFY_STYLE: Record<VerifiedNewsItem["verificationLabel"], string> = {
  "Official statement": "border-[#27F4D2]/40 bg-[#27F4D2]/12 text-[#27F4D2]",
  "Multiple feeds": "border-[#8BFF6B]/40 bg-[#8BFF6B]/12 text-[#8BFF6B]",
  "Publisher report": "border-white/15 bg-white/[0.05] text-white/70",
  "Developing story": "border-[#FFD23F]/40 bg-[#FFD23F]/12 text-[#FFD23F]",
};

function formatRelative(iso: string | null): string {
  if (!iso) return "Archive";
  const ms = Date.now() - Date.parse(iso);
  if (Number.isNaN(ms) || ms < 0) return "Just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

interface NewsResponse {
  articles: VerifiedNewsItem[];
  health: PipelineHealthSummary;
}

export function NewsroomClient() {
  const [data, setData] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [desk, setDesk] = useState<"All" | NewsDesk>("All");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/f1/news", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load news");
      const json = (await res.json()) as NewsResponse;
      setData(json);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const list = data?.articles ?? [];
    const q = query.trim().toLowerCase();
    return list.filter(item => {
      if (desk !== "All" && item.desk !== desk) return false;
      if (!q) return true;
      return `${item.title} ${item.summary} ${item.sourceName} ${item.desk}`.toLowerCase().includes(q);
    });
  }, [data, desk, query]);

  const health = data?.health;
  const featured = filtered[0];
  const rest = filtered.slice(1);
  const bridge = DESK_TO_PRODUCT[desk === "All" ? (featured?.desk ?? "Strategy") : desk];

  // Organized desk sub-sections (used when viewing "All" without active search)
  const deskSections = useMemo(() => {
    const order: NewsDesk[] = ["Race Weekend", "Strategy", "Tech & Aero", "Drivers & Market", "FIA & Stewards", "Formula 1"];
    return order
      .map(d => ({
        desk: d,
        meta: DESK_META[d],
        items: rest.filter(item => item.desk === d),
      }))
      .filter(s => s.items.length > 0);
  }, [rest]);

  const archiveItems = useMemo(() => rest.slice(12), [rest]);
  const showGrouped = desk === "All" && !query.trim();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* HERO (540px · 60% Bright Image / 40% Text) */}
      <section
        className="sr-frame relative overflow-hidden rounded-[28px] border border-white/12 lg:grid lg:min-h-[calc(100svh-84px)] lg:grid-cols-5"
        style={{ background: "linear-gradient(125deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}
      >
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E10600]/45 bg-[#E10600]/15 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.22em] text-[#FF6B62]">
              <Radio className="h-3 w-3 animate-pulse" /> Live Newsroom
            </span>
            {health && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#27F4D2]/35 bg-[#27F4D2]/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.16em] text-[#27F4D2]">
                <ShieldCheck className="h-3 w-3" />
                {health.status === "fallback"
                  ? "Archive mode"
                  : `${health.activeSources}/${health.totalSources} live`}
              </span>
            )}
          </div>
          <h1 className="mt-4 font-display text-[32px] font-black leading-[1.04] tracking-tight text-white sm:text-[44px]">
            F1 <span className="text-gradient">Newsroom</span>
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-white/70">
            Independent SPEEDRISER briefings &amp; 6 shareable <span className="font-semibold text-[#FFD23F]">Pitstop Shots</span> per story — linked straight to interactive analytics.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/80" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search drivers, teams…"
                className="w-full rounded-xl border border-white/15 bg-[#0A1120]/90 py-2.5 pl-9 pr-3 text-[13px] text-white outline-none placeholder:text-white/75 transition focus:border-[#27F4D2]/60"
              />
            </div>
            <button
              onClick={() => void load(true)}
              disabled={refreshing}
              className="sweep flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 font-head text-[12px] font-bold uppercase tracking-wider text-white transition hover:border-[#27F4D2]/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* 60% Bright Local Paddock Image */}
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="relative min-h-[260px] overflow-hidden lg:col-span-3 lg:h-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/newsroom-paddock.jpg"
            alt="Formula 1 Paddock Newsroom"
            className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/55 to-transparent" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070C18]/80 to-transparent" />
          {health && (
            <span className="absolute bottom-5 right-5 rounded-full border border-[#27F4D2]/45 bg-[#070C18]/70 px-3.5 py-1.5 font-mono text-[12px] font-bold text-[#27F4D2] backdrop-blur">
              {health.duplicatesRemoved} duplicates filtered
            </span>
          )}
        </motion.div>
      </section>

      {/* animated desk tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {DESKS.map(d => {
          const active = desk === d;
          return (
            <button
              key={d}
              onClick={() => setDesk(d)}
              className={`relative rounded-full px-4 py-2 font-head text-[12.5px] font-bold tracking-wide transition ${
                active ? "text-[#070C18]" : "border border-white/12 bg-white/[0.04] text-white/70 hover:border-white/30 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="newsroom-desk-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF] shadow-[0_0_20px_rgba(39,244,210,0.45)]"
                />
              )}
              <span className="relative z-10">{d}</span>
            </button>
          );
        })}
      </div>

      {/* RISER'S DESK FLAGSHIP BANNER */}
      <Link
        href="/risers-desk/top-20-2026"
        className="lift group mt-6 block overflow-hidden rounded-3xl border border-[#FFD23F]/30 p-5 sm:p-6"
        style={{ background: "linear-gradient(120deg, rgba(255,210,63,0.14) 0%, rgba(225,6,0,0.08) 45%, rgba(10,15,26,0.96) 100%)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 font-display text-[12px] font-bold uppercase tracking-[0.26em] text-[#FFD23F]">
              <Sparkles className="h-3.5 w-3.5" /> Riser&apos;s Desk · Flagship Publication
            </p>
            <h2 className="mt-1.5 font-display text-[20px] font-black text-white transition group-hover:text-[#FFD23F] sm:text-[24px]">
              Top 20 F1 Drivers of 2026 — Car-Adjusted Ranking
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-white/65">
              Every F1 driver scored on points output, car-adjusted team share, teammate delta, and verified 2026 race wins.
            </p>
          </div>
          <span className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-4 py-2.5 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18]">
            Read the Top 20 <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
          </span>
        </div>
      </Link>

      {/* ANALYTICS BRIDGE BANNER */}
      <motion.div
        key={bridge.slug}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:px-6"
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: `${bridge.color}22`, border: `1px solid ${bridge.color}55` }}
          >
            <Sparkles className="h-4.5 w-4.5" style={{ color: bridge.color }} />
          </span>
          <div>
            <p className="font-display text-[12px] font-bold uppercase tracking-[0.22em]" style={{ color: bridge.color }}>
              Go deeper than the headline
            </p>
            <p className="text-[13.5px] font-semibold text-white">
              {bridge.cta} with <span className="font-bold">{bridge.name}</span>
            </p>
          </div>
        </div>
        <Link
          href={`/analytics/${bridge.slug}`}
          className="sweep inline-flex items-center gap-2 rounded-xl px-4 py-2 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
          style={{ background: bridge.color }}
        >
          Open {bridge.name} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.div>

      {/* LOADING SKELETON */}
      {loading && (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass rounded-2xl p-5">
              <div className="shimmer-line h-3 w-24 rounded-full" />
              <div className="shimmer-line mt-4 h-5 w-full rounded-lg" />
              <div className="shimmer-line mt-2 h-5 w-3/4 rounded-lg" />
              <div className="shimmer-line mt-4 h-12 w-full rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* CONTENT */}
      {!loading && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${desk}-${query}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-8 space-y-6"
          >
            {filtered.length === 0 ? (
              <div className="glass rounded-3xl p-12 text-center">
                <Newspaper className="mx-auto h-10 w-10 text-white/75" />
                <p className="mt-3 font-display text-lg font-bold text-white">No headlines match that filter</p>
                <p className="mt-1 text-[13px] text-white/85">Try clearing the search or switching back to All desks.</p>
              </div>
            ) : (
              <>
                {featured && (
                  <Link
                    href={`/newsroom/${featured.slug}`}
                    className="sr-frame glass group block min-w-0 overflow-hidden rounded-3xl lg:grid lg:min-h-[420px] lg:grid-cols-5"
                  >
                    {/* 60% Bright Story Image */}
                    <div className="relative min-h-[260px] overflow-hidden lg:col-span-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={DESK_IMAGE[featured.desk]}
                        alt={featured.title}
                        className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0B1220] to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full bg-[#E10600] px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.2em] text-white shadow-lg">
                        Top story · {featured.desk}
                      </span>
                    </div>

                    {/* 40% Editorial Copy */}
                    <div className="flex flex-col justify-center p-6 sm:p-7 lg:col-span-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-bold ${VERIFY_STYLE[featured.verificationLabel]}`}>
                          <BadgeCheck className="h-3 w-3" /> {featured.verificationLabel}
                        </span>
                        <span className="ml-auto font-mono text-[12px] text-white/85">
                          {formatRelative(featured.publishedAt)}
                        </span>
                      </div>
                      <h2 className="mt-4 font-display text-[22px] font-black leading-tight text-white transition group-hover:text-[#27F4D2] sm:text-[26px]">
                        {featured.displayTitle ?? featured.title}
                      </h2>
                      <p className="mt-3 text-[13.5px] leading-relaxed text-white/65">{featured.summary}</p>
                      <div className="mt-5 flex flex-wrap items-center gap-3 text-[12.5px] font-bold text-[#27F4D2]">
                        <span className="inline-flex items-center gap-1.5">
                          Read The Briefing &amp; Pitstop Shots <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                )}

                {showGrouped ? (
                  <div className="space-y-12">
                    {deskSections.map(section => (
                      <section key={section.desk} id={`desk-${section.desk.toLowerCase().replace(/\W+/g, "-")}`} className="scroll-mt-24">
                        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/12 pb-3.5">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="h-3 w-3 rounded-full" style={{ background: section.meta.color, boxShadow: `0 0 12px ${section.meta.color}` }} />
                              <h2 className="font-display text-[20px] font-black uppercase tracking-[0.14em] text-white sm:text-[22px]">
                                {section.meta.label}
                              </h2>
                              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[12px] font-bold text-white/85">
                                {section.items.length}
                              </span>
                            </div>
                            <p className="mt-1 text-[13px] text-white/75">{section.meta.subtitle}</p>
                          </div>
                          <button
                            onClick={() => setDesk(section.desk)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-white/90 transition hover:border-[#27F4D2]/50 hover:text-[#27F4D2]"
                          >
                            View all {section.meta.label} <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {section.items.slice(0, 3).map((item, i) => {
                            const product = DESK_TO_PRODUCT[item.desk];
                            return (
                              <motion.article
                                key={item.id}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-30px" }}
                                transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.2) }}
                                className="sr-frame lift glass group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl"
                              >
                                <Link href={`/newsroom/${item.slug}`} className="relative block h-36 w-full overflow-hidden border-b border-white/8">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={DESK_IMAGE[item.desk]}
                                    alt={item.displayTitle ?? item.title}
                                    className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-500 group-hover:scale-105"
                                  />
                                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C18]/75 via-transparent to-transparent" />
                                  <span className="absolute bottom-2.5 left-3 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-white backdrop-blur">
                                    {formatRelative(item.publishedAt)}
                                  </span>
                                </Link>
                                <div className="flex flex-1 flex-col p-5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-bold ${VERIFY_STYLE[item.verificationLabel]}`}>
                                      {item.verificationLabel}
                                    </span>
                                  </div>
                                  <Link
                                    href={`/newsroom/${item.slug}`}
                                    className="mt-2.5 block font-display text-[15px] font-bold leading-snug text-white transition hover:text-[#27F4D2]"
                                  >
                                    {item.displayTitle ?? item.title}
                                  </Link>
                                  <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-white/75">{item.summary}</p>
                                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[12px]">
                                    <Link
                                      href={`/newsroom/${item.slug}`}
                                      className="font-bold text-[#27F4D2] transition hover:brightness-125"
                                    >
                                      Read Pitstop Shots →
                                    </Link>
                                    <Link
                                      href={`/analytics/${product.slug}`}
                                      className="inline-flex items-center gap-1 font-bold transition hover:brightness-125"
                                      style={{ color: product.color }}
                                    >
                                      {product.name} <ArrowRight className="h-3 w-3" />
                                    </Link>
                                  </div>
                                </div>
                              </motion.article>
                            );
                          })}
                        </div>
                      </section>
                    ))}

                    {/* COLLAPSIBLE NEWSROOM ARCHIVE */}
                    {archiveItems.length > 0 && (
                      <section className="sr-frame glass rounded-3xl p-5 sm:p-7">
                        <button
                          onClick={() => setArchiveOpen(v => !v)}
                          className="flex w-full items-center justify-between gap-3 text-left"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFD23F]/40 bg-[#FFD23F]/15 text-[#FFD23F]">
                              <Archive className="h-5 w-5" />
                            </span>
                            <div>
                              <h2 className="font-display text-[18px] font-black uppercase tracking-[0.14em] text-white">
                                Earlier Newsroom Archive
                              </h2>
                              <p className="text-[12.5px] text-white/75">
                                {archiveItems.length} older stories indexed by desk &amp; time for quick retrieval.
                              </p>
                            </div>
                          </div>
                          <ChevronDown className={`h-5 w-5 text-[#FFD23F] transition-transform duration-300 ${archiveOpen ? "rotate-180" : ""}`} />
                        </button>

                        <AnimatePresence initial={false}>
                          {archiveOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-5 divide-y divide-white/10 border-t border-white/10">
                                {archiveItems.map(item => (
                                  <Link
                                    key={item.id}
                                    href={`/newsroom/${item.slug}`}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-[13px] transition hover:bg-white/[0.04] sm:px-2"
                                  >
                                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                                      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-white/85">
                                        {item.desk}
                                      </span>
                                      <span className="truncate font-semibold text-white">{item.displayTitle ?? item.title}</span>
                                    </span>
                                    <span className="shrink-0 font-mono text-[12px] text-[#27F4D2]">
                                      {formatRelative(item.publishedAt)} →
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </section>
                    )}
                  </div>
                ) : (
                  <div className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((item, i) => {
                      const product = DESK_TO_PRODUCT[item.desk];
                      return (
                        <motion.article
                          key={item.id}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-30px" }}
                          transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.28) }}
                          className="sr-frame lift glass group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl"
                        >
                          <Link href={`/newsroom/${item.slug}`} className="relative block h-36 w-full overflow-hidden border-b border-white/8">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={DESK_IMAGE[item.desk]}
                              alt={item.displayTitle ?? item.title}
                              className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-500 group-hover:scale-105"
                            />
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070C18]/75 via-transparent to-transparent" />
                            <span className="absolute bottom-2.5 left-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider text-white backdrop-blur">
                              {item.desk}
                            </span>
                          </Link>
                          <div className="flex flex-1 flex-col p-5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-bold ${VERIFY_STYLE[item.verificationLabel]}`}>
                                {item.verificationLabel}
                              </span>
                              <span className="ml-auto font-mono text-[12px] text-white/80">
                                {formatRelative(item.publishedAt)}
                              </span>
                            </div>
                            <Link
                              href={`/newsroom/${item.slug}`}
                              className="mt-2.5 block font-display text-[15px] font-bold leading-snug text-white transition hover:text-[#27F4D2]"
                            >
                              {item.displayTitle ?? item.title}
                            </Link>
                            <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-white/75">{item.summary}</p>
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3.5 text-[12px]">
                              <Link
                                href={`/newsroom/${item.slug}`}
                                className="font-bold text-[#27F4D2] transition hover:brightness-125"
                              >
                                Read Pitstop Shots →
                              </Link>
                              <Link
                                href={`/analytics/${product.slug}`}
                                className="inline-flex items-center gap-1 font-bold transition hover:brightness-125"
                                style={{ color: product.color }}
                              >
                                {product.name} <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

