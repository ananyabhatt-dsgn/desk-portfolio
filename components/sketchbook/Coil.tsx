import { GAP, HINGE, HOLE_D, HOLE_X, HOLE_Y0, HOLES, MM, PH, PITCH, SHIFT, WIRE } from "./geometry";
import styles from "./OpenSketchbook.module.css";

// The spiral seen from straight above (8 Dec: built in code, not rendered): each turn of
// wire comes up out of a hole in the right pages, arcs over the spine and goes down into
// the matching hole in the left pages, half a hole higher (it is a screw). Closed, it arcs
// round the spine edge instead. Holes punched through the top page show dark. The wire is
// steel: a mid grey with a bright line where it faces the light at the top right, and a
// soft shadow on the pages, down and to the left.
export default function Coil({ left, id }: { left: boolean; id: string }) {
  const xr = HOLE_X; // right holes, from the right page's spine edge
  const xl = -GAP - HOLE_X; // left holes
  const xo = HINGE - 8.4 * MM; // the coil's outer edge when closed (its radius is 8.4 mm)
  const x2 = left ? xl : xo;
  const loops = Array.from({ length: HOLES }, (_, i) => {
    const y = HOLE_Y0 + i * PITCH;
    const yl = y - SHIFT;
    const d = `M${xr} ${y}C${xr - 9} ${y - 3} ${x2 + 7} ${yl + 2} ${x2} ${yl}`;
    return { y, yl, d };
  });
  return (
    <svg
      className={styles.coil}
      viewBox={`${xo - 12} ${-SHIFT - 12} ${xr - xo + 36} ${PH + SHIFT + 24}`}
      style={{
        left: `calc(${xo - 12} * var(--u))`,
        top: `calc(${-SHIFT - 12} * var(--u))`,
        width: `calc(${xr - xo + 36} * var(--u))`,
        height: `calc(${PH + SHIFT + 24} * var(--u))`,
      }}
      aria-hidden="true"
    >
      <defs>
        <filter id={`${id}-blur`} x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      {loops.map((l, i) => (
        <g key={i}>
          <circle cx={xr} cy={l.y} r={HOLE_D / 2} fill="var(--sb-hole)" />
          {left && <circle cx={xl} cy={l.yl} r={HOLE_D / 2} fill="var(--sb-hole)" />}
        </g>
      ))}
      <g filter={`url(#${id}-blur)`} opacity="0.45" transform="translate(-2.6 3.4)">
        {loops.map((l, i) => (
          <path key={i} d={l.d} stroke="var(--shadow-ink)" strokeWidth={WIRE * 1.2} fill="none" strokeLinecap="round" />
        ))}
      </g>
      {loops.map((l, i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path d={l.d} stroke="var(--sb-wire-lo)" strokeWidth={WIRE * 1.25} />
          <path d={l.d} stroke="var(--sb-wire)" strokeWidth={WIRE * 0.85} />
          <path d={l.d} stroke="var(--sb-wire-hi)" strokeWidth={WIRE * 0.32} transform="translate(0.45 -0.6)" />
        </g>
      ))}
    </svg>
  );
}
