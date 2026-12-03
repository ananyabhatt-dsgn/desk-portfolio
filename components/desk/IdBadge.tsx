"use client";

import type { SVGProps } from "react";
import { ContactRows, IdCardBack, IdCardFront } from "./IdCardFaces";
import styles from "./IdBadge.module.css";

// The ID card hanging on its lanyard (the big view, IdCardSpread): a woven strap from the
// top of the screen, a metal clip and a clear, metal-rimmed badge case holding the card.
// It sways gently; a click (or Enter or Space) turns it over with a little swing. The
// big view holds the flip state, since a click anywhere around the badge flips it too.

export default function IdBadge({ flipped, kick, onFlip: flip }: { flipped: boolean; kick: number; onFlip: () => void }) {
  return (
    <div className={styles.rig}>
      {/* Two identical swing animations, alternated so every flip restarts the swing */}
      <div className={styles.swing} data-kick={kick === 0 ? "none" : kick % 2 ? "a" : "b"}>
        <div className={styles.strap} aria-hidden="true" />
        {/* Rendered in Blender (3 Dec, scripts/render-badge-hang.py), by day and at night */}
        <span className={styles.clip} aria-hidden="true">
          <img className="render-day" src="/render/badge-hang-clip.webp" alt="" />
          <img className="render-night" src="/render/badge-hang-clip-night.webp" alt="" />
        </span>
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
            <CaseRender />
            <div className={styles.card}>
              <IdCardFront />
            </div>
            <CaseDetails />
          </div>
          <div className={`${styles.case} ${styles.back}`}>
            <CaseRender />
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

// The metal rim and the tab the clip bites, rendered (3 Dec); the card lies over the middle
function CaseRender() {
  return (
    <span className={styles.caseRender} aria-hidden="true">
      <img className="render-day" src="/render/badge-hang-case.webp" alt="" />
      <img className="render-night" src="/render/badge-hang-case-night.webp" alt="" />
    </span>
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
