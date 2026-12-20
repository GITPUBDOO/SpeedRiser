"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Lock, Sparkles, Check } from "lucide-react";
import { useAssistant } from "./Assistant";

interface PremiumState {
  all: boolean;
  owned: string[];
}
interface PremiumCtx {
  ready: boolean;
  premium: boolean;          // full $18/month unlock
  owned: string[];           // $4 single-product unlocks (by product name)
  unlockAll: () => void;
  unlockProduct: (name: string) => void;
  resetDemo: () => void;
  has: (productName: string) => boolean;
}
const Ctx = createContext<PremiumCtx>({
  ready: false, premium: false, owned: [],
  unlockAll: () => {}, unlockProduct: () => {}, resetDemo: () => {}, has: () => false,
});
export const usePremium = () => useContext(Ctx);

const KEY = "speedriser-premium-v1";

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PremiumState>({ all: false, owned: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // hydrate from localStorage on the next tick so the SSR tree
    // never cascades into a synchronous re-render
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setState({ all: false, owned: [], ...JSON.parse(raw) });
      } catch { /* first visit — free explorer */ }
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const persist = useCallback((next: PremiumState) => {
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  }, []);

  const unlockAll = useCallback(() => persist({ all: true, owned: [] }), [persist]);
  const unlockProduct = useCallback((name: string) => {
    persist({ ...state, owned: state.all ? state.owned : [...new Set([...state.owned, name])] });
  }, [persist, state]);
  const resetDemo = useCallback(() => persist({ all: false, owned: [] }), [persist]);

  const has = useCallback((productName: string) => state.all || state.owned.includes(productName), [state]);

  return (
    <Ctx.Provider value={{ ready, premium: state.all, owned: state.owned, unlockAll, unlockProduct, resetDemo, has }}>
      {children}
    </Ctx.Provider>
  );
}

