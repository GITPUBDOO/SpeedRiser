"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

const STORAGE_KEY = "speedriser-theme";
type Theme = "dark" | "cream";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    try {
      const saved = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "dark";
      const next: Theme = saved === "cream" ? "cream" : "dark";
      setTheme(next);
      document.documentElement.setAttribute("data-theme", next);
    } catch {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "cream" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore private mode */
    }
  };

  const isCream = theme === "cream";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isCream ? "Switch to dark theme" : "Switch to cream beige light theme"}
      title={isCream ? "Switch to Dark Mode" : "Switch to Cream Beige Mode"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-head text-[12px] font-bold transition hover:scale-[1.03] active:scale-95 ${
        compact ? "h-9 w-9 p-0" : "h-9 px-3"
      } ${
        isCream
          ? "border-[#1A1714]/25 bg-[#1A1714] text-[#F5EFE4] hover:bg-[#2B2621]"
          : "border-[#FACC15]/45 bg-[#F5EFE4]/10 text-[#F5EFE4] hover:bg-[#F5EFE4]/20"
      }`}
    >
      {isCream ? <Moon className="h-4 w-4 text-[#FACC15]" /> : <Sun className="h-4 w-4 text-[#FACC15]" />}
      {!compact && <span>{isCream ? "Dark" : "Cream"}</span>}
    </button>
  );
}

