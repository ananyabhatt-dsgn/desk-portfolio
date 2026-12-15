"use client";

import { useEffect, useRef, useState } from "react";
import IdBadge from "./IdBadge";
import { CloseButton, Settings } from "./ViewControls";
import styles from "./IdCardSpread.module.css";

// ID card big view (master doc, Animation inventory; settled 8 Nov): over the blurred desk
// the badge drops in on its lanyard from the top of the screen and hangs there swaying.
// A click turns it over to the back, where the email copies and the links open.
// A click anywhere around the badge turns it over too (16 Nov, Ananya: nothing signals
// that the card has a back, so any stray click should reveal it). Only × or Esc closes.

export default function IdCardSpread({ closing, onClose }: { closing: boolean; onClose: () => void }) {
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const dialog = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [kick, setKick] = useState(0); // each flip gives the badge a little swing
  const flip = () => {
    setFlipped((f) => !f);
    setKick((k) => k + 1);
  };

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
      <div className={styles.scrim} onClick={flip} aria-hidden="true" />
      <div
        ref={dialog}
        className={styles.hang}
        role="dialog"
        aria-modal="true"
        aria-label="ID card: Ananya Bhatt, No Idea Creative Club. Nationality Indian; expertise Interaction and Digital Product Design; open to digital product and interaction design roles"
        tabIndex={-1}
      >
        <IdBadge flipped={flipped} kick={kick} onFlip={flip} />
      </div>
      <Settings className={styles.controls} />
      <CloseButton className={styles.controls} onClick={onClose} />
    </div>
  );
}
