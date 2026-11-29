import { useId } from "react";

// Route 1 test, "one illustrated world" (29 Nov): the desk objects that were photos, drawn
// in the same soft illustrated style as the folders and the ID card. One light from the
// top right: lit faces lighter toward the top right, a gentle sheen, no outlines. Each is
// drawn in its layout box's own scene px, so the iPod screen, the lamp's click area and
// the earphones' cable end stay where they were with the photos.

const useUid = () => `d${useId().replace(/[^\w-]/g, "")}`;

// The desk lamp seen from above: a weighted round base in steps, the arm rising from the
// hub and running off the top left of the view. Box 424.7 × 416; base centre 273.2, 245.3.
export function LampTop({ className }: { className?: string }) {
  const id = useUid();
  const cx = 273.2;
  const cy = 245.3;
  return (
    <svg viewBox="0 0 424.7 416" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`${id}b`} cx="68%" cy="30%" r="80%">
          <stop offset="0" stopColor="#4a4540" />
          <stop offset="0.55" stopColor="#24211e" />
          <stop offset="1" stopColor="#141210" />
        </radialGradient>
        <radialGradient id={`${id}s`} cx="64%" cy="34%" r="75%">
          <stop offset="0" stopColor="#57524c" />
          <stop offset="1" stopColor="#1b1917" />
        </radialGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a1816" />
          <stop offset="0.45" stopColor="#3d3935" />
          <stop offset="1" stopColor="#1c1a18" />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={146} fill={`url(#${id}b)`} />
      {/* the stepped rings of the base */}
      <circle cx={cx} cy={cy} r={118} fill="none" stroke="#56504a" strokeOpacity={0.55} strokeWidth={2} />
      <circle cx={cx + 3} cy={cy + 3} r={96} fill={`url(#${id}s)`} />
      <circle cx={cx + 3} cy={cy + 3} r={70} fill="none" stroke="#5e5852" strokeOpacity={0.45} strokeWidth={1.5} />
      {/* soft sheen on the lit edge */}
      <path d={`M${cx + 40} ${cy - 132}A146 146 0 0 1 ${cx + 136} ${cy - 50}`} fill="none" stroke="#8c857d" strokeOpacity={0.5} strokeWidth={5} strokeLinecap="round" />
      {/* the arm, from the hub off the top left */}
      <path d={`M${cx + 14} ${cy + 16}C${cx - 10} ${cy - 70} ${cx - 120} ${cy - 120} -20 -12`} fill="none" stroke={`url(#${id}a)`} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${cx + 20} ${cy + 6}C${cx - 2} ${cy - 72} ${cx - 112} ${cy - 128} -10 -24`} fill="none" stroke="#77716a" strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
      <circle cx={cx + 14} cy={cy + 16} r={26} fill="#1b1917" />
      <circle cx={cx + 14} cy={cy + 16} r={18} fill="#34302c" />
      <circle cx={cx + 18} cy={cy + 11} r={6} fill="#6b655e" fillOpacity={0.6} />
    </svg>
  );
}

// The silver iPod nano, face up. Box 100 × 213. The black glass matches where the lit
// screen (IpodScreen) sits: x 11.2 to 88.8, y 11.3 to 122.2.
export function IpodDrawn({ className }: { className?: string }) {
  const id = useUid();
  return (
    <svg viewBox="0 0 100 213" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eeedea" />
          <stop offset="0.5" stopColor="#cfcdc8" />
          <stop offset="1" stopColor="#b3b1ab" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e2c2a" />
          <stop offset="1" stopColor="#141312" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx="62%" cy="35%" r="75%">
          <stop offset="0" stopColor="#3a3734" />
          <stop offset="1" stopColor="#1a1817" />
        </radialGradient>
        <radialGradient id={`${id}c`} cx="65%" cy="35%" r="80%">
          <stop offset="0" stopColor="#f2f1ee" />
          <stop offset="1" stopColor="#c4c2bd" />
        </radialGradient>
      </defs>
      <rect x={1.5} y={1.5} width={97} height={210} rx={8} fill={`url(#${id}b)`} />
      <rect x={2.5} y={2.5} width={95} height={208} rx={7} fill="none" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={0.8} />
      <rect x={11.2} y={11.3} width={77.6} height={110.9} rx={2.5} fill={`url(#${id}g)`} />
      <path d="M60 11.3H86.3Q88.8 11.3 88.8 13.8V48Z" fill="#ffffff" fillOpacity={0.06} />
      <circle cx={50} cy={163} r={31} fill={`url(#${id}w)`} />
      <circle cx={50} cy={163} r={12.5} fill={`url(#${id}c)`} />
      <g fill="#e9e7e2" fillOpacity={0.9} style={{ fontFamily: "var(--font-body)" }}>
        <text x={50} y={140.5} fontSize={5.2} fontWeight={700} textAnchor="middle">MENU</text>
        <path d="M27 161.4l-3.4 1.6 3.4 1.6zM30.6 161.4l-3.4 1.6 3.4 1.6z" />
        <path d="M70 161.4l3.4 1.6-3.4 1.6zM73.4 161.4l3.4 1.6-3.4 1.6z" />
        <path d="M45.8 184.2l3.4 1.8-3.4 1.8z" />
        <rect x={50.6} y={184.2} width={1.1} height={3.6} />
        <rect x={52.6} y={184.2} width={1.1} height={3.6} />
      </g>
    </svg>
  );
}

