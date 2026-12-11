import Link from "next/link";
import { Flag, Shield, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative mt-20 border-t border-white/8 bg-[#05080F]/90">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E10600] to-[#FF4D42]">
                <Flag className="h-4 w-4 text-white" strokeWidth={2.6} />
              </span>
              <span className="font-display text-[16px] font-black tracking-[0.12em] text-white">
                SPEED<span className="text-gradient">RISE</span>
              </span>
            </div>
            <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-white/50">
              SPEEDRISE is an independent Formula 1 analytics platform. We transform the 2026 season into
              interactive, animated analytics products — from tyre strategy to title races — built by fans, for fans.
            </p>
            <div className="mt-5 flex gap-2">
              {["#E10600", "#FFD23F", "#27F4D2", "#4D9FFF", "#FF8A3B"].map(c => (
                <span key={c} className="h-2 w-8 rounded-full" style={{ background: c, boxShadow: `0 0 12px ${c}88` }} />
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-white/40">Analytics</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px] text-white/55">
              {[["Race Center", "/race-center"], ["Paddock Corner", "/paddock-corner"], ["Driver's Lounge", "/drivers-lounge"], ["Car's Garage", "/cars-garage"], ["Season Pulse", "/season-pulse"]].map(([l, h]) => (
                <li key={h}><Link href={h} className="link-fx transition hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.24em] text-white/40">More</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px] text-white/55">
              <li><Link href="/race-calendar" className="link-fx transition hover:text-white">Race Calendar</Link></li>
              <li><Link href="/premium" className="link-fx transition hover:text-white">Go Premium</Link></li>
              <li><Link href="/" className="link-fx transition hover:text-white">Home Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/8 bg-white/[0.02] p-5">
          <div className="flex gap-3">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD23F]" />
            <p className="text-[11.5px] leading-relaxed text-white/45">
              <span className="font-semibold text-white/70">Disclaimer:</span> SPEEDRISE is an independent analytics
              platform and is not affiliated with, endorsed by, or connected to Formula 1, the FIA, Formula One Group
              or any team. All content, visualisations, tools and design are the original work of SPEEDRISE and may not
              be copied, reproduced or redistributed without permission. Headline statistics reference official
              publicly reported 2026 season figures; round-by-round visualisations are modelled from official totals
              for illustrative purposes.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/6 pt-6 text-[11px] text-white/35">
          <p>© 2026 SPEEDRISE Analytics. All rights reserved. Built with <Heart className="inline h-3 w-3 text-[#FF7AC8]" /> for the racing community.</p>
          <p className="font-mono tracking-wider">EST. 2026 · SEASON DECODED</p>
        </div>
      </div>
    </footer>
  );
}
