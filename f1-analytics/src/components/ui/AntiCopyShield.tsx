"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

/**
 * SPEEDRISER Browser-Side Anti-Copy Shield.
 * Deters casual copying, image dragging, saving, printing, and PrintScreen shortcuts
 * while keeping search inputs & Data Lab JSON editors fully usable.
 * Note: No web app can block OS-level hardware screenshots or phone cameras.
 */
export function AntiCopyShield() {
  const [shieldNotice, setShieldNotice] = useState<string | null>(null);
  const [privacyBlur, setPrivacyBlur] = useState(false);

  useEffect(() => {
    let noticeTimer: ReturnType<typeof setTimeout> | null = null;
    let blurTimer: ReturnType<typeof setTimeout> | null = null;

    const warn = (msg: string, blur = false) => {
      setShieldNotice(msg);
      if (noticeTimer) clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => setShieldNotice(null), 2600);
      if (blur) {
        setPrivacyBlur(true);
        if (blurTimer) clearTimeout(blurTimer);
        blurTimer = setTimeout(() => setPrivacyBlur(false), 1800);
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      warn("Content protected by SPEEDRISER · Please share links instead.");
    };

    const onCopyCut = (e: ClipboardEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      warn("Copying is disabled on SPEEDRISER · Use Pitstop Shots Share to share cleanly.");
    };

    const onDragStart = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault();
        warn("SPEEDRISER imagery is protected.");
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") {
        // Attempt to clear clipboard text after PrintScreen press
        try {
          void navigator.clipboard?.writeText("");
        } catch {
          /* clipboard permission denied */
        }
        warn("Screen capture discouraged · SPEEDRISER content is protected.", true);
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === "p" || key === "s" || key === "u") {
        e.preventDefault();
        warn(
          key === "p"
            ? "Printing is disabled on SPEEDRISER · Share the link to revisit anytime."
            : "Saving or viewing source is restricted on SPEEDRISER.",
          key === "p",
        );
        return;
      }

      if ((key === "c" || key === "x" || key === "a") && !isEditableTarget(e.target)) {
        e.preventDefault();
        warn("Copying is disabled on SPEEDRISER · Please respect original work.");
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("copy", onCopyCut);
    document.addEventListener("cut", onCopyCut);
    document.addEventListener("dragstart", onDragStart);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("copy", onCopyCut);
      document.removeEventListener("cut", onCopyCut);
      document.removeEventListener("dragstart", onDragStart);
      window.removeEventListener("keydown", onKeyDown);
      if (noticeTimer) clearTimeout(noticeTimer);
      if (blurTimer) clearTimeout(blurTimer);
    };
  }, []);

  return (
    <>
      {/* Brief privacy veil on PrintScreen / Ctrl+P */}
      <AnimatePresence>
        {privacyBlur && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center bg-[#05080F]/85 backdrop-blur-2xl"
          >
            <div className="rounded-3xl border-2 border-[#FFD23F]/60 bg-[#0A1120] px-8 py-6 text-center shadow-2xl">
              <ShieldCheck className="mx-auto h-10 w-10 text-[#FFD23F]" />
              <p className="mt-3 font-display text-lg font-black text-white">
                SPEEDRISER Protected Content
              </p>
              <p className="mt-1 text-[13px] text-white/80">
                Please share links freely instead of capturing or copying.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Polite subtle toast notice */}
      <AnimatePresence>
        {shieldNotice && !privacyBlur && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed bottom-20 left-1/2 z-[110] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#FFD23F]/55 bg-[#0A1120]/95 px-4 py-2 text-[12px] font-semibold text-white shadow-2xl backdrop-blur-xl"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFD23F]" />
            <span className="whitespace-nowrap">{shieldNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

