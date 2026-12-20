"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Trophy, Sparkles, Newspaper, Crown } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home, color: "#22C55E" },
  { href: "/standings", label: "Standings", icon: Trophy, color: "#3B82F6" },
  { href: "/chart-studio", label: "Studio", icon: Sparkles, color: "#F97316" },
  { href: "/newsroom", label: "News", icon: Newspaper, color: "#FFFFFF" },
  { href: "/premium", label: "Pro", icon: Crown, color: "#FACC15" },
];

/**
 * Native-app style sticky bottom tab bar for phones (< 640px).
 * Replaces the desktop floating QuickDock on small screens.
 */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-[65] grid grid-cols-5 border-t border-white/12 bg-[#070C18]/96 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl sm:hidden print:hidden"
    >
      {TABS.map(tab => {
        const active =
          tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className="flex flex-col items-center justify-center gap-1 rounded-xl py-1 transition active:scale-95"
            style={{ color: active ? tab.color : "rgba(255,255,255,0.68)" }}
          >
            <tab.icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
            <span className="font-head text-[11px] font-bold tracking-wide">
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

