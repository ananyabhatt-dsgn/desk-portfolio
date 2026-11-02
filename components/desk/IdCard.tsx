// Membership ID card, front side (master doc Components: Intro card). 208 × 131 scene px.
// Content and visual design are TBD (Open decisions item 9): this is a placeholder
// with the provisional fields. Labels Supreme 9px (the one allowed exception),
// values in the handwriting stand-in (Kalam), 12px or larger. The back is IdCardBack.

import { useId } from "react";

export const LABEL = { fontFamily: "var(--font-body)", fill: "var(--ink-fixed)", opacity: 0.75 };
export const HAND = { fontFamily: "var(--font-hand)", fill: "var(--ink-fixed)" };
export const RULE = { stroke: "var(--ink-fixed)", opacity: 0.45 };

export function Field({ x, y, w, label, lines, size = 12 }: { x: number; y: number; w: number; label: string; lines: string[]; size?: number }) {
  const last = y + 3 + lines.length * (size + 1);
  return (
    <g>
      <text x={x} y={y} fontSize={9} style={LABEL}>
        {label}
      </text>
      {lines.map((line, k) => (
        <text key={k} x={x + 1} y={y + 1 + (k + 1) * (size + 1)} fontSize={size} style={HAND}>
          {line}
        </text>
      ))}
      <line x1={x} x2={x + w} y1={last} y2={last} strokeWidth={0.8} strokeDasharray="1 2" vectorEffect="non-scaling-stroke" style={RULE} />
    </g>
  );
}

// Black photo corners, like a photo slipped into an album
function PhotoCorners({ x, y, width: w, height: h }: { x: number; y: number; width: number; height: number }) {
  const c = 7;
  const d = `M${x - 1} ${y - 1}h${c}l-${c} ${c}Z M${x + w + 1} ${y - 1}h-${c}l${c} ${c}Z M${x - 1} ${y + h + 1}h${c}l-${c} -${c}Z M${x + w + 1} ${y + h + 1}h-${c}l${c} -${c}Z`;
  return <path d={d} style={{ fill: "var(--ink-fixed)" }} />;
}

export default function IdCard() {
  const photo = { x: 11, y: 31, width: 48, height: 64 };
  const clip = `idcard-photo-${useId()}`; // the card can show twice (desk and spread)
  return (
    <svg viewBox="0 0 208 131" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <rect {...photo} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={208} height={131} rx={2} strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ fill: "var(--paper)", stroke: "var(--ink-fixed)" }} />

      <text x={11} y={18} fontSize={15} fontWeight={600} style={{ fontFamily: "var(--font-display)", fill: "var(--ink-fixed)" }}>
        Club name TBD
      </text>
      <text x={197} y={17} fontSize={9} textAnchor="end" style={LABEL}>
        Member card
      </text>
      <line x1={11} x2={197} y1={23} y2={23} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ stroke: "var(--ink-fixed)" }} />

      <image
        href="/assets/headshot.jpg"
        {...photo}
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${clip})`}
        style={{ filter: "saturate(0.7) sepia(0.12) contrast(0.95)" }}
      />
      <PhotoCorners {...photo} />

      <Field x={68} y={33} w={129} label="Member" lines={["Ananya Bhatt"]} size={15} />
      <Field x={68} y={60} w={129} label="Field" lines={["Interaction & Digital", "Product Design"]} />
      <Field x={68} y={98} w={129} label="From" lines={["Dehradun, now TBD"]} />
      <Field x={11} y={110} w={48} label="Member since" lines={["TBD"]} />

      <text x={140} y={126} fontSize={12} style={HAND}>
        Ananya
      </text>
      <line x1={120} x2={197} y1={127.5} y2={127.5} strokeWidth={0.8} vectorEffect="non-scaling-stroke" style={RULE} />
    </svg>
  );
}
