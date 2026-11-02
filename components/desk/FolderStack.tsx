"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DESK } from "@/lib/desk-layout";
import { usePhone } from "@/lib/viewport";
import deskStyles from "./DeskScene.module.css";
import styles from "./FolderStack.module.css";

// The folder stack (master doc §6 and §8, Open decisions item 15 step 1). Drawn in scene
// px: the box is the Projects folder body, 592 × 456; tabs and lower folders rise above.
// Each folder: back panel with its tab, the sheets inside, and (Projects only, the others
// are hidden under it) the front cover. Colour comes from the folder's token with a
// see-through paper fibre texture on top (scripts/bake-paper.mjs).
//
// Peek, on tab hover after a short intent delay or at once on keyboard focus:
//   lower folders slide up out of the stack, then their sheets rise;
//   Projects' cover tilts forward on its bottom edge and its sheets rise.
// Leaving reverses it: sheets sink, then the cover closes or the folder slides back.
// Click (or Enter) opens the folder: it is hidden here while OpenFolder flies a copy of it.
// cuePeek: the first-visit cue, Projects peeking briefly as the stack lands.

type SheetKind = "case" | "page" | "polaroid";
type Folder = { name: string; colour: string; sheets: SheetKind; count: number; label: string };

// Sheet contents are placeholders until folder interiors are designed (Open decisions 17)
export const FOLDERS: Folder[] = [
  { name: "Projects", colour: "var(--folder-projects)", sheets: "case", count: 3, label: "2026 case study" },
  { name: "Resume", colour: "var(--folder-resume)", sheets: "page", count: 1, label: "Resume" },
  { name: "Contact", colour: "var(--folder-contact)", sheets: "page", count: 1, label: "Note" },
  { name: "Half baked", colour: "var(--folder-half-baked)", sheets: "case", count: 3, label: "Rough idea" },
  { name: "Side ventures", colour: "var(--folder-side-ventures)", sheets: "polaroid", count: 3, label: "" },
];

export const W = 592;
export const H = 456;
const TAB_W = W / 5; // 1/5-cut tabs: five positions across the folder
const TAB_H = 28;
export const BACK = 10; // the back panel stands this much above the front cover
const STEP = 24; // each lower folder sits this much higher, so a band of it shows (stacked index folders reference, 1 Nov)
// On the phone the stack must fit beside the screen edge, so the lower folders step out
// only a little, as on the approved mobile layout
const STEP_PHONE = 6;
const topOf = (step: number) => -(BACK + step * (FOLDERS.length - 1) + TAB_H + 8); // room above the box for tabs

const INTENT_DELAY = 120; // ms before a hover counts (item 15)
const SLIDE_UP = 22; // a lower folder slides this far out of the stack
// Lower folders' sheets rise until their tops sit this far above the back panel, to clear
// the folder in front. Projects' sheets barely rise: its cover tilting down does the
// revealing, so the tabs behind stay in sight.
const RISE = 20;
const FAN_STEP = 13; // each sheet behind sits this much higher, so its label shows
const PROJECTS_RAISED = [-26, -13, 0]; // sheet tops when Projects peeks, back sheet first

// Slight hand-placed offsets so the stack isn't perfectly squared: sideways shift (scene px)
// and turn (degrees) for each folder, Projects first. (A fanned-to-the-side version was
// compared on 1 Nov; Ananya chose this straight one.)
export const NUDGE = [
  { dx: 0, rot: 0 },
  { dx: -5, rot: -0.6 },
  { dx: 4, rot: 0.5 },
  { dx: -3, rot: -0.4 },
  { dx: 6, rot: 0.7 },
];

const backTop = (i: number, step = STEP) => -BACK - i * step;
const bottom = (i: number, step = STEP) => H - i * step;

