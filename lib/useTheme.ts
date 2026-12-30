"use client";

import { useSyncExternalStore } from "react";
import { warm } from "./img";
import { within } from "./onDemand";
import { wantRenders } from "./useRenders";

// Light / dark (master doc §5). Lamp off = light, lamp on = dark. The first visit follows
// the system setting (set before the first paint by the script in app/layout.tsx, which
// also restores a remembered choice); once the visitor switches, the choice is kept in
// their browser and carries across every view.

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";

// Where a switch came from, in screen px, so the light burst can start there
export type SwitchEvent = { on: boolean; x: number; y: number };
export const SWITCH_EVENT = "lamp-switch";

// Get the other light's pictures ready for the view on screen, before they are needed: on a
// hover or touch of the lamp (LampButton), and at the latest when it is clicked.
export async function prepareTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "day" : "night";
  wantRenders(next);
  await new Promise((r) => setTimeout(r)); // let the drawings add theirs
  const shown = (el: Element) => {
    let box = el.parentElement;
    if (box?.tagName === "PICTURE") box = box.parentElement;
    return !!box?.checkVisibility({ visibilityProperty: true });
  };
  const jobs: Promise<void>[] = [];
  for (const el of document.querySelectorAll<HTMLImageElement>(`img.render-${next}`)) {
    if (!shown(el)) continue;
    const source = el.parentElement?.querySelector("source");
    const from = source && window.matchMedia(source.media).matches ? source : el;
    jobs.push(warm({ src: el.getAttribute("src") ?? "", srcSet: from.srcset, sizes: from.sizes }));
  }
  for (const el of document.querySelectorAll<SVGImageElement>(`image.render-${next}`)) if (shown(el)) jobs.push(warm({ src: el.href.baseVal }));
  await Promise.all(jobs);
}

// The switch itself (30 Dec, optimisation): the page changes once, and the browser fades from a
// picture of the old light to the new one on the graphics chip (a "view transition"). Before,
// 17 colours and values were worked out again for every object on every frame of the 0.9s.
let switching = false;
export async function switchTheme(from: { x: number; y: number }) {
  if (switching) return;
  switching = true;
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
  await within(1500, prepareTheme()); // usually ready already; on a very slow line, go anyway
  switching = false;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // private window or storage blocked: the switch still works for this visit
  }
  const flip = () => {
    root.setAttribute("data-theme", next);
    window.dispatchEvent(new CustomEvent<SwitchEvent>(SWITCH_EVENT, { detail: { on: next === "dark", ...from } }));
    return new Promise<void>((r) => setTimeout(r)); // the labels and the light burst are drawn too
  };
  if (document.startViewTransition) document.startViewTransition(flip).finished.catch(() => {});
  else flip();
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
