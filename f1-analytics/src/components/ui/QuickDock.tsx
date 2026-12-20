"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, ArrowUp, CalendarDays, Crown, EyeOff, Flag, FlaskConical, Gauge, Home, LayoutGrid, Newspaper, Swords, Wrench,
} from "lucide-react";

const ALL_SECTIONS = [
  { href: "/race-center", label: "Race Center", icon: Flag, color: "#E10600" },
  { href: "/paddock-corner", label: "Paddock Corner", icon: Activity, color: "#FFD23F" },
  { href: "/drivers-lounge", label: "Driver's Lounge", icon: Swords, color: "#27F4D2" },
  { href: "/cars-garage", label: "Car's Garage", icon: Wrench, color: "#4D9FFF" },
  { href: "/season-pulse", label: "Season Pulse", icon: Gauge, color: "#FF8A3B" },
  { href: "/race-calendar", label: "Race Calendar", icon: CalendarDays, color: "#FF7AC8" },
  { href: "/data-lab", label: "Data Lab", icon: FlaskConical, color: "#B29BFF" },
  { href: "/newsroom", label: "Newsroom", icon: Newspaper, color: "#27F4D2" },
  { href: "/risers-desk/top-20-2026", label: "Riser's Desk", icon: Crown, color: "#FFD23F" },
];

interface JumpItem {
  label: string;
  target: string; // "top" or element id
}

function getPageJumps(pathname: string): JumpItem[] {
  if (pathname === "/") {
    return [
      { label: "Top", target: "top" },
      { label: "Dashboard", target: "season-dashboard" },
      { label: "Newsroom", target: "newsroom" },
      { label: "Social", target: "paddock-pulse" },
    ];
  }
  if (pathname === "/newsroom") {
    return [
      { label: "Top", target: "top" },
      { label: "Race", target: "desk-race-weekend" },
      { label: "Strategy", target: "desk-strategy" },
      { label: "Tech", target: "desk-tech-aero" },
      { label: "Drivers", target: "desk-drivers-market" },
      { label: "FIA", target: "desk-fia-stewards" },
    ];
  }
  if (pathname.startsWith("/analytics/")) {
    return [
      { label: "Top", target: "top" },
      { label: "Step 1", target: "step-1" },
      { label: "Step 2", target: "step-2" },
      { label: "Verdict", target: "verdict" },
    ];
  }
  if (pathname.startsWith("/newsroom/")) {
    return [
      { label: "Top", target: "top" },
      { label: "Pitstop Shots", target: "pitstop-shots" },
    ];
  }
  if (pathname === "/race-calendar") {
    return [
      { label: "Top", target: "top" },
      { label: "2026 Races", target: "races-2026" },
      { label: "2027 Upcoming", target: "races-2027" },
    ];
  }
  return [{ label: "Top", target: "top" }];
}

export function QuickDock() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const jumps = getPageJumps(pathname);

  const jumpTo = (target: string) => {
    setMenuOpen(false);
    if (target === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (hidden) {
    return (
      <div className="fixed bottom-4 left-1/2 z-[60] hidden -translate-x-1/2 sm:block">
        <button
          onClick={() => setHidden(false)}
          className="flex items-center gap-2 rounded-full border border-[#4D9FFF]/55 bg-[#0C224A]/75 px-4 py-1.5 font-mono text-[12px] font-bold uppercase tracking-wider text-white shadow-[0_10px_30px_rgba(0,0,0,0.55),0_0_18px_rgba(77,159,255,0.28)] backdrop-blur-xl transition hover:border-[#27F4D2] hover:text-[#27F4D2]"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[#4D9FFF]" />
          SpeedRiser Dock
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] hidden -translate-x-1/2 px-3 sm:block">
      {/* Upward 3×3 Sections Switcher */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mb-2.5 w-[min(92vw,540px)] rounded-2xl border border-[#4D9FFF]/50 bg-[#0A1E40]/88 p-3 shadow-[0_24px_70px_rgba(0,0,0,0.72),0_0_32px_rgba(77,159,255,0.24)] backdrop-blur-2xl"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#27F4D2]">
                SpeedRiser · Jump to Section
              </span>
              <button
                onClick={() => setMenuOpen(false)}
                className="text-[12px] font-bold text-white/75 transition hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_SECTIONS.map(s => {
                const active = pathname === s.href;
                return (
                  <Link
                    key={s.href}
                    href={s.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-[12px] font-bold transition ${
                      active
                        ? "border-[#27F4D2]/60 bg-[#27F4D2]/18 text-white"
                        : "border-white/10 bg-white/[0.04] text-white/90 hover:border-[#4D9FFF]/55 hover:bg-white/[0.09]"
                    }`}
                  >
                    <s.icon className="h-3.5 w-3.5 shrink-0" style={{ color: s.color }} />
                    <span className="truncate">{s.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Translucent Blue Bottom-Center Bar */}
      <motion.nav
        aria-label="SpeedRiser quick navigation dock"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto flex w-max max-w-[94vw] items-center gap-1 overflow-x-auto rounded-2xl border border-[#4D9FFF]/55 bg-[#0C224A]/72 px-2 py-1.5 shadow-[0_14px_46px_rgba(0,0,0,0.65),0_0_28px_rgba(77,159,255,0.22)] backdrop-blur-2xl"
      >
        {/* Home */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-head text-[12px] font-bold transition ${
            pathname === "/"
              ? "bg-[#27F4D2]/22 text-white ring-1 ring-[#27F4D2]/50"
              : "text-white/90 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Home className="h-3.5 w-3.5 text-[#27F4D2]" />
          <span className="hidden sm:inline">Home</span>
        </Link>

        {/* Sections Toggle */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-head text-[12px] font-bold transition ${
            menuOpen
              ? "bg-[#4D9FFF]/30 text-white ring-1 ring-[#4D9FFF]/60"
              : "text-white/90 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[#FFD23F]" />
          <span>Sections</span>
        </button>

        {/* Divider */}
        <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-white/20" />

        {/* Dynamic Page-Level Section Jump Blocks */}
        {jumps.map(j => (
          <button
            key={j.target}
            onClick={() => jumpTo(j.target)}
            className="flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-1.5 font-mono text-[12px] font-semibold text-white/90 transition hover:border-[#27F4D2]/55 hover:bg-[#27F4D2]/15 hover:text-white"
          >
            {j.target === "top" && <ArrowUp className="h-3 w-3 text-[#27F4D2]" />}
            {j.label}
          </button>
        ))}

        {/* Divider */}
        <span aria-hidden="true" className="mx-0.5 h-5 w-px shrink-0 bg-white/20" />

        {/* Hide / Collapse Dock */}
        <button
          onClick={() => { setMenuOpen(false); setHidden(true); }}
          aria-label="Hide SpeedRiser Dock"
          title="Hide dock"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <EyeOff className="h-3.5 w-3.5" />
        </button>
      </motion.nav>
    </div>
  );
}