// ------------------------------------------------------------
// The fade-away gate: content stays half-visible beneath a
// gentle glass invitation. The nicest possible paywall.
// ------------------------------------------------------------
export function PremiumGate({
  locked, productName, children, vh = "auto", variant = "full",
}: {
  locked: boolean; productName: string; children: React.ReactNode; vh?: "auto" | "half"; variant?: "full" | "compact";
}) {
  const { unlockProduct, unlockAll } = usePremium();
  const { say } = useAssistant();
  const nudgedRef = useRef(false);
  const [bought, setBought] = useState<null | "one" | "all">(null);

  useEffect(() => {
    if (locked && !nudgedRef.current) {
      nudgedRef.current = true;
      const t = setTimeout(() => say(
        `You've just cruised through the free preview of ${productName}. The deeper laps — full steps, verdicts and PDFs — live in Premium. $4 unlocks this one forever, or $18/month unlocks the whole grid. No pressure — look around first!`,
        "pink",
      ), 2100);
      return () => clearTimeout(t);
    }
  }, [locked, productName, say]);

  const buyOne = () => {
    unlockProduct(productName);
    setBought("one");
    say(`${productName} is yours forever — every step, the verdict and unlimited PDF exports. Enjoy the deep laps!`, "green");
    setTimeout(() => setBought(null), 3200);
  };
  const buyAll = () => {
    unlockAll();
    setBought("all");
    say("Monthly Premium unlocked — full Riser's Analytics access, every verdict, unlimited PDFs and 2027 data the moment it lands. Welcome to the fast lane!", "gold");
    setTimeout(() => setBought(null), 3200);
  };

  return (
    <div className="relative">
      {/* the fading content */}
      <div
        aria-hidden={locked}
        className={`transition-all duration-700 ${
          locked
            ? `pointer-events-none select-none blur-[7px] saturate-[0.45] ${vh === "half" ? "max-h-[46vh] overflow-hidden" : ""}`
            : ""
        } ${locked ? "opacity-[0.38]" : "opacity-100"}`}
        style={locked ? { maskImage: "linear-gradient(180deg, black 55%, transparent 96%)", WebkitMaskImage: "linear-gradient(180deg, black 55%, transparent 96%)" } : undefined}
      >
        {children}
      </div>

      {/* the invitation */}
      <AnimatePresence>
        {locked && variant === "compact" && (
          <motion.div
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: "-30px" }}
            className="relative -mt-24 flex justify-center px-4 pb-8"
          >
            <div className="pointer-events-none absolute inset-x-0 -top-16 bottom-0 bg-gradient-to-b from-transparent via-[#070C18]/55 to-[#070C18]/92" />
            <motion.div
              initial={{ y: 22, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-30px" }}
              transition={{ type: "spring", stiffness: 230, damping: 25 }}
              className="glass relative z-10 flex w-full max-w-2xl flex-wrap items-center justify-center gap-3 rounded-2xl px-5 py-4 text-center"
            >
              <span className="flex items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.2em] text-[#FFD23F]">
                <Lock className="h-3.5 w-3.5" /> More premium laps below the fold
              </span>
              <span className="text-[12px] text-white/85">Full step, verdict & PDF await in {productName}.</span>
              <Link href="/premium" className="sweep rounded-full bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-4 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-[#0A0D12] transition hover:brightness-110">
                Unlock — from $4
              </Link>
            </motion.div>
          </motion.div>
        )}
        {locked && variant === "full" && (
          <motion.div
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-30px" }}
            className={`relative ${vh === "half" ? "-mt-[42vh]" : "-mt-56"} flex items-start justify-center px-4 pb-10`}
          >
            {/* fade veil */}
            <div className="pointer-events-none absolute inset-x-0 -top-24 bottom-0 bg-gradient-to-b from-transparent via-[#070C18]/60 to-[#070C18]/95" />

            <motion.div
              initial={{ y: 34, scale: 0.94, opacity: 0 }} whileInView={{ y: 0, scale: 1, opacity: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ type: "spring", stiffness: 210, damping: 24 }}
              className="glass relative z-10 w-full max-w-xl overflow-hidden rounded-3xl p-6 text-center sm:p-8"
              style={{ boxShadow: "0 30px 90px rgba(0,0,0,0.6), 0 0 60px rgba(255,210,63,0.10)" }}
            >
              <motion.span
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(255,210,63,0.28), transparent 70%)" }}
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.9, 0.5] }} transition={{ duration: 4.5, repeat: Infinity }}
              />
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD23F] to-[#FF8A3B] shadow-[0_0_34px_rgba(255,190,60,0.5)]">
                <Crown className="h-6 w-6 text-[#0A0D12]" strokeWidth={2.4} />
              </span>
              <p className="mt-4 font-display text-[12px] font-bold uppercase tracking-[0.3em] text-[#FFD23F]">
                That&apos;s your free pit wall
              </p>
              <h3 className="mx-auto mt-2 max-w-md font-display text-[20px] font-bold leading-snug text-white sm:text-[22px]">
                {productName} keeps its best laps behind this gate
              </h3>
              <p className="mx-auto mt-2.5 max-w-md text-[13px] leading-relaxed text-white/60">
                You&apos;ve seen the opening two steps — the analysis keeps accelerating: deeper charts,
                the decisive numbers, the final verdict and the downloadable PDF report.
                Racing, but make it premium.
              </p>
              <div className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-1.5 text-[12px] text-white/85">
                {["Steps 3-6 unlocked", "Final verdict card", "Premium PDF export", "Unlimited re-runs"].map(f => (
                  <span key={f} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">
                    <Check className="h-3 w-3 text-[#27F4D2]" /> {f}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                <button onClick={buyAll}
                  className="sweep group w-full rounded-xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-5 py-3 font-head text-[13px] font-bold uppercase tracking-wider text-[#0A0D12] shadow-[0_10px_30px_rgba(255,180,60,0.35)] transition hover:shadow-[0_10px_40px_rgba(255,180,60,0.55)] active:scale-[0.98] sm:w-auto">
                  <span className="flex items-center justify-center gap-2">
                    <Crown className="h-4 w-4" />
                    {bought === "all" ? "Unlocked — enjoy!" : "Go Premium $18/mo"}
                  </span>
                </button>
                <button onClick={buyOne}
                  className="sweep w-full rounded-xl border border-[#FF7AC8]/45 bg-[#FF7AC8]/10 px-5 py-3 font-head text-[13px] font-bold uppercase tracking-wider text-[#FF7AC8] transition hover:bg-[#FF7AC8]/20 active:scale-[0.98] sm:w-auto">
                  <span className="flex items-center justify-center gap-2">
                    <Lock className="h-4 w-4" />
                    {bought === "one" ? "Yours forever!" : `Just this one — $4`}
                  </span>
                </button>
              </div>
              <Link href="/premium" className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-white/80 transition hover:text-white/80">
                <Sparkles className="h-3 w-3" /> Compare all three plans first
              </Link>
              <p className="mt-2 text-[12px] text-white/75">Demo checkout — unlocks instantly, no card needed.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
