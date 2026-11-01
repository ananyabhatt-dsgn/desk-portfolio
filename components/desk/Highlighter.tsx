// A loose highlighter seen from above (master doc Open decisions item 14): fat, flat body
// with a bevelled edge, a sloped shoulder into a black cap with a seam line. Matte
// plastic: soft shading only, no specular shine. No brand marks. 244 × 62 scene px,
// cap to the right. Decorative: never interactive.

export default function Highlighter({ colour }: { colour: string }) {
  const ink = { fill: "var(--ink-fixed)" };
  return (
    <svg viewBox="0 0 244 62" aria-hidden="true">
      {/* body and shoulder */}
      <path d="M14 7H174L192 11V51L174 55H14Q4 55 4 45V17Q4 7 14 7Z" style={{ fill: colour }} />
      {/* bevelled lower face, in soft shade */}
      <path d="M6 44H174L192 49V51L174 55H14Q6 55 6 47Z" style={{ ...ink, opacity: 0.09 }} />
      {/* shoulder turning away from the light */}
      <path d="M174 7L192 11V51L174 55Z" style={{ ...ink, opacity: 0.07 }} />
      {/* faint lit edge along the top face, matte rather than glossy */}
      <path d="M14 9H172" strokeWidth={2} strokeLinecap="round" style={{ stroke: "var(--paper-bright)", opacity: 0.18 }} />
      {/* cap */}
      <rect x={188} y={9} width={52} height={44} rx={8} style={ink} />
      <line x1={198} x2={198} y1={10} y2={52} strokeWidth={1} style={{ stroke: "var(--paper-bright)", opacity: 0.12 }} />
    </svg>
  );
}
