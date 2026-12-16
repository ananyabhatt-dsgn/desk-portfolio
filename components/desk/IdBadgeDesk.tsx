import type { ReactNode } from "react";
import { IdCardFront } from "./IdCardFaces";
import styles from "./IdBadgeDesk.module.css";

// The ID card as it lies on the desk (settled 8 Nov; made real 3 Dec): the card in a clear
// rigid plastic sleeve, seen from above, with its navy woven lanyard lying in a loose loop
// beside it, twisted over twice and crossing itself near the clip. Drawn in desktop scene px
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

// One rendered part, by day and at night; on the phone its own render (16 Dec, change 34: every
// picture from the one room, where the phone desk has it)
function Part({ name, x, y, width, height, night }: { name: string; x: number; y: number; width: number; height: number; night: boolean }) {
  const box = { x, y, width, height };
  return (
    <>
      <image className={`render-day ${styles.big}`} href={`/render/${name}.webp`} {...box} />
      <image className={`render-day ${styles.small}`} href={`/render/${name}-phone.webp`} {...box} />
      {night && <image className={`render-night ${styles.big}`} href={`/render/${name}-night.webp`} {...box} />}
      {night && <image className={`render-night ${styles.small}`} href={`/render/${name}-phone-night.webp`} {...box} />}
    </>
  );
}

// away: also carry the pictures rendered where the card lands when a folder opens (desktop,
// choice A, 4 Dec); they fade in under .is-swept (globals.css)
export default function IdBadgeDesk({ back, night = false, away = false }: { back: ReactNode; night?: boolean; away?: boolean }) {
  return (
    <div className={styles.badge}>
      <svg className={styles.art} viewBox={`0 0 ${BADGE.w} ${BADGE.h}`} aria-hidden="true">
        {/* Rendered-images test (29 Nov): the strap rendered in Blender, by day */}
        <g className="pic-rest">
          <Part name="badge-strap" x={-10} y={-250} width={470} height={280} night={night} />
        </g>
        {away && (
          <g className="pic-away">
            <image className="render-day" href="/render/badge-strap-away.webp" x={-10} y={-250} width={470} height={280} />
            {night && <image className="render-night" href="/render/badge-strap-away-night.webp" x={-10} y={-250} width={470} height={280} />}
          </g>
        )}
        {/* Strap: an ink edge, the woven fabric, and a stitched seam down each side */}
        <g className="drawn-day">
          <path d={COIL} className={styles.strapEdge} />
          <path d={COIL} className={styles.strap} />
          <path d={COIL} className={styles.stitches} />
          <path d={COIL} className={styles.strapMiddle} />
        </g>
      </svg>

      {back}

      <svg className={styles.art} viewBox={`0 0 ${BADGE.w} ${BADGE.h}`} aria-hidden="true">
        <defs>
          <clipPath id="badge-desk-window">
            <rect {...CARD} rx={4} />
          </clipPath>
        </defs>
        {/* Rendered-images test (29 Nov): case rim, tab and clip rendered in Blender, by day */}
        <g className="pic-rest">
          <Part name="badge-case" x={-20} y={-50} width={190} height={300} night={night} />
        </g>
        {away && (
          <g className="pic-away">
            <image className="render-day" href="/render/badge-case-away.webp" x={-20} y={-50} width={190} height={300} />
            {night && <image className="render-night" href="/render/badge-case-away-night.webp" x={-20} y={-50} width={190} height={300} />}
          </g>
        )}
        {/* The tab the clip bites, then the metal rim */}
        <g className="drawn-day">
          <rect x={50} y={-8} width={43} height={12} rx={4} className={styles.metal} />
          <rect x={58} y={-5} width={27} height={3.5} rx={1.75} className={styles.metalDark} />
          <rect x={0} y={0} width={BADGE.w} height={BADGE.h} rx={8} className={styles.metal} />
        </g>

        {/* the real card's white at night too (the room lights it); night-dim does the dimming */}
        <g className="night-dim" style={{ "--paper": "var(--paper-fixed)" } as React.CSSProperties}>
          <IdCardFront {...CARD} />
        </g>

        {/* Over the card (3 Dec): the sleeve's glossy clear front, and the metal crimp, swivel
            and lobster clasp through the tab's slot, rendered by day and at night */}
        <g className="pic-rest">
          <Part name="badge-sleeve" x={-20} y={-60} width={190} height={310} night={night} />
        </g>
        {away && (
          <g className="pic-away">
            <image className="render-day" href="/render/badge-sleeve-away.webp" x={-20} y={-60} width={190} height={310} />
            {night && <image className="render-night" href="/render/badge-sleeve-away-night.webp" x={-20} y={-60} width={190} height={310} />}
          </g>
        )}
      </svg>
    </div>
  );
}