// White earphones with their cable, lying loose. Box 199 × 477; the cable ends at the
// bottom, where it runs on to the iPod.
export function EarphonesDrawn({ className }: { className?: string }) {
  const id = useUid();
  const bud = (x: number, y: number, turn: number) => (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M-4 18 L-3 62 Q0 66 3 62 L5 18Z" fill={`url(#${id}s)`} />
      <ellipse cx={0} cy={0} rx={22} ry={19} fill={`url(#${id}h)`} />
      <ellipse cx={4} cy={-3} rx={11} ry={8} fill="#ffffff" fillOpacity={0.55} />
      <ellipse cx={-6} cy={4} rx={6} ry={4} fill="#9c988f" fillOpacity={0.5} />
    </g>
  );
  return (
    <svg viewBox="0 0 199 477" aria-hidden="true" overflow="visible" className={className}>
      <defs>
        <radialGradient id={`${id}h`} cx="65%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6d2ca" />
        </radialGradient>
        <linearGradient id={`${id}s`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#f7f5f1" />
          <stop offset="1" stopColor="#cfcac2" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d="M30 98C34 190 58 300 72 380S78 455 80 477" stroke="#cdc8bf" strokeWidth={3.2} />
        <path d="M176 92C170 180 120 280 100 340S84 420 80 477" stroke="#cdc8bf" strokeWidth={3.2} />
        <path d="M30 98C34 190 58 300 72 380" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={1} />
        <path d="M176 92C170 180 120 280 100 340" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={1} />
      </g>
      {/* the remote on the right cable */}
      <rect x={-4} y={-22} width={9} height={44} rx={4.5} transform="translate(94 372) rotate(18)" fill={`url(#${id}s)`} />
      {bud(26, 40, -6)}
      {bud(172, 34, 8)}
    </svg>
  );
}

// A pastel highlighter with a clear cap, cap to the right. Box 180 × 46.
export function HighlighterDrawn({ colour, deep, className }: { colour: string; deep: string; className?: string }) {
  const id = useUid();
  return (
    <svg viewBox="0 0 180 46" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.45} />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      {/* body */}
      <rect x={2} y={5} width={124} height={36} rx={9} fill={colour} />
      <rect x={2} y={5} width={124} height={36} rx={9} fill={`url(#${id}b)`} />
      {/* shoulder and nib holder inside the clear cap */}
      <path d="M124 9H134L148 17V29L134 37H124Z" fill={colour} />
      <rect x={148} y={19} width={14} height={8} rx={1.5} fill={deep} />
      {/* clear cap */}
      <rect x={122} y={6} width={55} height={34} rx={6} fill="#ffffff" fillOpacity={0.32} />
      <rect x={122} y={6} width={55} height={34} rx={6} fill={`url(#${id}b)`} />
      <rect x={122.5} y={6.5} width={54} height={33} rx={5.5} fill="none" stroke={deep} strokeOpacity={0.5} strokeWidth={1} />
      <rect x={170} y={6} width={7} height={34} rx={3} fill={deep} fillOpacity={0.45} />
      {/* the printed word, small, as on the real pens */}
      <text x={64} y={26.2} fontSize={7.4} letterSpacing={0.6} textAnchor="middle" fill="#2a2622" fillOpacity={0.55} style={{ fontFamily: "var(--font-body)" }}>
        HIGHLIGHTER
      </text>
    </svg>
  );
}
