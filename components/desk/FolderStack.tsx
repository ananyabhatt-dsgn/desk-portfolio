// The closed folder stack (master doc §6 and §8). Drawn in scene px: the box is the
// Projects folder body, 592 × 456; tabs and the lower folders rise above it.
// Projects rests slightly open with the top edges of three sheets peeking.
// Each folder is its token colour with a see-through paper fibre texture on top
// (scripts/bake-paper.mjs), so every colour reads as the same card stock.

export const FOLDERS = [
  { name: "Projects", colour: "var(--folder-projects)" },
  { name: "Resume", colour: "var(--folder-resume)" },
  { name: "Contact", colour: "var(--folder-contact)" },
  { name: "Half baked", colour: "var(--folder-half-baked)" },
  { name: "Side ventures", colour: "var(--folder-side-ventures)" },
];

const W = 592;
const H = 456;
const TAB_W = W / 5; // 1/5-cut tabs: five positions across the folder
const TAB_H = 28;
const STEP = 9; // each lower folder sits this much higher, so its edge shows
const TOP = -(TAB_H + STEP * (FOLDERS.length - 1) + 8); // room above the box for tabs

// Folder outline: body plus a tab with slanted sides and rounded top corners
function folderPath(i: number) {
  const top = -i * STEP;
  const bottom = H - i * STEP;
  const x0 = i * TAB_W;
  const x1 = x0 + TAB_W;
  const t = top - TAB_H;
  const tab = `L${x0 + 3} ${t + 5}Q${x0 + 4} ${t} ${x0 + 9} ${t}H${x1 - 9}Q${x1 - 4} ${t} ${x1 - 3} ${t + 5}L${x1} ${top}`;
  return `M0 ${bottom}V${top}${x0 > 0 ? `H${x0}` : ""}${tab}H${W}V${bottom}Z`;
}

const SHEETS = [
  { x: 27, top: -8, rotate: 0.6 },
  { x: 23, top: -5, rotate: -0.5 },
  { x: 29, top: -2.5, rotate: 0.3 },
];

export default function FolderStack() {
  const order = FOLDERS.map((f, i) => ({ ...f, i })).reverse(); // bottom of the stack first
  return (
    // data-hit: the painted folders (not the empty corners of the box) take hover.
    // Opening and keyboard focus per folder come in Steps 4 and 5.
    <svg
      viewBox={`0 ${TOP} ${W} ${H - TOP}`}
      data-hit
      style={{
        position: "absolute",
        top: `calc(${TOP} * var(--u))`,
        height: `calc(${H - TOP} * var(--u))`,
        overflow: "visible",
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <defs>
        {/* Soft paper shadow for the sheets inside (guardrails Do 6) */}
        <filter id="sheet-shadow" x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx={-2} dy={3} stdDeviation={3} style={{ floodColor: "var(--ink-fixed)", floodOpacity: "var(--shadow-soft-opacity)" }} />
        </filter>
        <pattern id="folder-paper" patternUnits="userSpaceOnUse" width={256} height={256}>
          <image href="/textures/paper-fibre.webp" width={256} height={256} />
        </pattern>
      </defs>
      {order.map(({ name, colour, i }) => (
        <g key={name}>
          {i === 0 &&
            SHEETS.map((s, k) => (
              <rect
                key={k}
                x={s.x}
                y={s.top}
                width={541}
                height={419}
                rx={1}
                transform={`rotate(${s.rotate} ${s.x + 270} ${s.top + 210})`}
                filter="url(#sheet-shadow)"
                style={{ fill: "var(--paper)" }}
              />
            ))}
          <path d={folderPath(i)} style={{ fill: colour, pointerEvents: "auto", cursor: "pointer" }} />
          <path d={folderPath(i)} fill="url(#folder-paper)" style={{ pointerEvents: "none" }} />
          <path
            d={folderPath(i)}
            strokeWidth={1.5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ fill: "none", stroke: "var(--ink-fixed)" }}
          />
          <text
            x={i * TAB_W + TAB_W / 2}
            y={-i * STEP - 8}
            textAnchor="middle"
            fontSize={18}
            fontWeight={600}
            style={{ fill: "var(--ink-fixed)", fontFamily: "var(--font-display)" }}
          >
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
