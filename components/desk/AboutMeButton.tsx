"use client";

import { useLayoutEffect, useRef } from "react";
import styles from "./AboutMeButton.module.css";

// "About me" control (master doc Open decisions item 12). At rest a 48px circle with a
// drawn up arrow. On hover or keyboard focus it grows from its centre into a pill, the
// arrow slides up and out, and the label "about me" slides in. Moving to the notice
// board on click comes in Step 9.
export default function AboutMeButton() {
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  // The pill's open width is the label's real width, measured once the font has loaded
  // and again whenever the scene is resized.
  useLayoutEffect(() => {
    const measure = () => button.current?.style.setProperty("--label-w", `${label.current?.scrollWidth ?? 0}px`);
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    if (label.current) observer.observe(label.current);
    return () => observer.disconnect();
  }, []);

  return (
    <button ref={button} type="button" className={styles.pill} aria-label="About me" data-hit>
      <svg viewBox="0 0 24 24" className={styles.arrow} aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
      <span ref={label} className={styles.label} aria-hidden="true">
        about me
      </span>
    </button>
  );
}