// Back panel: body plus a tab with slanted sides and rounded top corners. Its tab sits in
// position i; top and bottom default to its place in the stack.
export function backPath(i: number, top = backTop(i), bottomY = bottom(i)) {
  const x0 = i * TAB_W;
  const x1 = x0 + TAB_W;
  const t = top - TAB_H;
  const tab = `L${x0 + 3} ${t + 5}Q${x0 + 4} ${t} ${x0 + 9} ${t}H${x1 - 9}Q${x1 - 4} ${t} ${x1 - 3} ${t + 5}L${x1} ${top}`;
  return `M0 ${bottomY}V${top}${x0 > 0 ? `H${x0}` : ""}${tab}H${W}V${bottomY}Z`;
}

// Tab label position for tab i on a back panel whose top edge is at `top`
export function tabLabelAt(i: number, top = backTop(i)) {
  return { x: i * TAB_W + TAB_W / 2, y: top - 8 };
}

// Where folder i's body (the front cover area, W × H) sits on the desk: its centre in
// scene px and its turn in degrees. A lower folder that is peeking sits SLIDE_UP higher.
export function folderPose(i: number, peeking: boolean) {
  const turn = (deg: number, x: number, y: number, ox: number, oy: number) => {
    const a = (deg * Math.PI) / 180;
    return [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  };
  const { dx, rot } = NUDGE[i];
  const lift = peeking && i > 0 ? SLIDE_UP : 0;
  // inside the stack drawing: the folder's own hand-placed nudge
  let [x, y] = turn(rot, W / 2, H / 2 - i * STEP - lift, W / 2, (backTop(i) + bottom(i)) / 2);
  x += dx;
  // the whole stack: turned around its box centre, placed on the desk
  const f = DESK.folders;
  [x, y] = turn(f.rotation, x, y, W / 2, H / 2);
  return { cx: f.x + x, cy: f.y + y, rot: f.rotation + rot };
}

// The tab alone, open along its base, drawn again over the folder's own sheets so the
// label always stays in sight
function tabPath(i: number, closed: boolean, step: number) {
  const top = backTop(i, step);
  const x0 = i * TAB_W;
  const x1 = x0 + TAB_W;
  const t = top - TAB_H;
  return `M${x0} ${top}L${x0 + 3} ${t + 5}Q${x0 + 4} ${t} ${x0 + 9} ${t}H${x1 - 9}Q${x1 - 4} ${t} ${x1 - 3} ${t + 5}L${x1} ${top}${closed ? "Z" : ""}`;
}

// The same outline as a clip-path polygon, in % of the folder's button box.
// On the phone (pad > 0) the tabs sit against the screen edge, so a lower folder's tap
// area is a strip along its tab reaching TOUCH_DEPTH in from the edge (over the folder in
// front, which it sits above), at least 44px across; Projects keeps its whole body.
function hitPolygon(i: number, step: number, pad = 0) {
  const x0 = i * TAB_W;
  const x1 = x0 + TAB_W;
  const top = TAB_H + pad;
  const h = bottom(i, step) - (backTop(i, step) - top);
  const p = (x: number, y: number) => `${((x / W) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`;
  if (pad && i > 0) return `polygon(${[p(x0, 0), p(x1, 0), p(x1, pad + TOUCH_DEPTH), p(x0, pad + TOUCH_DEPTH)].join(",")})`;
  const tab = pad ? [p(x0, top), p(x0, 0), p(x1, 0), p(x1, top)] : [p(x0, top), p(x0 + 3, 5), p(x0 + 9, 0), p(x1 - 9, 0), p(x1 - 3, 5), p(x1, top)];
  return `polygon(${[...tab, p(W, top), p(W, h), p(0, h), p(0, top)].join(",")})`;
}
const TOUCH_PAD = 20; // stack px past the tab (off the screen edge for most tabs)
const TOUCH_DEPTH = 64; // stack px in from the tab's outer edge: about 47px on the phone

// Where each sheet sits at rest and how it rises, back sheet first
function sheetLayout(i: number, kind: SheetKind, count: number, step: number) {
  return Array.from({ length: count }, (_, k) => {
    const fromFront = count - 1 - k; // back sheets rise highest so every label shows
    const restTop = i === 0 ? backTop(0, step) + 2 + k * 3 : backTop(i, step) + step + 3 + k * 2; // lower folders: hidden behind the folder in front
    const raisedTop = i === 0 ? PROJECTS_RAISED[k] : backTop(i, step) - RISE - fromFront * FAN_STEP;
    const fan = [-0.8, -0.3, 0.4][k % 3] * (count > 1 ? 1 : 0.4); // right corners spread apart, labels stay clear
    if (kind === "polaroid") {
      const x = 70 + k * 160;
      return { k, kind, x, w: 144, h: 175, restTop: backTop(i, step) + step + 3, raisedTop: backTop(i, step) - RISE - 30 + fromFront * 6, fan: fan * 3 };
    }
    return { k, kind, x: [27, 23, 29][k % 3], w: 541, h: 419, restTop, raisedTop, fan };
  });
}

function Sheet({ s, label }: { s: ReturnType<typeof sheetLayout>[number]; label: string }) {
  const ink = { fill: "var(--ink-fixed)" };
  if (s.kind === "polaroid") {
    return (
      <g filter="url(#sheet-shadow)">
        <rect x={s.x} y={s.restTop} width={s.w} height={s.h} rx={1} style={{ fill: "var(--paper-bright)" }} />
        <rect x={s.x + 8} y={s.restTop + 8} width={128} height={128} style={{ ...ink, opacity: 0.12 }} />
      </g>
    );
  }
  const top = s.restTop;
  return (
    <g filter="url(#sheet-shadow)">
      <rect x={s.x} y={top} width={s.w} height={s.h} rx={1} style={{ fill: "var(--paper)" }} />
      <text x={s.x + s.w - 14} y={top + 11} textAnchor="end" fontSize={12} className={styles.sheetLabel} style={{ ...ink, fontFamily: "var(--font-body)" }}>
        {label}
      </text>
      {s.kind === "case" ? (
        // cover image strip (placeholder)
        <rect x={s.x + 14} y={top + 18} width={s.w - 28} height={72} style={{ ...ink, opacity: 0.1 }} />
      ) : (
        // lines of a page (placeholder)
        [22, 36, 50, 64, 78].map((dy, n) => (
          <rect key={dy} x={s.x + 14} y={top + dy} width={n === 0 ? 180 : s.w - 28 - (n % 2) * 120} height={5} rx={2.5} style={{ ...ink, opacity: 0.1 }} />
        ))
      )}
    </g>
  );
}

export default function FolderStack({
  openIndex,
  onOpen,
  cuePeek = false,
}: {
  openIndex: number | null;
  onOpen: (i: number, peeking: boolean) => void;
  cuePeek?: boolean;
}) {
  const [peek, setPeek] = useState<number | null>(null);
  const phone = usePhone();
  const pad = phone ? TOUCH_PAD : 0;
  const step = phone ? STEP_PHONE : STEP;
  const TOP = topOf(step);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setPeek((p) => (cuePeek ? 0 : p === 0 ? null : p)), [cuePeek]);

  const start = (i: number, delay: number) => {
    clearTimeout(timer.current);
    if (delay === 0) setPeek(i);
    else timer.current = setTimeout(() => setPeek(i), delay);
  };
  const stop = (i: number) => {
    clearTimeout(timer.current);
    setPeek((p) => (p === i ? null : p));
  };

  const order = FOLDERS.map((f, i) => ({ ...f, i })).reverse(); // bottom of the stack first
  return (
    <>
      <svg
        viewBox={`0 ${TOP} ${W} ${H - TOP}`}
        className={styles.stack}
        style={{ top: `calc(${TOP} * var(--u))`, height: `calc(${H - TOP} * var(--u))` }}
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
        {order.map(({ name, colour, i, sheets, count, label }) => {
          const layout = sheetLayout(i, sheets, count, step);
          const n = layout.length;
          const { dx, rot } = NUDGE[i];
          const cy = (backTop(i, step) + bottom(i, step)) / 2;
          return (
            <g key={name} transform={`translate(${dx} 0) rotate(${rot} ${W / 2} ${cy})`}>
              <g className={styles.folder} data-peek={peek === i} data-lower={i > 0} data-away={openIndex === i}>
                <Panel d={backPath(i, backTop(i, step), bottom(i, step))} colour={colour} />
                {layout.map((s) => (
                  <g
                    key={s.k}
                    className={styles.sheet}
                    style={
                      {
                        "--rise": `${s.raisedTop - s.restTop}px`,
                        "--fan": `${s.fan}deg`,
                        // in: back sheet first, 40ms apart (after the slide for lower folders); out: reverse
                        "--in": `${(i > 0 ? 180 : 60) + s.k * 40}ms`,
                        "--out": `${(n - 1 - s.k) * 40}ms`,
                        transformOrigin: `${s.x + s.w / 2}px ${s.restTop + s.h}px`,
                      } as CSSProperties
                    }
                  >
                    <Sheet s={s} label={label} />
                  </g>
                ))}
                <path d={tabPath(i, true, step)} style={{ fill: colour }} />
                <path d={tabPath(i, true, step)} fill="url(#folder-paper)" />
                <path d={tabPath(i, false, step)} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--ink-fixed)" }} />
                <text
                  x={i * TAB_W + TAB_W / 2}
                  y={backTop(i, step) - 8}
                  textAnchor="middle"
                  fontSize={18}
                  fontWeight={600}
                  style={{ fill: "var(--ink-fixed)", fontFamily: "var(--font-display)" }}
                >
                  {name}
                </text>
                {i === 0 && (
                  <g className={styles.cover}>
                    <Panel d={`M0 0H${W}V${H}H0Z`} colour={colour} />
                  </g>
                )}
                {/* A lower folder's front cover only shows while the folder in front of it
                    is open and off the stack */}
                {i > 0 && openIndex === i - 1 && <Panel d={`M0 ${-i * step}H${W}V${bottom(i, step)}H0Z`} colour={colour} />}
              </g>
            </g>
          );
        })}
      </svg>

      {/* One real button per folder, shaped like its back panel; Projects on top */}
      {FOLDERS.map(({ name }, i) => (
        <button
          key={name}
          type="button"
          className={`${deskStyles.hit} ${styles.hit}`}
          aria-label={name}
          data-peek={peek === i}
          data-lower={i > 0}
          data-folder-button={i}
          style={{
            visibility: openIndex === i ? "hidden" : undefined,
            inset: "auto",
            left: 0,
            top: `calc(${backTop(i, step) - TAB_H - pad} * var(--u))`,
            width: "100%",
            height: `calc(${bottom(i, step) - (backTop(i, step) - TAB_H - pad)} * var(--u))`,
            clipPath: hitPolygon(i, step, pad),
            zIndex: pad && i > 0 ? 10 + i : FOLDERS.length - i, // phone: tab strips above Projects
            // same nudge as the drawing, turning around the folder body's centre
            transform: `translate(calc(${NUDGE[i].dx} * var(--u)), 0) rotate(${NUDGE[i].rot}deg)`,
            transformOrigin: `50% calc(${(backTop(i, step) + bottom(i, step)) / 2 - (backTop(i, step) - TAB_H - pad)} * var(--u))`,
          }}
          onPointerEnter={(e) => e.pointerType !== "touch" && start(i, INTENT_DELAY)}
          onPointerLeave={() => stop(i)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && start(i, 0)}
          onBlur={() => stop(i)}
          onClick={() => {
            onOpen(i, peek === i);
            clearTimeout(timer.current);
            setPeek(null);
          }}
        />
      ))}
    </>
  );
}

// A folder panel: fill colour, paper texture, ink outline
function Panel({ d, colour }: { d: string; colour: string }) {
  return (
    <>
      <path d={d} style={{ fill: colour }} />
      <path d={d} fill="url(#folder-paper)" />
      <path d={d} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--ink-fixed)" }} />
    </>
  );
}
