import { useId } from "react";

// The name stamp on the Projects folder's front cover (15 Nov, Ananya's reference: an old
// rubber address stamp on a kraft envelope). A double-ruled table with three rows, small
// capital labels and the entries in --font-stamp, inked a little unevenly so it reads as
// stamped, in the same ink as the folder tab labels so it sits quietly with them. Drawn in the folder's own scene px, so it sits inside the folder SVGs (the stack
// on the desk and the cover of the open folder) and moves with the cover.
const X = 36; // top left corner on the cover
const Y = 40;
const TURN = -1.5; // degrees: stamped by hand, not quite square
const SW = 340; // stamp size
const SH = 132;
const IN = 5; // the inner rule sits this far inside the outer one
const ROW = (SH - IN * 2) / 3;

// On the phone the stack is turned 90° (tabs down the right edge), which left the stamp
// reading sideways. There it is stamped turned back the other way, so it reads upright at
// the top left of the portrait cover, a little larger (29 Nov, design review).
const COVER_H = 456; // the folder's height, FolderStack's H
const UP_MARGIN = 40; // from the cover's top and left edges as seen on the phone
const UP_SCALE = 1.12;

const ROWS = [
  { label: "NAME", entry: "Ananya Bhatt", x: 46, size: 22 },
  { label: "OCCUPATION", entry: "Interaction & Digital Product Designer", x: 12, size: 15 },
  { label: "CITY", entry: "Dehradun", x: 46, size: 22 },
];

export default function FolderStamp({ upright = false }: { upright?: boolean }) {
  const rough = `stamp-${useId().replace(/[^\w-]/g, "")}`;
  const ink = "var(--ink-fixed)";
  return (
    <g
      transform={
        upright
          ? `translate(${UP_MARGIN} ${COVER_H - UP_MARGIN}) rotate(-90) scale(${UP_SCALE}) rotate(${TURN} ${SW / 2} ${SH / 2})`
          : `translate(${X} ${Y}) rotate(${TURN} ${SW / 2} ${SH / 2})`
      }
    >
      <defs>
        {/* Worn ink: edges wobble a little and the ink thins in a few soft patches (darkened 15 Nov) */}
        <filter id={rough} x="-4%" y="-8%" width="108%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="wobble" />
          <feDisplacementMap in="SourceGraphic" in2="wobble" scale={1.6} result="shifted" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={3} seed={8} result="patches" />
          <feColorMatrix in="patches" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.95" result="skips" />
          <feComposite in="shifted" in2="skips" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${rough})`}>
        <g style={{ fill: "none", stroke: ink }}>
          <rect x={1.3} y={1.3} width={SW - 2.6} height={SH - 2.6} strokeWidth={3} />
          <rect x={IN} y={IN} width={SW - IN * 2} height={SH - IN * 2} strokeWidth={1.8} />
          <line x1={IN} y1={IN + ROW} x2={SW - IN} y2={IN + ROW} strokeWidth={1.8} />
          <line x1={IN} y1={IN + ROW * 2} x2={SW - IN} y2={IN + ROW * 2} strokeWidth={1.8} />
        </g>
        {ROWS.map(({ label, entry, x, size }, r) => (
          <g key={label} style={{ fill: ink }}>
            <text x={IN + 6} y={IN + r * ROW + 12} fontSize={8.5} fontWeight={700} style={{ fontFamily: "var(--font-body)" }}>
              {label}
            </text>
            <text x={x} y={IN + (r + 1) * ROW - 8} fontSize={size} data-stamp-entry={r} style={{ fontFamily: "var(--font-stamp)", stroke: ink, strokeWidth: 0.45, strokeLinejoin: "round" }}>
              {entry}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}
