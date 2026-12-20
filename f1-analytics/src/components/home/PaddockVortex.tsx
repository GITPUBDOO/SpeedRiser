"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Quote } from "lucide-react";

interface VortexCard {
  id: string;
  index: string;
  title: string;
  badge: string;
  tagline: string;
  quote: string;
  desc: string;
  href: string;
  image: string;
  color: string;
  kpi1: { value: string; label: string };
  kpi2: { value: string; label: string };
  role: string;
  focus: string;
}

const VORTEX_CARDS: VortexCard[] = [
  {
    id: "race-center",
    index: "01",
    title: "Race Center",
    badge: "Race Center",
    tagline: "Five reds, then go.",
    quote: "Races are rarely won on the fastest lap — they're stolen two laps earlier in the pit window.",
    desc: "Tyre cliffs, undercut windows, raw stint pace, and overtaking zones — decoded round by round.",
    href: "/race-center",
    image: "/images/race-center-start.jpg",
    color: "#FF3B30",
    kpi1: { value: "23", label: "2026 rounds tracked" },
    kpi2: { value: "6", label: "animated decode steps" },
    role: "Strategy & Pace Hub",
    focus: "Tyres · Undercuts · Traffic",
  },
  {
    id: "paddock-corner",
    index: "02",
    title: "Paddock Corner",
    badge: "Paddock",
    tagline: "Box, box, box.",
    quote: "Every championship car is just thousands of small team decisions lined up in the same direction.",
    desc: "Team form waves, development war rooms, and points efficiency measured against real car potential.",
    href: "/paddock-corner",
    image: "/images/paddock-pitwall.jpg",
    color: "#FACC15",
    kpi1: { value: "736", label: "Mercedes WCC pts" },
    kpi2: { value: "1 PT", label: "Red Bull vs McLaren" },
    role: "Constructors' Intelligence",
    focus: "Form · Upgrades · Efficiency",
  },
  {
    id: "drivers-lounge",
    index: "03",
    title: "Driver's Lounge",
    badge: "Drivers",
    tagline: "Late brake, early apex.",
    quote: "Your teammate drives the exact same machine — that's why garage duels never lie.",
    desc: "Driver DNA fingerprints, Saturday qualifying mastery, and equal-machinery teammate duels.",
    href: "/drivers-lounge",
    image: "/images/drivers-grid-podium.jpg",
    color: "#22C55E",
    kpi1: { value: "20y", label: "youngest champion" },
    kpi2: { value: "442", label: "Antonelli 2026 pts" },
    role: "Driver Comparison Lab",
    focus: "DNA · Quali · Teammates",
  },
  {
    id: "cars-garage",
    index: "04",
    title: "Car's Garage",
    badge: "Engineering",
    tagline: "Grip builds speed.",
    quote: "Peak downforce grabs headlines; balance through medium-speed corners wins Sundays.",
    desc: "Active-aero efficiency, power-unit balance, and track-by-track setup trade-offs stripped bare.",
    href: "/cars-garage",
    image: "/images/eng-hybrid-aero.jpg",
    color: "#3B82F6",
    kpi1: { value: "11", label: "2026 constructors" },
    kpi2: { value: "50/50", label: "hybrid era focus" },
    role: "Technical Analysis",
    focus: "Aero · Power · Setup",
  },
  {
    id: "season-pulse",
    index: "05",
    title: "Season Pulse",
    badge: "Pulse",
    tagline: "History in motion.",
    quote: "Standings show who finished on top; momentum curves reveal the exact Sunday the title swung.",
    desc: "Cumulative title curves, momentum forecasts, and championship pyramids across every race weekend.",
    href: "/season-pulse",
    image: "/images/yas-marina-twilight.jpg",
    color: "#F97316",
    kpi1: { value: "+101", label: "title-winning gap" },
    kpi2: { value: "R19", label: "clinched in Mexico" },
    role: "Season Arc & History",
    focus: "Titles · Momentum · Peaks",
  },
  {
    id: "race-calendar",
    index: "06",
    title: "Race Calendar",
    badge: "Calendar",
    tagline: "24 chapters ahead.",
    quote: "Between lights out and midnight pack-up, 1,400 tonnes of Formula 1 cross continents together.",
    desc: "Full 2026 verified results with freight logistics dossiers, plus the month-by-month 2027 schedule.",
    href: "/race-calendar",
    image: "/images/track-monaco.jpg",
    color: "#FFFFFF",
    kpi1: { value: "23", label: "2026 completed" },
    kpi2: { value: "24", label: "2027 upcoming" },
    role: "Schedule & Logistics",
    focus: "Results · Freight · Dossiers",
  },
  {
    id: "newsroom",
    index: "07",
    title: "Newsroom",
    badge: "Newsroom",
    tagline: "Signal over noise.",
    quote: "We skip recycled soundbites — every Briefing gives you the facts, the context, and six shots to share.",
    desc: "Independent F1 briefings across 5 desk voices paired with 6 shareable Pitstop Shots on every story.",
    href: "/newsroom",
    image: "/images/newsroom-paddock.jpg",
    color: "#22C55E",
    kpi1: { value: "9/9", label: "live F1 feeds" },
    kpi2: { value: "6", label: "Pitstop Shots / story" },
    role: "Editorial & Wire",
    focus: "The Briefing · Guardrails",
  },
  {
    id: "risers-desk",
    index: "08",
    title: "Riser's Desk",
    badge: "Rankings",
    tagline: "Top 20, ranked.",
    quote: "Forget just the trophy — who truly extracted the most from the car sitting beneath them?",
    desc: "Our flagship car-adjusted ranking of 2026's Top 20 F1 drivers — scored honestly against teammate and car.",
    href: "/risers-desk/top-20-2026",
    image: "/images/tyres-stack.jpg",
    color: "#FACC15",
    kpi1: { value: "20", label: "F1 drivers scored" },
    kpi2: { value: "4", label: "transparent metrics" },
    role: "Annual Publication",
    focus: "Car-Adjusted · Teammate Delta",
  },
  {
    id: "data-lab",
    index: "09",
    title: "Data Lab",
    badge: "Data Engine",
    tagline: "Feed raw data.",
    quote: "Raw timing sheets are messy — every repair, warning, and insight is logged right in front of your eyes.",
    desc: "Auto-pull live Jolpica & OpenF1 race feeds or paste messy JSON — watch Cleanse, Integrate, Reason & Dispatch run.",
    href: "/data-lab",
    image: "/images/cockpit-steering.jpg",
    color: "#3B82F6",
    kpi1: { value: "4", label: "pipeline stages" },
    kpi2: { value: "1-CLICK", label: "live race auto-pull" },
    role: "Live Ingestion Console",
    focus: "Cleanse · Reason · Dispatch",
  },
];

