// A loose highlighter seen from above (master doc Open decisions item 14): fat, flat body
// with a bevelled edge and a specular streak, a sloped shoulder into a matte black cap
// with a seam line. No brand marks. 244 × 62 scene px, cap to the right.
// Decorative: never interactive.

export default function Highlighter({ colour }: { colour: string }) {
  const ink = { fill: "var(--ink-fixed)" };
  return (
    <svg viewBox="0 0 244 62" aria-hidden="true">
      {/* body and shoulder */}
      <path d="M14 7H174L192 11V51L174 55H14Q4 55 4 45V17Q4 7 14 7Z" style={{ fill: colour }} />
      {/* bevelled lower face, in shade */}
      <path d="M6 43H174L192 49V51L174 55H14Q6 55 6 47Z" style={{ ...ink, opacity: 0.16 }} />
      {/* shoulder shading */}
      <path d="M174 7L192 11V51L174 55Z" style={{ ...ink, opacity: 0.1 }} />
      {/* long specular streak */}
      <rect x={18} y={14} width={140} height={4} rx={2} style={{ fill: "var(--paper-bright)", opacity: 0.75 }} />
      <rect x={18} y={21} width={60} height={1.5} rx={0.75} style={{ fill: "var(--paper-bright)", opacity: 0.4 }} />
      {/* cap */}
      <rect x={188} y={9} width={52} height={44} rx={8} style={ink} />
      <rect x={196} y={13} width={38} height={14} rx={4} style={{ fill: "var(--paper-bright)", opacity: 0.12 }} />
      <line x1={198} x2={198} y1={10} y2={52} strokeWidth={1.2} style={{ stroke: "var(--paper-bright)", opacity: 0.22 }} />
    </svg>
  );
}
