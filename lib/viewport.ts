import { useSyncExternalStore } from "react";

// Phone or desktop layout, matching the CSS breakpoint (max-width 767px)
export const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

// One scene px in screen px: the 1280 frame on desktop, the 390 frame on the phone
export const sceneUnit = () => window.innerWidth / (isPhone() ? 390 : 1280);

// The first element that is actually shown (some controls exist in both layouts)
export function visible<T extends HTMLElement>(selector: string) {
  return [...document.querySelectorAll<T>(selector)].find((el) => el.checkVisibility()) ?? null;
}

// Live phone / desktop flag for components (desktop until the page has loaded)
const PHONE = "(max-width: 767px)";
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
