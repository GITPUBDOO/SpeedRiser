"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, BarChart3, CheckCircle2, Radio,
} from "lucide-react";
import { SplitHero } from "@/components/ui/SplitHero";
import {
  ACCOUNT_LABELS,
  FAN_POLL,
  PADDOCK_POSTS,
  PLATFORM_COLORS,
  type SocialPlatform,
} from "@/lib/social/paddockPulse";

const PLATFORMS: ("All" | SocialPlatform)[] = ["All", "Instagram", "X", "Threads", "Facebook"];

export function PaddockPulseClient() {
  const [platform, setPlatform] = useState<"All" | SocialPlatform>("All");
  const [votedId, setVotedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (platform === "All" ? PADDOCK_POSTS : PADDOCK_POSTS.filter(p => p.platform === platform)),
    [platform],
  );

  const totalVotes = useMemo(() => {
    const base = FAN_POLL.options.reduce((a, o) => a + o.baseVotes, 0);
    return base + (votedId ? 1 : 0);
  }, [votedId]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* Reusable 540px 60/40 Bright Hero */}
      <SplitHero
        imageSrc="/images/pitstop-crew.jpg"
        imageAlt="Formula 1 paddock and pit crew"
        accent="#FF8A3B"
        imageBadge="X · Instagram · Threads · FB"
        imageBadgeColor="#FFD23F"
      >
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FF8A3B]/50 bg-[#FF8A3B]/15 px-3 py-1 font-head text-[12px] font-black uppercase tracking-[0.22em] text-[#FF8A3B]">
          <Radio className="h-3.5 w-3.5 animate-pulse" /> Social Media Hub
        </span>
        <h1 className="mt-4 font-display text-[32px] font-black leading-[1.04] tracking-tight text-white sm:text-[44px]">
          Paddock <span className="text-gradient-warm">Pulse</span>
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-white/80">
          Verified official F1, FIA, team, driver &amp; promoter social channels — indexed cleanly with original SPEEDRISER context and linked straight into live analytics.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/newsroom"
            className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F] px-4 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
          >
            Read Newsroom <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/risers-desk/top-20-2026"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.05] px-4 py-2.5 font-head text-[12.5px] font-bold uppercase tracking-wider text-white transition hover:border-[#27F4D2]"
          >
            Top 20 Drivers
          </Link>
        </div>
      </SplitHero>

      {/* FAN POLL */}
      <section className="sr-frame glass mt-10 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.22em] text-[#27F4D2]">
              <BarChart3 className="h-3.5 w-3.5" /> Interactive Paddock Poll
            </p>
            <h2 className="mt-1 font-display text-[20px] font-black text-white sm:text-[24px]">
              {FAN_POLL.question}
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[12px] font-bold text-white/90">
            {totalVotes} votes {votedId ? "· thanks for voting!" : "· tap to vote"}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {FAN_POLL.options.map(opt => {
            const votes = opt.baseVotes + (votedId === opt.id ? 1 : 0);
            const pct = Math.round((votes / totalVotes) * 100);
            const selected = votedId === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setVotedId(opt.id)}
                className={`relative overflow-hidden rounded-2xl border p-4 text-left transition ${
                  selected ? "border-[#27F4D2] bg-white/[0.08]" : "border-white/15 bg-white/[0.03] hover:border-white/35"
                }`}
              >
                {votedId && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-y-0 left-0 opacity-20"
                    style={{ background: opt.color }}
                  />
                )}
                <div className="relative flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-head text-[14px] font-bold text-white">
                    {selected && <CheckCircle2 className="h-4 w-4 text-[#27F4D2]" />}
                    {opt.label}
                  </span>
                  {votedId && (
                    <span className="font-mono text-[14px] font-bold" style={{ color: opt.color }}>
                      {pct}%
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PLATFORM FILTER TABS */}
      <div className="mt-10 flex flex-wrap gap-2">
        {PLATFORMS.map(p => {
          const active = platform === p;
          return (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`relative rounded-full px-4 py-2 font-head text-[12.5px] font-bold tracking-wide transition ${
                active ? "text-[#070C18]" : "border border-white/15 bg-white/[0.04] text-white/85 hover:border-white/35 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="pulse-platform-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF8A3B] to-[#FFD23F]"
                />
              )}
              <span className="relative z-10">{p}</span>
            </button>
          );
        })}
      </div>

      {/* SOCIAL CARDS GRID */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((post, i) => {
          const pColor = PLATFORM_COLORS[post.platform];
          return (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-25px" }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.25) }}
              className="sr-frame lift glass flex h-full flex-col rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full border px-2.5 py-0.5 font-mono text-[12px] font-bold"
                  style={{ borderColor: `${pColor}66`, color: pColor, background: `${pColor}18` }}
                >
                  {post.platform}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[12px] font-semibold text-white/85">
                  {ACCOUNT_LABELS[post.accountType]}
                </span>
              </div>

              <h3 className="mt-3 font-display text-[17px] font-black text-white">
                {post.accountName}
              </h3>
              <p className="font-mono text-[12px] text-[#27F4D2]">
                {post.handle} · {post.topic}
              </p>

              <p className="mt-3 text-[13.5px] leading-relaxed text-white/85">
                {post.contextNote}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[12px]">
                <Link href={post.relatedHref} className="font-bold text-[#FFD23F] transition hover:text-white">
                  {post.relatedLabel} →
                </Link>
                <a
                  href={post.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#27F4D2] transition hover:text-white"
                >
                  Open {post.platform} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}

