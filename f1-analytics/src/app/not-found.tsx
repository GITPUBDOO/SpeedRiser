import Link from "next/link";
import { Compass, Flag, Newspaper } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-28 text-center">
      <p className="font-mono text-[68px] font-black leading-none text-gradient-warm">404</p>
      <h1 className="mt-4 font-display text-[26px] font-black text-white sm:text-[32px]">
        Wrong turn — off the racing line.
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/80">
        That page isn&apos;t on the SPEEDRISER grid. Jump back to Home, explore Riser&apos;s Analytics, or catch the latest Briefing in the Newsroom.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E10600] to-[#FF4D42] px-5 py-2.5 font-head text-[13px] font-black uppercase tracking-wider text-white"
        >
          <Flag className="h-4 w-4" /> Home Grid
        </Link>
        <Link
          href="/newsroom"
          className="inline-flex items-center gap-2 rounded-xl border border-[#27F4D2]/40 bg-[#27F4D2]/10 px-5 py-2.5 font-head text-[13px] font-bold uppercase tracking-wider text-[#27F4D2] transition hover:bg-[#27F4D2]/20"
        >
          <Newspaper className="h-4 w-4" /> Newsroom
        </Link>
        <Link
          href="/risers-desk/top-20-2026"
          className="inline-flex items-center gap-2 rounded-xl border border-[#FFD23F]/40 bg-[#FFD23F]/10 px-5 py-2.5 font-head text-[13px] font-bold uppercase tracking-wider text-[#FFD23F] transition hover:bg-[#FFD23F]/20"
        >
          <Compass className="h-4 w-4" /> Riser&apos;s Desk
        </Link>
      </div>
    </div>
  );
}

