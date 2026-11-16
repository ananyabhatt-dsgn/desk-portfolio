"use client";

import { useEffect, useState } from "react";
import { isPhone } from "./viewport";

// The loading settle (master doc Open decisions item 6). On the first load of the session
// (marked before the first paint by the script in app/layout.tsx) the desk objects arrive
// one by one in a fixed order, each as soon as its picture has loaded: on a fast
// connection this plays as one short intro, on a slow one the desk fills in as things
// arrive, never blank. The wood and mat are there from the start. It doubles as the
// first-visit cue: the iPod screen lights as it lands, and the folder stack lands last
// and Projects holds its peek for 0.4s; then "about me" opens into its pill once and
// closes back to the arrow (16 Nov). Interaction starts per object once it has landed.

export type SettleGroup = "idcard" | "ipod" | "highlighters" | "about" | "lamp" | "folders";
const ORDER: SettleGroup[] = ["idcard", "ipod", "highlighters", "about", "lamp", "folders"];
const STAGGER = 50; // ms between groups (about 60), so the intro stays within 1.2s
const LAND = 350; // ms, the drop itself
const IPOD_CUE = 600; // ms the iPod screen stays lit after landing
const PEEK_AT = LAND - 200; // ms after the stack starts arriving that Projects peeks (as it lands)
const PEEK_HOLD = 400; // ms Projects holds its peek
const ABOUT_CUE_GAP = 150; // ms after the Projects peek ends that "about me" opens
const ABOUT_CUE_HOLD = 1400; // ms it stays open, long enough to read
const SESSION_KEY = "desk-settled";

// What each group waits for before it can arrive
const ASSETS: Record<SettleGroup, string[]> = {
  idcard: ["/assets/headshot.jpg"],
  ipod: ["/assets/ipod-sticker.webp", "/assets/earphones.webp"], // earphones: desktop only (see below)
  highlighters: [],
  about: [],
  lamp: ["/assets/lamp-desk-sticker.webp"],
  folders: ["/textures/paper-fibre.webp"],
};
const loaded = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => undefined); // a broken picture still lets its object in
};

type State = { phase: Partial<Record<SettleGroup, "pending" | "landing">>; ipodCue: boolean; peek: boolean; aboutCue: boolean };

export function useSettle() {
  // On the server and before the intro starts, everything waits (hidden only while
  // <html data-intro="play">, so a repeat visit shows the desk at once)
  const [state, setState] = useState<State>({
    phase: Object.fromEntries(ORDER.map((g) => [g, "pending"])),
    ipodCue: false,
    peek: false,
    aboutCue: false,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") {
      setState({ phase: {}, ipodCue: false, peek: false, aboutCue: false });
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    const set = (fn: (s: State) => State) => setState(fn);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    // the phone has no highlighters, so its groups close up
    const groups = ORDER.filter((g) => !(isPhone() && g === "highlighters"));
    let cancelled = false;

    groups.forEach((group, k) => {
      const srcs = ASSETS[group].filter((src) => !(isPhone() && src.includes("earphones")));
      const ready = Promise.all([...srcs.map(loaded), group === "folders" || group === "about" ? fonts : null]);
      const slot = new Promise((r) => later(k * STAGGER, () => r(null)));
      Promise.all([ready, slot]).then(() => {
        if (cancelled) return;
        set((s) => ({ ...s, phase: { ...s.phase, [group]: "landing" } }));
        later(LAND + 50, () => set((s) => ({ ...s, phase: { ...s.phase, [group]: undefined } })));
        if (group === "ipod") {
          set((s) => ({ ...s, ipodCue: true }));
          later(LAND + IPOD_CUE, () => set((s) => ({ ...s, ipodCue: false })));
        }
        if (group === "folders") {
          later(PEEK_AT, () => set((s) => ({ ...s, peek: true })));
          later(PEEK_AT + PEEK_HOLD, () => set((s) => ({ ...s, peek: false })));
          const open = PEEK_AT + PEEK_HOLD + ABOUT_CUE_GAP;
          later(open, () => set((s) => ({ ...s, aboutCue: true })));
          later(open + ABOUT_CUE_HOLD, () => set((s) => ({ ...s, aboutCue: false })));
        }
      });
    });
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  return state;
}
