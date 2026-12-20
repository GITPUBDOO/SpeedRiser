"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Activity,
  PieChart,
  Hexagon,
  Printer,
  Share2,
  Check,
  Lock,
  Sparkles,
  Crown,
  X,
} from "lucide-react";
import { usePremium } from "@/components/ui/Premium";

export type RailStyle = "auto" | "bar" | "line" | "donut" | "radar";

const STYLES: { id: RailStyle; label: string; icon: typeof BarChart3 }[] = [
  { id: "bar", label: "Columns", icon: BarChart3 },
  { id: "line", label: "Trace", icon: Activity },
  { id: "donut", label: "Donut", icon: PieChart },
  { id: "radar", label: "Radar", icon: Hexagon },
];

// Strict 6-color palette ONLY
const SWATCHES = [
  { name: "Red", hex: "#FF3B30" },
  { name: "Green", hex: "#22C55E" },
  { name: "Yellow", hex: "#FACC15" },
  { name: "Orange", hex: "#F97316" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "White", hex: "#FFFFFF" },
];

interface ChartCatalogueRailProps {
  activeStyle: RailStyle;
  activeColor: string;
  onStyleChange: (s: RailStyle) => void;
  onColorChange: (hex: string) => void;
  productName: string;
}

/**
 * Compact vertical Chart Catalogue rail placed right between
 * the Chart pane and the Text pane on every product card.
 * - Paid ($4 or $18/mo): live style/color customization + PDF print
 * - Free users: warm, polite upgrade card explaining the $4 / $18 plans
 */
export function ChartCatalogueRail({
  activeStyle,
  activeColor,
  onStyleChange,
  onColorChange,
  productName,
}: ChartCatalogueRailProps) {
  const { premium, owned } = usePremium();
  const unlocked = premium || owned.length > 0;
  const [showGate, setShowGate] = useState(false);
  const [shared, setShared] = useState(false);

  const handleStyle = (s: RailStyle) => {
    if (!unlocked) {
      setShowGate(true);
      return;
    }
    onStyleChange(s);
  };

  const handleColor = (hex: string) => {
    if (!unlocked) {
      setShowGate(true);
      return;
    }
    onColorChange(hex);
  };

  const handlePrint = () => {
    if (!unlocked) {
      setShowGate(true);
      return;
    }
    window.print();
  };

  const handleShare = async () => {
    if (!unlocked) {
      setShowGate(true);
      return;
    }
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareText = `${productName} — customized on SPEEDRISER Analytics`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: productName, text: shareText, url });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${url}`);
      }
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      /* user cancelled share sheet */
    }
  };

  return (
    <div className="relative flex flex-row items-center justify-between gap-2 border-y border-white/10 bg-[#060B15]/90 px-3 py-2.5 lg:flex-col lg:justify-start lg:gap-3 lg:border-x lg:border-y-0 lg:px-2 lg:py-4">
      {/* Rail label */}
      <div className="flex items-center gap-1 lg:flex-col">
        <span
          className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04]"
          title={unlocked ? "Chart Catalogue — Customize Live" : "Chart Catalogue (Pro Feature)"}
        >
          {unlocked ? (
            <Sparkles className="h-3.5 w-3.5 text-[#22C55E]" />
          ) : (
            <Lock className="h-3.5 w-3.5 text-[#FACC15]" />
          )}
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/60 lg:hidden">
          Catalogue
        </span>
      </div>

      {/* Style switch icons */}
      <div className="flex flex-row gap-1.5 lg:flex-col">
        {STYLES.map(st => {
          const active = unlocked && activeStyle === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleStyle(st.id)}
              title={`${st.label}${unlocked ? "" : " ($4 / $18 plan)"}`}
              aria-label={`Switch chart to ${st.label}`}
              className="flex h-8 w-8 items-center justify-center rounded-xl border transition hover:scale-105"
              style={{
                borderColor: active ? activeColor : "rgba(255,255,255,0.12)",
                background: active ? `${activeColor}22` : "rgba(255,255,255,0.03)",
                color: active ? activeColor : "#CBD5E1",
              }}
            >
              <st.icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>

      <span className="hidden h-px w-6 bg-white/10 lg:block" />

      {/* 6 pure color dots — visible on BOTH mobile & desktop */}
      <div className="flex flex-row items-center gap-1.5 lg:grid lg:grid-cols-2">
        {SWATCHES.map(sw => {
          const active = unlocked && activeColor === sw.hex;
          return (
            <button
              key={sw.hex}
              type="button"
              onClick={() => handleColor(sw.hex)}
              title={`${sw.name}${unlocked ? "" : " ($4 / $18 plan)"}`}
              aria-label={`Color ${sw.name}`}
              className={`h-3.5 w-3.5 rounded-full border transition hover:scale-125 ${
                active ? "scale-125 border-white ring-2 ring-white/40" : "border-white/20 opacity-85"
              }`}
              style={{ background: sw.hex }}
            />
          );
        })}
      </div>

      <span className="hidden h-px w-6 bg-white/15 lg:block" />

      {/* Print PDF & Share buttons right below the 6 color dots */}
      <div className="flex flex-row gap-1.5 lg:flex-col">
        <button
          type="button"
          onClick={handlePrint}
          title={unlocked ? "Print / Save exact PDF" : "Download PDF ($4 / $18 plan)"}
          aria-label="Print exact PDF"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-white/85 transition hover:border-[#22C55E] hover:text-[#22C55E]"
        >
          <Printer className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleShare}
          title={unlocked ? (shared ? "Link copied!" : "Share chart") : "Share ($4 / $18 plan)"}
          aria-label="Share chart"
          className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
            shared
              ? "border-[#22C55E] bg-[#22C55E]/20 text-[#22C55E]"
              : "border-white/15 bg-white/[0.04] text-white/85 hover:border-[#3B82F6] hover:text-[#3B82F6]"
          }`}
        >
          {shared ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Warm, polite upgrade card for free users */}
      <AnimatePresence>
        {showGate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 6 }}
            transition={{ duration: 0.2 }}
            className="absolute right-1 top-14 z-40 w-[min(265px,88vw)] rounded-2xl border-2 border-[#FACC15] bg-[#0B1220] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)] lg:left-12 lg:right-auto lg:top-4"
          >
            <button
              onClick={() => setShowGate(false)}
              aria-label="Close message"
              className="absolute right-2.5 top-2.5 rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FACC15]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FACC15]">
              <Crown className="h-3 w-3" /> Make It Yours
            </span>
            <h4 className="mt-2 font-display text-[17px] font-bold leading-snug text-white">
              Unlock Chart Customization
            </h4>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/80">
              Kindly choose the <strong className="text-[#F97316]">$4 Single Product</strong> plan or the{" "}
              <strong className="text-[#22C55E]">$18/month Pro</strong> plan to customize{" "}
              <span className="text-white">{productName}</span> charts, pick colors, and download exact PDFs.
            </p>
            <div className="mt-3.5 flex flex-col gap-2">
              <Link
                href="/premium"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-2 font-head text-[12px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
              >
                <Crown className="h-3.5 w-3.5" /> Choose $4 or $18 Plan
              </Link>
              <button
                onClick={() => setShowGate(false)}
                className="rounded-xl border border-white/15 bg-white/[0.03] px-3 py-1.5 font-head text-[12px] font-semibold text-white/75 transition hover:text-white"
              >
                Continue Exploring
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

