"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Radio } from "lucide-react";
import {
  ACCOUNT_LABELS,
  PADDOCK_POSTS,
  PLATFORM_COLORS,
} from "@/lib/social/paddockPulse";

export function PaddockPulseHome() {
  const featured = PADDOCK_POSTS.filter(p => p.featuredOnHome).slice(0, 4);

  return (
    <section id="paddock-pulse" className="mt-14 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Radio className="h-5 w-5 text-[#FF8A3B]" />
          <h2 className="font-display text-[18px] font-black uppercase tracking-[0.18em] text-white">
            Paddock Pulse · Social
          </h2>
        </div>
        <Link
          href="/paddock-pulse"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#FF8A3B]/45 bg-[#FF8A3B]/15 px-3.5 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-[#FFD23F] transition hover:bg-[#FF8A3B]/25 hover:text-white"
        >
          Open full Social Hub <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <p className="mt-1.5 text-[13px] text-white/80">
        Curated official F1, FIA, team &amp; driver social channels — paired with original SPEEDRISER context and linked straight to analytics.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featured.map((post, i) => {
          const pColor = PLATFORM_COLORS[post.platform];
          return (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="sr-frame lift glass flex h-full flex-col rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full border px-2.5 py-0.5 font-mono text-[12px] font-bold"
                  style={{ borderColor: `${pColor}66`, color: pColor, background: `${pColor}18` }}
                >
                  {post.platform}
                </span>
                <span className="text-[12px] font-semibold text-white/75">{post.topic}</span>
              </div>

              <h3 className="mt-3 font-display text-[15px] font-black text-white">
                {post.accountName}
              </h3>
              <p className="font-mono text-[12px] text-[#27F4D2]">{post.handle}</p>

              <p className="mt-2.5 text-[13px] leading-relaxed text-white/80">
                {post.contextNote}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[12px]">
                <Link
                  href={post.relatedHref}
                  className="font-bold text-[#FFD23F] transition hover:text-white"
                >
                  {post.relatedLabel} →
                </Link>
                <a
                  href={post.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${post.accountName} on ${post.platform}`}
                  className="inline-flex items-center gap-1 font-semibold text-white/80 transition hover:text-[#27F4D2]"
                >
                  {ACCOUNT_LABELS[post.accountType].split(" ")[0]} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

