"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Minus, Zap } from "lucide-react";

type Tone = "teal" | "pink" | "green" | "gold";
interface Msg { id: number; text: string; tone: Tone }

const Ctx = createContext<{ say: (text: string, tone?: Tone) => void }>({ say: () => {} });
export const useAssistant = () => useContext(Ctx);

const TONE_CLS: Record<Tone, string> = {
  teal: "glass-teal", pink: "glass-pink", green: "glass-green", gold: "glass-gold",
};
const TONE_HEX: Record<Tone, string> = {
  teal: "#27F4D2", pink: "#FF7AC8", green: "#8BFF6B", gold: "#FFD23F",
};

const GREETINGS: Record<string, { text: string; tone: Tone }> = {
  "/": { text: "Welcome to SPEEDRISER HQ! I'm Mr. Prix, your paddock companion. Scroll the championship dashboard, catch the newsroom, or tap any driver card to meet the stars. Ask me anything — I live for this!", tone: "teal" },
  "/race-center": { text: "Race Center — my favourite room! Start with Tyre Decoder: pick a round, choose up to 3 drivers, and watch 6 steps of strategy decode. Pro tip: the undercut window chart is where races are secretly won.", tone: "teal" },
  "/paddock-corner": { text: "Paddock Corner, team HQ territory! Try Team Form Cycle on Mercedes — watch the 736-point championship breathing. The Development War Room is the paddock's juiciest gossip machine.", tone: "gold" },
  "/drivers-lounge": { text: "Driver's Lounge! Print some DNA — Antonelli vs Verstappen is a generational matchup. And the Team-mate Duel settles garage debates with receipts. Ready when you are!", tone: "green" },
  "/cars-garage": { text: "Car's Garage — where the engineering lives! The Aero Balance Lab shows why Mercedes ruled 2026, and the Power Unit Gauge covers Ford's comeback. Choose your cars and let the wind tunnel of numbers run!", tone: "pink" },
  "/season-pulse": { text: "Season Pulse — the history room! The Title Race Tracker replays the youngest coronation in F1 history. Bring the PDF export — this is a keep-forever kind of story.", tone: "gold" },
  "/race-calendar": { text: "The 2026 calendar, all 23 chapters! Click any Grand Prix to open its accordion — six sections each, from strategy to trivia. And peek at 2027: the component is already wired for the future!", tone: "teal" },
  "/premium": { text: "Ah, the trophy room! $4 for a single analytics product forever, or $18/month for the whole grid. The comparison chart below shows every unlock. Choose your seat!", tone: "pink" },
};

const FACTS: { text: string; tone: Tone }[] = [
  { text: "F1 pit crews change all four tyres in under 2 seconds — the fastest team choreography in sport.", tone: "teal" },
  { text: "An F1 car can accelerate 0-100 km/h and back to 0 in under 4 seconds total.", tone: "pink" },
  { text: "During a race, an F1 driver's heart rate averages 160-180 bpm — with peaks near 200 on the grid.", tone: "green" },
  { text: "A 2026-era F1 car generates over 5G of lateral force in fast corners — neck muscles are survival kit.", tone: "gold" },
  { text: "Antonelli became the youngest World Champion ever at 20 years, 68 days — breaking Vettel's 2010 record.", tone: "teal" },
  { text: "The carbon brakes of an F1 car work above 500°C — cold brakes simply don't stop the car.", tone: "pink" },
  { text: "Dry F1 tyres perform best in a narrow thermal window — like a violin, they must be tuned warm.", tone: "green" },
  { text: "Monaco's layout is so tight that podium cars are lifted by crane into position after parc fermé.", tone: "gold" },
];

export function AssistantProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<Msg | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [peek, setPeek] = useState(false);
  const idRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  const say = useCallback((text: string, tone: Tone = "teal") => {
    idRef.current += 1;
    setMsg({ id: idRef.current, text, tone });
    setMinimized(false);
    setPeek(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPeek(false), 14000);
  }, []);

  // greeting on route change
  useEffect(() => {
    const g = GREETINGS[pathname];
    const t = setTimeout(() => {
      if (g) say(g.text, g.tone);
      else say("New territory unlocked! Explore freely — I'll float here if you need me.", "teal");
    }, 900);
    return () => clearTimeout(t);
  }, [pathname, say]);

  const surprise = () => {
    const f = FACTS[Math.floor(Math.random() * FACTS.length)];
    say(f.text, f.tone);
  };

  return (
    <Ctx.Provider value={{ say }}>
      {children}

      {/* floating companion — elevated on mobile so it never collides with QuickDock */}
      <div className="fixed bottom-20 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
        <AnimatePresence mode="wait">
          {msg && !minimized && peek && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`glass ${TONE_CLS[msg.tone]} w-[300px] rounded-3xl p-4 sm:w-[340px]`}
            >
              <div className="flex items-start gap-3">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E10600] to-[#FF7AC8] shadow-lg">
                  <motion.span className="absolute inset-0 rounded-full border-2"
                    style={{ borderColor: TONE_HEX[msg.tone] }}
                    animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity }} />
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-[12px] font-bold uppercase tracking-[0.22em] text-white">Mr. Prix</p>
                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-widest text-white/60">Paddock Guide</span>
                    <button onClick={() => setMsg(null)} className="ml-auto rounded-full p-0.5 text-white/80 transition hover:bg-white/10 hover:text-white"><X className="h-3.5 w-3.5" /></button>
                    <button onClick={() => setMinimized(true)} className="rounded-full p-0.5 text-white/80 transition hover:bg-white/10 hover:text-white"><Minus className="h-3.5 w-3.5" /></button>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/85">{msg.text}</p>
                  <div className="mt-3 flex gap-1.5">
                    <button onClick={surprise} className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-semibold text-white/75 transition hover:bg-white/15 hover:text-white">
                      ✦ Surprise me
                    </button>
                    <button onClick={() => setMinimized(true)} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] font-semibold text-white/85 transition hover:text-white/80">
                      Later, Mr. Prix
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* bubble */}
        <motion.button
          onClick={() => (minimized || !peek ? (setMinimized(false), setPeek(true), say(GREETINGS[pathname]?.text ?? "Back on the grid! What shall we explore?", GREETINGS[pathname]?.tone ?? "teal")) : setMinimized(true))}
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}
          className={`relative flex h-13 w-13 items-center justify-center rounded-full ${minimized ? "anim-pulse-glow-red" : "anim-pulse-glow"}`}
          style={{ height: 52, width: 52, background: "linear-gradient(135deg,#E10600,#FF7AC8 60%,#27F4D2)" }}
          aria-label="Mr. Prix paddock guide"
        >
          <Zap className="h-5 w-5 text-white" strokeWidth={2.5} />
          {!minimized && !peek && (
            <motion.span className="absolute -left-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#8BFF6B]"
              animate={{ scale: [1, 1.4], opacity: [1, 0.5] }} transition={{ duration: 1.2, repeat: Infinity }} />
          )}
        </motion.button>
      </div>
    </Ctx.Provider>
  );
}
