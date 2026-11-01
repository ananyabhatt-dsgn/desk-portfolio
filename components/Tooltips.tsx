"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./Tooltips.module.css";

// One tooltip for the whole site (master doc §7). Any element with data-tooltip gets one;
// data-tooltip-dark gives the dark-theme text when it differs (e.g. the lamp).
// Shows after 400ms of hover, at once on keyboard focus; hides on leave, blur or Esc.
// Sits above the object, flips below or slides sideways near a screen edge.
// Never on touch: the first tap just does the action.

const DELAY = 400;
const GAP = 8;
const EDGE = 8;

type Tip = { text: string; anchor: DOMRect };

function textFor(el: HTMLElement) {
  const dark = document.documentElement.dataset.theme === "dark";
  return (dark && el.dataset.tooltipDark) || el.dataset.tooltip || "";
}

// The part of the object that is actually on screen (the lamp runs off the edges)
function visibleRect(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const left = Math.max(r.left, 0);
  const top = Math.max(r.top, 0);
  const right = Math.min(r.right, window.innerWidth);
  const bottom = Math.min(r.bottom, window.innerHeight);
  return new DOMRect(left, top, right - left, bottom - top);
}

export default function Tooltips() {
  const [tip, setTip] = useState<Tip | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const lastText = useRef("");
  if (tip) lastText.current = tip.text; // keep the words while it fades out

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current: HTMLElement | null = null;

    const hide = () => {
      clearTimeout(timer);
      current = null;
      setTip(null);
    };
    const show = (el: HTMLElement) => {
      current = el;
      setTip({ text: textFor(el), anchor: visibleRect(el) });
    };
    const owner = (t: EventTarget | null) =>
      t instanceof Element ? (t.closest("[data-tooltip]") as HTMLElement | null) : null;

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = owner(e.target);
      if (!el || el === current) return;
      hide();
      current = el;
      timer = setTimeout(() => show(el), DELAY);
    };
    const onOut = (e: PointerEvent) => {
      const el = owner(e.target);
      if (el && el === current && !el.contains(e.relatedTarget as Node | null)) hide();
    };
    const onFocus = (e: FocusEvent) => {
      const el = owner(e.target);
      if (el && el.matches(":focus-visible")) {
        clearTimeout(timer);
        show(el);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("pointerdown", hide);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", hide);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", hide);
    };
  }, []);

  // Place it once its size is known: above, else below; kept inside the screen
  useLayoutEffect(() => {
    if (!tip || !box.current) return;
    const { width, height } = box.current.getBoundingClientRect();
    const a = tip.anchor;
    let y = a.top - GAP - height;
    if (y < EDGE) y = a.bottom + GAP;
    let x = a.left + a.width / 2 - width / 2;
    x = Math.min(Math.max(x, EDGE), window.innerWidth - EDGE - width);
    setPos({ x, y });
  }, [tip]);

  return (
    <div
      ref={box}
      className={styles.tooltip}
      aria-hidden="true" // the same text is already the control's accessible name
      data-visible={tip && pos ? "true" : "false"}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
    >
      {tip?.text ?? lastText.current}
    </div>
  );
}
