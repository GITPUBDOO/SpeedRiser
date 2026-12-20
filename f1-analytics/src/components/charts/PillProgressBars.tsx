"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

export interface PillBarItem {
  rank: number;
  label: string;
  meta: string;
  valueText: string;
  badgeText: string;
  pct: number; // 0..100
  color: string; // strict single solid color
}

function PillRow({
  item,
  progress,
}: {
  item: PillBarItem;
  progress: ReturnType<typeof useSpring>;
}) {
  const width = useTransform(progress, v => `${Math.max(26, Math.round(item.pct * (0.38 + 0.62 * v)))}%`);
  const darkText = item.color === "#FACC15" || item.color === "#FFFFFF" || item.color === "#22C55E";

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[12px] font-bold text-white/75">
          #{item.rank} · {item.meta}
        </span>
        <span className="flex items-center gap-2">
          <span
            className="rounded-full px-2 py-0.5 font-mono text-[12px] font-bold"
            style={{ background: `${item.color}22`, color: item.color }}
          >
            {item.badgeText}
          </span>
          <span className="font-num text-[13px] font-bold text-white">{item.valueText}</span>
        </span>
      </div>

      {/* Thick rounded pill track (exact top-right reference style) */}
      <div className="relative h-10 w-full overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
        <motion.div
          className="flex h-full items-center overflow-hidden rounded-full px-4"
          style={{
            width,
            background: item.color,
            boxShadow: `0 0 22px ${item.color}55`,
          }}
        >
          <span
            className={`truncate font-head text-[13.5px] font-black uppercase tracking-[0.08em] ${
              darkText ? "text-[#070C18]" : "text-white"
            }`}
          >
            {item.label}
          </span>
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Scroll-reactive thick pill progress bars (matching the top-right reference chart).
 * Animates smoothly in BOTH scroll directions using pure solid colors.
 */
export function PillProgressBars({ items }: { items: PillBarItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 45%"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 24, mass: 0.45 });

  return (
    <div ref={ref} className="mt-6 space-y-4">
      {items.map(item => (
        <PillRow key={item.label} item={item} progress={progress} />
      ))}
    </div>
  );
}

