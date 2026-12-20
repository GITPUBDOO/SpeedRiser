"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

/**
 * Compact Radial Tick-Gauge Ring (inspired by the luxury dashboard dial).
 * Rotates smoothly in BOTH scroll directions and uses a single pure solid color.
 */
export function SectionDial({
  color = "#3B82F6",
  pct = 0.78,
  size = 38,
}: {
  color?: string;
  pct?: number;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const raw = useTransform(scrollYProgress, [0, 1], [-90, 210]);
  const rotate = useSpring(raw, { stiffness: 120, damping: 24, mass: 0.4 });

  const rOuter = 17;
  const cOuter = 2 * Math.PI * rOuter;
  const ticks = 18;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <motion.svg viewBox="0 0 42 42" className="h-full w-full" style={{ rotate }}>
        {/* Outer dim track */}
        <circle
          cx={21}
          cy={21}
          r={rOuter}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={2.5}
        />
        {/* Outer glowing solid arc */}
        <circle
          cx={21}
          cy={21}
          r={rOuter}
          fill="none"
          stroke={color}
          strokeWidth={2.8}
          strokeLinecap="round"
          strokeDasharray={cOuter}
          strokeDashoffset={cOuter * (1 - pct)}
          style={{ filter: `drop-shadow(0 0 5px ${color}88)` }}
        />
        {/* Inner radial tick marks */}
        {Array.from({ length: ticks }, (_, i) => {
          const angle = (i / ticks) * Math.PI * 2;
          const active = i / ticks <= pct;
          const x1 = 21 + Math.cos(angle) * 10.5;
          const y1 = 21 + Math.sin(angle) * 10.5;
          const x2 = 21 + Math.cos(angle) * 13.5;
          const y2 = 21 + Math.sin(angle) * 13.5;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={active ? color : "rgba(255,255,255,0.18)"}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          );
        })}
      </motion.svg>
      {/* Solid glowing core dot */}
      <span
        className="pointer-events-none absolute h-2.5 w-2.5 rounded-full"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
    </div>
  );
}

