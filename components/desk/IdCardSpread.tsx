"use client";

import { useEffect, useRef, useState } from "react";
import IdCard from "./IdCard";
import IdCardBack from "./IdCardBack";
import { CloseButton, Settings } from "./ViewControls";
import styles from "./IdCardSpread.module.css";

// ID card spread (master doc, Animation inventory): a zoom view over the blurred desk with
// the front and back side by side at large size; the cards pop in staggered (about 0.3s).
// × top right, Esc or a click outside closes. The email on the back copies on click.

export default function IdCardSpread({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialog.current?.focus({ preventScroll: true });
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setState((s) => (s === "start" ? "open" : s)));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  useEffect(() => {
    if (closing) setState("closing");
  }, [closing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className={styles.layer} data-state={state}>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={dialog} className={styles.cards} role="dialog" aria-modal="true" aria-label="ID card" tabIndex={-1}>
        <div className={`${styles.card} ${styles.front}`} role="img" aria-label="ID card, front: Ananya Bhatt, Interaction & Digital Product Design. Details TBD">
          <IdCard />
        </div>
        <div className={`${styles.card} ${styles.back}`}>
          <IdCardBack interactive />
        </div>
      </div>
      <Settings className={styles.controls} />
      <CloseButton className={styles.controls} onClick={onClose} />
    </div>
  );
}
