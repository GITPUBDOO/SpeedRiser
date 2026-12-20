import { BadgeCheck, ExternalLink, FlaskConical, Info } from "lucide-react";
import { DATA_METHOD_NOTE, DATA_SOURCES } from "@/lib/dataSources";

export function DataTrust({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`glass relative overflow-hidden rounded-2xl ${compact ? "p-3.5" : "p-5"}`}>
      <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#27F4D2]/10 blur-3xl" />
      <div className="relative flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#27F4D2]/25 bg-[#27F4D2]/10 text-[#27F4D2]">
          <BadgeCheck className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[12px] font-bold uppercase tracking-[0.2em] text-[#27F4D2]">Data, with receipts</p>
          <p className="mt-1 text-[12px] leading-relaxed text-white/85">{DATA_METHOD_NOTE}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.values(DATA_SOURCES).slice(0, compact ? 4 : 6).map(source => (
              <a key={source.href} href={source.href} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[12px] font-semibold text-white/60 transition hover:border-[#27F4D2]/35 hover:text-[#B7FFF3]">
                <ExternalLink className="h-3 w-3" /> {source.label}
              </a>
            ))}
          </div>
          {!compact && <p className="mt-2 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-white/75"><Info className="h-3 w-3" /> Sources checked {DATA_SOURCES.driverStandings.checked} · modelled figures are labeled in context</p>}
        </div>
        {!compact && <FlaskConical className="hidden h-4 w-4 shrink-0 text-[#B29BFF]/65 sm:block" />}
      </div>
    </div>
  );
}
