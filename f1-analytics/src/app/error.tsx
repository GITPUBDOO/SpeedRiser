"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-28 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E10600]/45 bg-[#E10600]/15 text-[#FF6B62] shadow-[0_0_30px_rgba(225,6,0,0.28)]">
        <AlertTriangle className="h-8 w-8" />
      </span>
      <p className="mt-5 font-mono text-[12px] font-bold uppercase tracking-[0.24em] text-[#FFD23F]">
        Red Flag · Unexpected Sector Error
      </p>
      <h1 className="mt-2 font-display text-[28px] font-black text-white sm:text-[34px]">
        Something stalled on this lap.
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/80">
        {error.message || "We hit an unexpected runtime issue. Try reloading this view or head back to the pit lane."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="sweep inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#27F4D2] to-[#4D9FFF] px-5 py-2.5 font-head text-[13px] font-black uppercase tracking-wider text-[#070C18] transition hover:brightness-110"
        >
          <RotateCcw className="h-4 w-4" /> Retry lap
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 font-head text-[13px] font-bold uppercase tracking-wider text-white transition hover:border-white/40"
        >
          <Home className="h-4 w-4" /> Back Home
        </Link>
      </div>
    </div>
  );
}