export function PaddockVortex() {
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<VortexCard | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  // Smooth continuous orbital drift (pauses on hover or when inspecting in-place)
  useEffect(() => {
    if (paused || selected) {
      lastRef.current = 0;
      return;
    }
    const tick = (now: number) => {
      if (lastRef.current) {
        const dt = (now - lastRef.current) / 1000;
        setAngle(prev => (prev + dt * 0.21) % (Math.PI * 2));
      }
      lastRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [paused, selected]);

  const N = VORTEX_CARDS.length;
  const activeCard = VORTEX_CARDS[activeIdx] ?? VORTEX_CARDS[0];

  const stepCard = (dir: -1 | 1) => {
    if (selected) {
      const idx = VORTEX_CARDS.findIndex(c => c.id === selected.id);
      const nextIdx = (idx + dir + N) % N;
      setSelected(VORTEX_CARDS[nextIdx]);
      setActiveIdx(nextIdx);
    } else {
      setAngle(a => a + dir * ((Math.PI * 2) / N));
    }
  };

  return (
    <section
      aria-label="SPEEDRISER 3D Orbital Showcase"
      className="sr-frame sr-snap relative mt-6 overflow-hidden rounded-[28px] bg-[#050406] lg:h-[560px] lg:min-h-[560px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Dramatic radial spotlight core + subtle studio light rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: selected
            ? `radial-gradient(circle at 28% 50%, ${selected.color}26 0%, rgba(10,10,12,0.92) 55%, #050406 100%)`
            : "radial-gradient(circle at 50% 50%, rgba(255,245,240,0.24) 0%, rgba(225,6,0,0.10) 18%, rgba(10,10,12,0.92) 56%, #050406 100%)",
        }}
      />
      {!selected && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20"
          style={{
            background:
              "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.24) 0deg 4deg, transparent 4deg 30deg)",
            maskImage: "radial-gradient(circle, black 10%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 72%)",
          }}
        />
      )}

      {/* Top minimal studio header */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 pt-5 sm:px-8">
        {selected ? (
          <button
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-4 py-1.5 font-head text-[12px] font-bold uppercase tracking-wider text-white transition hover:border-[#22C55E] hover:text-[#22C55E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to 3D Orbit
          </button>
        ) : (
          <p className="font-mono text-[12px] font-bold uppercase tracking-[0.26em] text-[#FACC15]">
            Interactive 3D Stage · Hover to pause · Click any card to preview inside
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={() => stepCard(-1)}
            aria-label="Previous card"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition hover:border-[#22C55E] hover:text-[#22C55E]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => stepCard(1)}
            aria-label="Next card"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* IN-PLACE MORPH: 3D Orbital Stage <-> Bold Kerbline Detail View */}
      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div
            key="orbit-view"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* Compact Stage · Bigger, Taller Orbiting Cards */}
            <div
              className="relative mx-auto h-[350px] w-full max-w-6xl sm:h-[420px]"
              style={{ perspective: "1300px" }}
            >
              {VORTEX_CARDS.map((card, i) => {
                const theta = angle + (i / N) * Math.PI * 2;
                const x = Math.cos(theta) * 36;
                const y = Math.sin(theta) * 18;
                const depth = (Math.sin(theta) + 1) / 2;
                const scale = 0.62 + depth * 0.48;
                const opacity = 0.42 + depth * 0.58;
                const rotateY = -Math.cos(theta) * 18;
                const rotateZ = Math.cos(theta) * 3.5;

                return (
                  <button
                    key={card.id}
                    onClick={() => {
                      setSelected(card);
                      setActiveIdx(i);
                    }}
                    onMouseEnter={() => setActiveIdx(i)}
                    className="group absolute left-1/2 top-1/2 overflow-hidden rounded-2xl text-left transition-shadow duration-300 focus:outline-none"
                    style={{
                      width: "clamp(200px, 23vw, 310px)",
                      aspectRatio: "4 / 3",
                      transform: `translate(-50%, -50%) translate3d(${x}vw, ${y}%, 0) scale(${scale}) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
                      opacity,
                      zIndex: Math.round(depth * 40),
                      border: `3.5px solid ${card.color}`,
                      boxShadow: `0 22px 54px rgba(0,0,0,0.78), 0 0 ${Math.round(depth * 28)}px ${card.color}60`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover brightness-105 contrast-105 saturate-110 transition duration-500 group-hover:scale-110"
                    />
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <span
                      className="absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#070C18]"
                      style={{ background: card.color }}
                    >
                      {card.badge}
                    </span>
                    <span className="absolute bottom-2.5 left-3 right-3 font-display text-[15px] font-black leading-tight text-white drop-shadow">
                      {card.tagline}
                    </span>
                  </button>
                );
              })}

              {/* Right-edge vertical tick scrubber */}
              <div className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
                {VORTEX_CARDS.map((c, i) => (
                  <span
                    key={c.id}
                    className="h-[2px] rounded-full transition-all duration-300"
                    style={{
                      width: i === activeIdx ? 24 : 8,
                      background: i === activeIdx ? activeCard.color : "rgba(255,255,255,0.3)",
                      boxShadow: i === activeIdx ? `0 0 10px ${activeCard.color}` : undefined,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Bottom-left minimal editorial readout */}
            <div className="relative z-20 flex flex-wrap items-end justify-between gap-4 px-6 pb-6 sm:px-8">
              <div>
                <p className="font-mono text-[12px] font-bold text-white/85">
                  <span style={{ color: activeCard.color }}>{activeCard.index}</span> / 0{N} · {activeCard.role}
                </p>
                <h2 className="mt-1 flex items-center gap-2.5 font-display text-[30px] font-black leading-none text-white sm:text-[40px]">
                  <span className="h-3 w-3 rounded-full" style={{ background: activeCard.color, boxShadow: `0 0 16px ${activeCard.color}` }} />
                  {activeCard.title}
                </h2>
              </div>

              <button
                onClick={() => setSelected(activeCard)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-head text-[12.5px] font-black uppercase tracking-wider text-[#0A0A0C] transition hover:bg-[#FACC15]"
              >
                Preview {activeCard.title} <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`detail-${selected.id}`}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 grid items-center gap-8 px-6 pb-8 pt-6 sm:px-10 sm:pb-10 lg:grid-cols-12"
          >
            {/* LEFT (7 cols): Thick Solid-Color Tilted Hero Frame */}
            <div className="lg:col-span-7">
              <div
                className="relative aspect-[16/10] overflow-hidden rounded-[22px] transition duration-500 hover:rotate-0"
                style={{
                  border: `5px solid ${selected.color}`,
                  boxShadow: `0 28px 80px rgba(0,0,0,0.85), 0 0 46px ${selected.color}44`,
                  transform: "perspective(1000px) rotateY(4deg) rotateZ(-0.6deg)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.image}
                  alt={selected.title}
                  className="h-full w-full object-cover brightness-105 contrast-105 saturate-110"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span
                  className="absolute right-4 top-4 rounded-full px-3 py-1 font-display text-[12px] font-black text-[#060608]"
                  style={{ background: selected.color }}
                >
                  ● {selected.badge}
                </span>
                <p className="absolute bottom-5 left-6 max-w-md font-display text-[28px] font-black leading-[1.04] text-white drop-shadow-xl sm:text-[38px]">
                  {selected.tagline}
                </p>
              </div>
            </div>

            {/* RIGHT (5 cols): Editorial Quote + KPIs + Direct Page Link */}
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="flex items-center gap-2 font-mono text-[12px] font-bold text-white/85">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: selected.color }} />
                {selected.index} / 0{N} · {selected.role}
              </p>

              <h3 className="mt-2 font-display text-[36px] font-black leading-[1.04] text-white sm:text-[44px]">
                {selected.title}
              </h3>

              {/* Signature Quote Block */}
              <blockquote
                className="mt-4 rounded-2xl border-l-4 bg-white/[0.04] px-4 py-3"
                style={{ borderColor: selected.color }}
              >
                <p className="flex items-start gap-2 font-display text-[15px] italic leading-relaxed text-white">
                  <Quote className="mt-1 h-4 w-4 shrink-0" style={{ color: selected.color }} />
                  <span>&ldquo;{selected.quote}&rdquo;</span>
                </p>
              </blockquote>

              <p className="mt-3 text-[13.5px] leading-relaxed text-white/85">
                {selected.desc}
              </p>

              {/* 2 Oversized KPIs */}
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <p className="font-num text-[32px] font-bold leading-none text-white">{selected.kpi1.value}</p>
                  <p className="mt-1 text-[12px] text-white/75">{selected.kpi1.label}</p>
                </div>
                <div>
                  <p className="font-num text-[32px] font-bold leading-none text-white">{selected.kpi2.value}</p>
                  <p className="mt-1 text-[12px] text-white/75">{selected.kpi2.label}</p>
                </div>
              </div>

              {/* Hairline Row */}
              <div className="mt-5 flex items-center justify-between border-y border-white/15 py-2.5 text-[12.5px]">
                <span className="text-white/75">Focus</span>
                <span className="font-bold text-white">{selected.focus}</span>
              </div>

              {/* Crisp White Pill CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={selected.href}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-head text-[13px] font-black uppercase tracking-wider text-[#060608] transition hover:bg-[#22C55E]"
                >
                  Open {selected.title} <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-3 font-head text-[12px] font-bold uppercase tracking-wider text-white transition hover:border-white"
                >
                  All 9 Cards
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
