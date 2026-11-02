"use client";

import { useSyncExternalStore } from "react";

// Light / dark (master doc §5). Lamp off = light, lamp on = dark. The first visit follows
// the system setting (set before the first paint by the script in app/layout.tsx, which
// also restores a remembered choice); once the visitor switches, the choice is kept in
// their browser and carries across every view.

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";

// Where a switch came from, in screen px, so the light burst can start there
export type SwitchEvent = { on: boolean; x: number; y: number };
export const SWITCH_EVENT = "lamp-switch";

export function switchTheme(from: { x: number; y: number }) {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // private window or storage blocked: the switch still works for this visit
  }
  window.dispatchEvent(new CustomEvent<SwitchEvent>(SWITCH_EVENT, { detail: { on: next === "dark", ...from } }));
}

// Until the visitor picks one, follow the system setting as it changes
export function followSystemTheme() {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem(THEME_KEY);
    } catch {}
    if (!chosen) document.documentElement.setAttribute("data-theme", query.matches ? "dark" : "light");
  };
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Current theme from <html data-theme>, kept live as it changes.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light",
  );
}
