import { useSyncExternalStore } from "react";

// Phone or desktop layout. The phone layout also serves tall tablets and narrow portrait
// windows (up to 1199px wide), where the landscape desk would leave the lower half of the
// screen empty (design audit, 15 Nov). Matches the CSS media queries that use it.
export const PHONE = "(max-width: 767px), (orientation: portrait) and (max-width: 1199px)";
// A tall tablet: the phone desk scaled to fit the screen height and centred
const TABLET = "(min-width: 768px) and (max-width: 1199px) and (orientation: portrait)";

export const isPhone = () => window.matchMedia(PHONE).matches;

// One scene px in screen px: the 1280 × 800 frame fitted inside the window on desktop, the 390 × 844 frame on the phone
// (fitted inside the screen on a tall tablet; on a short phone shrunk so the desk shows
// down to the folder stack's foot, 750 scene px). Mirrors --u in DeskScene.module.css.
export const sceneUnit = () => {
  if (!isPhone()) return Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  if (window.matchMedia(TABLET).matches) return Math.min(window.innerWidth / 390, window.innerHeight / 844);
  return Math.min(window.innerWidth / 390, window.innerHeight / 750);
};

// How far the scene is shifted right to sit centred (wide windows, tall tablets, short
// phones). Mirrors --ox.
export const sceneOffsetX = () => (window.innerWidth - (isPhone() ? 390 : 1280) * sceneUnit()) / 2;

// The first element that is actually shown (some controls exist in both layouts)
export function visible<T extends HTMLElement>(selector: string) {
  return [...document.querySelectorAll<T>(selector)].find((el) => el.checkVisibility()) ?? null;
}

// Live phone / desktop flag for components (desktop until the page has loaded)
export function usePhone() {
  return useSyncExternalStore(
    (fn) => {
      const q = window.matchMedia(PHONE);
      q.addEventListener("change", fn);
      return () => q.removeEventListener("change", fn);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}
