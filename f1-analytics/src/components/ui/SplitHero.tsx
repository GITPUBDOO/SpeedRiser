"use client";

import { motion } from "framer-motion";

export interface SplitHeroProps {
  imageSrc: string;
  imageAlt: string;
  accent?: string;
  imageBadge?: string;
  imageBadgeColor?: string;
  minHeightOnly?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Reusable SPEEDRISER 540px · 60% Bright Image / 40% Text Hero.
 * Single source of truth for hero geometry, glow, motion, and responsive behavior.
 */
export function SplitHero({
  imageSrc,
  imageAlt,
  accent = "#27F4D2",
  imageBadge,
  imageBadgeColor,
  minHeightOnly = false,
  className = "",
  children,
}: SplitHeroProps) {
  const heightCls = minHeightOnly ? "lg:min-h-[calc(100svh-84px)]" : "lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px]";

  return (
    <section
      className={`sr-frame relative overflow-hidden rounded-[28px] border border-white/12 lg:grid ${heightCls} lg:grid-cols-5 ${className}`}
      style={{ background: "linear-gradient(125deg, rgba(13,21,38,0.97) 0%, rgba(7,12,24,0.99) 100%)" }}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${accent}33, transparent 70%)` }}
        animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 6, repeat: Infinity }}
      />

      {/* 40% Content */}
      <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:col-span-2">
        {children}
      </div>

      {/* 60% Bright Local Image */}
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
        className="relative min-h-[260px] overflow-hidden lg:col-span-3 lg:h-full"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition duration-700 hover:scale-105"
        />
        <span className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#090F1E] via-[#090F1E]/55 to-transparent" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070C18]/80 to-transparent" />
        {imageBadge && (
          <span
            className="absolute bottom-5 right-5 rounded-full border bg-[#070C18]/75 px-3.5 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur"
            style={{ borderColor: `${imageBadgeColor ?? accent}66`, color: imageBadgeColor ?? "#FFFFFF" }}
          >
            {imageBadge}
          </span>
        )}
      </motion.div>
    </section>
  );
}

