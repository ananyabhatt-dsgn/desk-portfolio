"use client";

import { useEffect } from "react";
import { toggleTheme } from "@/lib/useTheme";

// TEMPORARY (Step 1): press T to switch light and dark for checking.
// Removed in Step 8, when the lamp becomes the real theme switch.
export default function TempThemeKey() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "t" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      toggleTheme();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
