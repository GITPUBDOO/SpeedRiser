"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { ChevronDown, Mail, User, Crown, Flag, Home, CalendarDays, Gauge, Activity, Swords, Wrench, Newspaper, FlaskConical } from "lucide-react";

const SECTIONS = [
  { href: "/race-center", label: "Race Center", icon: Flag, desc: "Tyres, pace & overtaking", color: "#FF3B30" },
  { href: "/paddock-corner", label: "Paddock Corner", icon: Activity, desc: "Team form & development", color: "#FACC15" },
  { href: "/drivers-lounge", label: "Driver's Lounge", icon: Swords, desc: "DNA, quali & duels", color: "#22C55E" },
  { href: "/cars-garage", label: "Car's Garage", icon: Wrench, desc: "Aero, power & setup", color: "#3B82F6" },
  { href: "/season-pulse", label: "Season Pulse", icon: Gauge, desc: "Title races & momentum", color: "#F97316" },
  { href: "/race-calendar", label: "Race Calendar", icon: CalendarDays, desc: "Official 2026 results · sourced", color: "#FFFFFF" },
  { href: "/data-lab", label: "Data Lab", icon: FlaskConical, desc: "Auto-pull live feeds · watch it reason", color: "#3B82F6" },
  { href: "/newsroom", label: "Newsroom", icon: Newspaper, desc: "The Briefing & 6 Pitstop Shots", color: "#22C55E" },
  { href: "/risers-desk/top-20-2026", label: "Riser's Desk", icon: Crown, desc: "Top 20 F1 Drivers of 2026", color: "#FACC15" },
];

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#E10600] to-[#FF4D42] shadow-[0_0_20px_rgba(225,6,0,0.5)]">
        <motion.span
          initial={{ x: "-120%" }} animate={{ x: "120%" }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.2 }}
          className="absolute inset-y-0 w-1/2 skew-x-[-18deg] bg-white/25 blur-[2px]"
        />
        <Flag className="relative h-4 w-4 text-white" strokeWidth={2.6} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[16px] font-black tracking-[0.12em] text-white transition group-hover:text-glow-red">
          SPEED<span className="text-gradient">RISE</span>
        </span>
        <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em] text-white/80">F1 Analytics</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const [openMenu, setOpenMenu] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const railScale = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#070C18]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Logo />

        {/* center nav */}
        <nav className="mx-auto hidden items-center gap-1 lg:flex">
          <Link href="/" className="link-fx rounded-lg px-3 py-2 font-head text-[13.5px] font-bold text-white/75 transition hover:text-white">
            Home
          </Link>

          <div className="relative" onMouseEnter={() => setOpenMenu(true)} onMouseLeave={() => setOpenMenu(false)}>
            <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-head text-[13.5px] font-bold text-white/75 transition hover:text-white">
              Sections <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {openMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute left-1/2 top-full z-50 w-[780px] max-w-[92vw] -translate-x-1/2 pt-2.5"
                >
                  <div className="glass-menu grid grid-cols-3 gap-2 rounded-2xl p-3">
                    {SECTIONS.map(s => (
                      <Link key={s.href} href={s.href} onClick={() => setOpenMenu(false)}
                        className="lift group flex items-center gap-3 rounded-xl border border-transparent bg-white/[0.04] px-3.5 py-2.5 transition hover:border-white/20 hover:bg-white/[0.08]">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10" style={{ background: `${s.color}18` }}>
                          <s.icon className="h-4 w-4" style={{ color: s.color }} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-head text-[13.5px] font-bold" style={{ color: s.color }}>{s.label}</span>
                          <span className="block truncate text-[12px] text-white/80">{s.desc}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/newsroom"
            className="link-fx flex items-center gap-1.5 rounded-lg px-3 py-2 font-head text-[13.5px] font-bold text-white/75 transition hover:text-white">
            <Newspaper className="h-3.5 w-3.5" /> Newsroom
          </Link>

          <button onClick={() => setNewsOpen(!newsOpen)}
            className="sweep flex items-center gap-1.5 rounded-xl border border-[#27F4D2]/40 bg-[#27F4D2]/10 px-3.5 py-2 font-head text-[12px] font-bold uppercase tracking-wider text-[#27F4D2] transition hover:bg-[#27F4D2]/20">
            <Mail className="h-3.5 w-3.5" /> Newsletter
          </button>
        </nav>

        {/* mobile nav */}
        <div className="mx-auto lg:hidden">
          <div className="relative" onClick={() => setOpenMenu(!openMenu)}>
            <button className="flex items-center gap-1 rounded-lg border border-white/12 px-3 py-1.5 font-head text-[12px] font-bold text-white/80">
              Sections <ChevronDown className={`h-3 w-3 transition ${openMenu ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {openMenu && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="glass-menu absolute right-0 top-full z-50 mt-2 w-56 rounded-xl p-2">
                  <Link href="/" onClick={() => setOpenMenu(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 font-head text-[13px] font-semibold text-white/80 hover:bg-white/5"><Home className="h-3.5 w-3.5" /> Home</Link>
                  {SECTIONS.map(s => (
                    <Link key={s.href} href={s.href} onClick={() => setOpenMenu(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 font-head text-[13px] font-semibold text-white/80 hover:bg-white/5">
                      <s.icon className="h-3.5 w-3.5" style={{ color: s.color }} /> {s.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* right cluster */}
        <div className="flex items-center gap-2.5">
          <div className="relative" onClick={() => setOpenProfile(!openProfile)}>
            <button className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-[#121C33] to-[#0A1120] transition hover:border-[#27F4D2]/50">
              <User className="h-4 w-4 text-white/80" />
            </button>
            <AnimatePresence>
              {openProfile && (
                <motion.div initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                  className="glass-menu absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl p-4">
                  <p className="font-head text-[14px] font-bold text-white">Guest Paddock Pass</p>
                  <p className="mt-1 text-[12px] text-white/80">Sign in to sync your analytics selections & PDFs.</p>
                  <div className="mt-3 space-y-1.5 text-[12px]">
                    <p className="rounded-lg bg-white/5 px-3 py-2 text-white/70">Free tier — 2 steps of every product</p>
                    <Link href="/premium" onClick={() => setOpenProfile(false)} className="flex items-center gap-1.5 rounded-lg bg-[#FFD23F]/15 px-3 py-2 font-semibold text-[#FFD23F] transition hover:bg-[#FFD23F]/25">
                      <Crown className="h-3.5 w-3.5" /> Unlock everything
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href="/premium"
            className="sweep group hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FFD23F] to-[#FF8A3B] px-4 py-2 font-head text-[13px] font-bold uppercase tracking-wider text-[#0A0D12] shadow-[0_0_22px_rgba(255,180,60,0.35)] transition hover:shadow-[0_0_32px_rgba(255,180,60,0.55)] sm:flex">
            <Crown className="h-3.5 w-3.5" /> Go Premium
          </Link>
        </div>
      </div>

      {/* newsletter drawer */}
      <AnimatePresence>
        {newsOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/8 bg-[#0A1120]/95">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
              <div>
                <p className="font-display text-[13px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">The Downforce Weekly</p>
                <p className="mt-1 text-[12.5px] text-white/85">Race debriefs, analytics drops & the numbers behind the headlines. Every Tuesday, in style.</p>
              </div>
              {subscribed ? (
                <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex items-center gap-2 rounded-xl bg-[#27F4D2]/15 px-4 py-3 text-[13px] font-semibold text-[#27F4D2]">
                  <Flag className="h-4 w-4" /> You&apos;re on the grid — see you Tuesday!
                </motion.p>
              ) : (
                <form onSubmit={e => { e.preventDefault(); if (email.includes("@")) setSubscribed(true); }}
                  className="flex gap-2">
                  <input value={email} onChange={e => setEmail(e.target.value)} type="email" required placeholder="your@email.com"
                    className="w-56 rounded-xl border border-white/12 bg-[#0D1526] px-4 py-2.5 text-[13px] text-white placeholder:text-white/75 outline-none transition focus:border-[#27F4D2]/60" />
                  <button type="submit" className="sweep rounded-xl bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF] px-5 py-2.5 text-[13px] font-bold text-[#05080F] transition hover:brightness-110">
                    Subscribe
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* racing scroll progress rail (inspired by SpeedersLane) */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: railScale }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#E10600] via-[#FFD23F] to-[#27F4D2] shadow-[0_0_12px_rgba(39,244,210,0.65)]"
      />
    </header>
  );
}
