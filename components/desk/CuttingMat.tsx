// The green self-healing cutting mat (master doc §1). Drawn in SVG, measured in cm,
// so it stays sharp at any size. Decorative only: never interactive.

type Props = {
  widthCm: number;
  heightCm: number;
  pxPerCm: number; // scene scale, used to keep labels at 12px
  labelEvery: number; // ruler numeral spacing in cm
};

const MARGIN = 1.5; // ruler border around the grid, cm
const ANGLES = [10, 20, 30, 45, 60, 80];

export default function CuttingMat({ widthCm: W, heightCm: H, pxPerCm, labelEvery }: Props) {
  const gx0 = MARGIN;
  const gy0 = MARGIN;
  const gw = W - MARGIN * 2;
  const gh = H - MARGIN * 2;
  const font = 12 / pxPerCm; // 12px text minimum (guardrails Do 10)

  // Grid: fine line every cm, strong line every 5 cm
  let fine = "";
  let strong = "";
  for (let i = 0; i <= gw; i++) {
    const seg = `M${gx0 + i} ${gy0}V${gy0 + gh}`;
    if (i % 5 === 0) strong += seg;
    else fine += seg;
  }
  for (let j = 0; j <= gh; j++) {
    const seg = `M${gx0} ${gy0 + j}H${gx0 + gw}`;
    if (j % 5 === 0) strong += seg;
    else fine += seg;
  }
  strong += `M${gx0 + gw} ${gy0}V${gy0 + gh}M${gx0} ${gy0 + gh}H${gx0 + gw}`;

  // Ruler ticks on all four edges, pointing out from the grid
  const tick = (n: number) => (n % 10 === 0 ? 0.24 : n % 2 === 0 ? 0.16 : 0.1);
  let ticks = "";
  for (let h = 0; h <= gw * 2; h++) {
    const x = gx0 + h / 2;
    const len = tick(h);
    ticks += `M${x} ${gy0}v${-len}M${x} ${gy0 + gh}v${len}`;
  }
  for (let h = 0; h <= gh * 2; h++) {
    const y = gy0 + h / 2;
    const len = tick(h);
    ticks += `M${gx0} ${y}h${-len}M${gx0 + gw} ${y}h${len}`;
  }

  // Ruler numerals, centred in the border
  const mid = MARGIN * 0.52;
  const numerals: { x: number; y: number; n: number }[] = [];
  for (let i = labelEvery; i < gw; i += labelEvery) {
    numerals.push({ x: gx0 + i, y: mid, n: i }, { x: gx0 + i, y: H - mid, n: i });
  }
  for (let j = labelEvery; j < gh; j += labelEvery) {
    numerals.push({ x: mid, y: gy0 + j, n: j }, { x: W - mid, y: gy0 + j, n: j });
  }

  // Protractor lines from the grid's bottom-left corner, clipped to the grid
  const ox = gx0;
  const oy = gy0 + gh;
  const rays = ANGLES.map((deg) => {
    const r = (deg * Math.PI) / 180;
    const dx = Math.cos(r);
    const dy = Math.sin(r);
    const len = Math.min(gw / dx, gh / dy);
    const lr = 9; // label distance from the corner, cm
    return {
      deg,
      path: `M${ox} ${oy}L${ox + dx * len} ${oy - dy * len}`,
      lx: ox + dx * lr + dy * 0.45,
      ly: oy - dy * lr + dx * 0.45,
    };
  });

  const nss = "non-scaling-stroke" as const;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", overflow: "visible" }}
    >
      <rect width={W} height={H} rx={0.45} style={{ fill: "var(--mat)" }} />
      <g style={{ fill: "none", stroke: "var(--mat-grid)" }}>
        <rect
          x={0.3}
          y={0.3}
          width={W - 0.6}
          height={H - 0.6}
          rx={0.25}
          strokeWidth={1}
          vectorEffect={nss}
          style={{ opacity: "var(--mat-grid-strong-opacity)" }}
        />
        <path d={rays.map((r) => r.path).join("")} strokeWidth={0.75} vectorEffect={nss} style={{ opacity: "var(--mat-angle-opacity)" }} />
        <path d={fine} strokeWidth={1} vectorEffect={nss} style={{ opacity: "var(--mat-grid-fine-opacity)" }} />
        <path d={strong} strokeWidth={1.5} vectorEffect={nss} style={{ opacity: "var(--mat-grid-strong-opacity)" }} />
        <path d={ticks} strokeWidth={1} vectorEffect={nss} style={{ opacity: "var(--mat-grid-strong-opacity)" }} />
      </g>
      <g
        fontSize={font}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fill: "var(--mat-grid)", fontFamily: "var(--font-body)" }}
      >
        {numerals.map(({ x, y, n }) => (
          <text key={`${x}-${y}`} x={x} y={y}>
            {n}
          </text>
        ))}
        {rays.map(({ deg, lx, ly }) => (
          <text key={deg} x={lx} y={ly} style={{ opacity: "var(--mat-grid-strong-opacity)" }}>
            {deg}°
          </text>
        ))}
      </g>
    </svg>
  );
}
