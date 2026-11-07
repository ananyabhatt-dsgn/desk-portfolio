"use client";

import { useState, type SVGProps } from "react";
import { ContactRows, IdCardBack, IdCardFront } from "./IdCardFaces";
import styles from "./IdBadge.module.css";

// The ID card hanging on its lanyard (the big view, IdCardSpread): a woven strap from the
// top of the screen, a metal clip and a clear, metal-rimmed badge case holding the card.
// It sways gently; a click (or Enter or Space) turns it over with a little swing.

export default function IdBadge() {
  const [flipped, setFlipped] = useState(false);
  const [kick, setKick] = useState(0); // each flip gives the badge a little swing

  const flip = () => {
    setFlipped((f) => !f);
    setKick((k) => k + 1);
  };

  return (
    <div className={styles.rig}>
      {/* Two identical swing animations, alternated so every flip restarts the swing */}
      <div className={styles.swing} data-kick={kick === 0 ? "none" : kick % 2 ? "a" : "b"}>
        <div className={styles.strap} aria-hidden="true" />
        <BadgeClip className={styles.clip} />
        <div
          className={styles.flipper}
          data-flipped={flipped}
          role="button"
          tabIndex={0}
          aria-label={flipped ? "ID card, back. Flip to the front" : "ID card, front. Flip to the back"}
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
        >
          <div className={`${styles.case} ${styles.front}`}>
            <span className={styles.slot} aria-hidden="true" />
            <div className={styles.card}>
              <IdCardFront />
            </div>
            <CaseDetails />
          </div>
          <div className={`${styles.case} ${styles.back}`}>
            <span className={styles.slot} aria-hidden="true" />
            <div className={styles.card}>
              <IdCardBack />
              <ContactRows />
            </div>
            <CaseDetails />
          </div>
        </div>
      </div>
    </div>
  );
}

// The clear plastic: side grips that hold the card in, and one flat glare band over it
// (a solid shape, since gradients are off limits)
function CaseDetails() {
  return (
    <>
      <span className={`${styles.grip} ${styles.gripLeft}`} aria-hidden="true" />
      <span className={`${styles.grip} ${styles.gripRight}`} aria-hidden="true" />
      <span className={styles.glareWindow} aria-hidden="true">
        <span className={styles.glare} />
      </span>
    </>
  );
}

// Metal badge clip: a strap loop, a hinge pin and the jaw that bites the case tab.
// 40 × 64 units; the desk badge draws it too.
export function BadgeClip(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 64" aria-hidden="true" {...props}>
      <rect x={9} y={0} width={22} height={16} rx={3} className={styles.metalDark} />
      <rect x={13} y={3} width={14} height={8} rx={1.5} className={styles.hole} />
      <rect x={6} y={14} width={28} height={44} rx={4} className={styles.metal} />
      <rect x={10} y={20} width={20} height={6} rx={1.5} className={styles.metalDark} />
      <circle cx={20} cy={23} r={1.6} className={styles.metal} />
      <rect x={9} y={50} width={22} height={10} rx={2} className={styles.metalDark} />
    </svg>
  );
}
