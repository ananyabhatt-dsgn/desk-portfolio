import type { ReactNode } from "react";
import { BadgeClip } from "./IdBadge";
import { IdCardFront } from "./IdCardFaces";
import styles from "./IdBadgeDesk.module.css";

// The ID card as it lies on the desk (settled 8 Nov): the card in its clear badge case,
// seen from above, with the lanyard coiled loosely beside it. Drawn in desktop scene px
// (the case is 143 × 220: the 131 × 208 card at 1.25× plus a 6px metal rim); everything
// scales with the box, so the phone desk shows the same badge smaller. The strap and clip
// run outside the box, up and to the right. back: the back card that peeks out from
// behind on hover (DeskScene).

export const BADGE = { w: 143, h: 220 };
const RIM = 6;
const CARD = { x: RIM, y: RIM, width: BADGE.w - 2 * RIM, height: BADGE.h - 2 * RIM };

// The lanyard: one closed loop of strap, both ends gathered in the clip at the top of the
// case, lying in a loose oval up and to the right.
const COIL =
  "M66 -20 C60 -50 90 -62 140 -58 C230 -50 330 -40 400 -12 C455 10 448 62 392 70 C322 80 230 48 180 22 C130 -4 90 -5 77 -20";

export default function IdBadgeDesk({ back }: { back: ReactNode }) {
  return (
    <div className={styles.badge}>
      <svg className={styles.art} viewBox={`0 0 ${BADGE.w} ${BADGE.h}`} aria-hidden="true">
        {/* Strap: an ink edge, the woven fabric, and a stitched seam down each side */}
        <path d={COIL} className={styles.strapEdge} />
        <path d={COIL} className={styles.strap} />
        <path d={COIL} className={styles.stitches} />
        <path d={COIL} className={styles.strapMiddle} />
      </svg>

      {back}

      <svg className={styles.art} viewBox={`0 0 ${BADGE.w} ${BADGE.h}`} aria-hidden="true">
        <defs>
          <clipPath id="badge-desk-window">
            <rect {...CARD} rx={4} />
          </clipPath>
        </defs>
        {/* The tab the clip bites, then the metal rim */}
        <rect x={50} y={-8} width={43} height={12} rx={4} className={styles.metal} />
        <rect x={58} y={-5} width={27} height={3.5} rx={1.75} className={styles.metalDark} />
        <rect x={0} y={0} width={BADGE.w} height={BADGE.h} rx={8} className={styles.metal} />

        <IdCardFront {...CARD} />

        {/* Clear plastic: side grips and a flat glare band over the card */}
        <rect x={1.5} y={72} width={5} height={80} rx={2} className={styles.grip} />
        <rect x={BADGE.w - 6.5} y={72} width={5} height={80} rx={2} className={styles.grip} />
        <polygon points="84,6 112,6 45,214 17,214" className={styles.glare} clipPath="url(#badge-desk-window)" />

        <BadgeClip x={62.5} y={-24} width={18} height={29} />
      </svg>
    </div>
  );
}
