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

// Get the other light's pictures ready for the view on screen, before they are needed: the few
// the resting desk shows once it is quiet (Scenes), the rest on a hover or touch of the lamp
// (LampButton), and at the latest when it is clicked. Resolves once what is on show is ready.
// few: only what is on show, nothing more.
export async function prepareTheme({ few = false } = {}) {
  const next = document.documentElement.dataset.theme === "dark" ? "day" : "night";
  // Is this picture's place on show? Its twin for the light we are in says so.
  const shown = (el: Element) => {
    const at = el.parentElement?.tagName === "PICTURE" ? el.parentElement : el;
    const beside = next === "night" ? at.previousElementSibling : at.nextElementSibling;
    const twin = beside?.tagName === "PICTURE" ? beside.querySelector("img") : beside;
    const look = twin?.classList.contains(next === "night" ? "render-day" : "render-night") ? twin : at.parentElement;
    return !!look && (look.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true);
  };
  const waiting = () => [...document.querySelectorAll<HTMLImageElement | SVGImageElement>(`.render-${next}`)].filter(shown);
  const address = (el: HTMLImageElement | SVGImageElement) => el.getAttribute("src") ?? el.getAttribute("href") ?? "";
  // The bare desk at rest is one picture with patches and the lamp over it (DeskScene, RestFrame):
  // everything else lies hidden under it and can follow
  const atRest = !document.querySelector('[role="dialog"]') && waiting().some((el) => /\/rest(-phone)?(-night)?\.\w+$/.test(address(el)));
  const onTop = (el: HTMLImageElement | SVGImageElement) => !atRest || /\/(rest|lamp)[^/]*$/.test(address(el));
  if (!atRest && !few) {
    wantRenders(next);
    await new Promise((r) => setTimeout(r)); // let the drawings add theirs
  }
  const get = (el: HTMLImageElement | SVGImageElement) => {
    if (el instanceof SVGImageElement) return warm({ src: address(el) });
    const source = el.parentElement?.tagName === "PICTURE" ? el.parentElement.querySelector("source") : null;
    const from = source && window.matchMedia(source.media).matches ? source : el;
    return warm({ src: address(el), srcSet: from.srcset, sizes: from.sizes });
  };
  const all = waiting();
  await Promise.all(all.filter(onTop).map(get));
  if (few || !atRest) return;
  wantRenders(next);
  all.filter((el) => !onTop(el)).forEach((el) => void get(el));
}

// The switch itself (30 Dec, optimisation): the page changes once, and the browser fades from a
// picture of the old light to the new one on the graphics chip (a "view transition"). Before,
// 17 colours and values were worked out again for every object on every frame of the 0.9s.
let switching = false;
let again = false; // pressed once more while the first press was still getting ready
export async function switchTheme(from: { x: number; y: number }) {
  if (switching) {
    again = !again;
    return;
  }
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
  if (document.startViewTransition) {
    const fade = document.startViewTransition(flip);
    fade.ready.catch(() => {}); // a second press cuts the first fade short
    fade.finished.catch(() => {});
    clicksDuring(fade);
  } else flip();
  if (again) {
    again = false;
    void switchTheme(from);
  }
}

// While the light fades the browser shows pictures of the page, and a click lands on those, not
// on the thing under the pointer. So a press ends the fade at once, and its click is passed on.
function clicksDuring(fade: ViewTransition) {
  const root = document.documentElement;
  let pressed = false;
  const down = (e: PointerEvent) => {
    if (e.target !== root) return;
    pressed = true;
    fade.skipTransition();
  };
  const click = async (e: MouseEvent) => {
    if (!e.isTrusted || e.target !== root) return;
    fade.skipTransition();
    await fade.finished.catch(() => {});
    for (let frame = 0; frame < 10; frame++) {
      const under = document.elementFromPoint(e.clientX, e.clientY);
      if (under && under !== root) {
        under.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY }));
        break;
      }
      await new Promise((r) => requestAnimationFrame(r));
    }
    stop();
  };
  const stop = () => {
    window.removeEventListener("pointerdown", down, true);
    window.removeEventListener("click", click, true);
  };
  window.addEventListener("pointerdown", down, true);
  window.addEventListener("click", click, true);
  // a press near the end of the fade still has its click to come
  void fade.finished.catch(() => {}).then(() => (pressed ? setTimeout(stop, 1000) : stop()));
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
