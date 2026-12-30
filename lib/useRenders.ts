"use client";

import { useSyncExternalStore } from "react";

// Which light's pictures drawings may load (30 Dec, replacing useNightRenders): only the light
// the visitor is in, and the other once they reach for the lamp. Once wanted they stay, so
// switching back is instant. Ordinary pictures (<img>) don't need this: the hidden one is
// display: none and lazy, so the browser leaves it alone.
type Wanted = { day: boolean; night: boolean };
const NONE: Wanted = { day: false, night: false };
let wanted = NONE;
const listeners = new Set<() => void>();

export function wantRenders(which: "day" | "night") {
  if (wanted[which]) return;
  wanted = { ...wanted, [which]: true };
  listeners.forEach((fn) => fn());
}
const current = () => wantRenders(document.documentElement.dataset.theme === "dark" ? "night" : "day");

function subscribe(fn: () => void) {
  listeners.add(fn);
  current();
  const o = new MutationObserver(current);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    listeners.delete(fn);
    o.disconnect();
  };
}
export const useRenders = () => useSyncExternalStore(subscribe, () => wanted, () => NONE);
