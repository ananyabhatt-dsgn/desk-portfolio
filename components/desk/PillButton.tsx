"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./PillButton.module.css";

// Expanding pill (master doc Open decisions item 12). At rest a 48px circle with a drawn
// arrow. On hover or keyboard focus it grows into a pill, the arrow slides out the way it
// points, and the lowercase label slides in. It fills its parent box (48 × 48).
// anchor: "centre" grows to both sides, "start" grows to the right, "end" to the left;
// anchorPhone overrides it on the phone.
const ARROWS = {
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  left: "M19 12H5M11 6l-6 6 6 6",
  right: "M5 12h14M13 6l6 6-6 6",
};

export default function PillButton({
  label,
  name,
  arrow,
  anchor = "centre",
  anchorPhone,
  cue,
  href,
  onClick,
  onIntent,
}: {
  label: string;
  name: string; // accessible name, e.g. "About me"
  arrow: keyof typeof ARROWS;
  anchor?: "centre" | "start" | "end";
  anchorPhone?: "centre" | "start" | "end";
  cue?: boolean; // open on its own for a moment (the first-visit cue), as on hover but without the lift
  href?: string; // a link instead of a button (the page-not-found page's way home)
  onClick?: () => void;
  onIntent?: () => void; // the pointer, a finger or the keyboard is on it: fetch what it leads to
}) {
  const button = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  // The pill's open width is the label's real width, measured once the font has loaded
  // and again whenever the scene is resized.
  useLayoutEffect(() => {
    const measure = () => button.current?.style.setProperty("--label-w", `${text.current?.scrollWidth ?? 0}px`);
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    if (text.current) observer.observe(text.current);
    return () => observer.disconnect();
  }, []);

  const Tag = href ? "a" : "button";
  return (
    <Tag
      ref={button}
      href={href}
      type={href ? undefined : "button"}
      className={styles.pill}
      aria-label={name}
      data-arrow={arrow}
      data-anchor={anchor}
      data-anchor-phone={anchorPhone}
      data-cue={cue || undefined}
      data-hit
      onClick={onClick}
      onPointerEnter={onIntent}
      onFocus={onIntent}
    >
      <svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
        <path d={ARROWS[arrow]} />
      </svg>
      <span ref={text} className={styles.label} aria-hidden="true">
        {label}
      </span>
    </Tag>
  );
}
