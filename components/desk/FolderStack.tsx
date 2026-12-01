"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DESK } from "@/lib/desk-layout";
import { usePhone } from "@/lib/viewport";
import deskStyles from "./DeskScene.module.css";
import FolderStamp from "./FolderStamp";
import styles from "./FolderStack.module.css";

// The folder stack (master doc §6 and §8, Open decisions item 15 step 1). Drawn in scene
// px: the box is the Projects folder body, 592 × 456; tabs and lower folders rise above.
// Each folder: back panel with its tab, the sheets inside, and (Projects only, the others
// are hidden under it) the front cover. Colour comes from the folder's token with a
// see-through paper fibre texture on top (scripts/bake-paper.mjs).
//
// Peek, on tab hover after a short intent delay or at once on keyboard focus (8 Nov,
// Ananya, after her open-folder references and a 21st.dev glass folder): the folder opens
// an inch or so. Its back panel and tab slide up a little, its front flap leans toward
// you on its bottom hinge (in perspective, so its top edge widens), and its sheets lift
// into the gap between, neatly stacked with a slight fan, never reaching the tab. The
// folders in front of it only nudge down a few px to give it room; nothing else moves,
// so every tab stays where the pointer expects it.
// Leaving reverses it. Each folder is its own layer, so the flap can lean in true 3D.
// On the phone (and for the first-visit cue) a lower folder slides up a little instead.
// Click (or Enter) opens the folder: it is hidden here while OpenFolder flies a copy of it.
// cuePeek: the first-visit cue, Projects peeking briefly as the stack lands.

type SheetKind = "case" | "page";
type Folder = { name: string; colour: string; sheets: SheetKind; count: number; label: string };

// Sheet contents are placeholders until folder interiors are designed (Open decisions 17).
// Four folders since 16 Nov: Side ventures was dropped and its hobbies moved onto the
// notice board, each in the life stage where it began.
export const FOLDERS: Folder[] = [
  { name: "Projects", colour: "var(--folder-projects)", sheets: "case", count: 3, label: "2026 case study" },
  { name: "Resume", colour: "var(--folder-resume)", sheets: "page", count: 1, label: "Resume" },
  { name: "Half baked", colour: "var(--folder-half-baked)", sheets: "case", count: 3, label: "Rough idea" },
];

export const W = 592;
export const H = 456;
const TAB_W = W / 3; // 1/3-cut tabs: three folders since 1 Dec (Contact folded into Resume); 1/4 cut before
const TAB_H = 28;
// Where folder i's tab sits across the folder. Desktop (1 Dec, Ananya: the middle tab looked
// odd once each folder showed a wide band): all three tabs line up at the right end, the side
// away from the name stamp and the ID card's lanyard. Phone: the folders step out only a few
// px, so the tabs stay staggered along the screen edge or they would hide each other.
export const tabX = (i: number, phone = false) => (phone ? i : FOLDERS.length - 1) * TAB_W;
export const BACK = 10; // the back panel stands this much above the front cover
const STEP = 64; // each lower folder sits this much higher, so a band of it shows (stacked index folders reference, 1 Nov); 24 before, raised 1 Dec so each of the three folders shows a real band
// On the phone the stack must fit beside the screen edge, so the lower folders step out
// only a little, as on the approved mobile layout
const STEP_PHONE = 14; // 6 with four folders; three since 1 Dec, so a little more of each shows
const topOf = (step: number) => -(BACK + step * (FOLDERS.length - 1) + TAB_H + 8); // room above the box for tabs

const INTENT_DELAY = 120; // ms before a hover counts (item 15)
// While a folder peeks the stack sits above the ID card's lanyard (DeskScene.module.css)
const OPEN = 30; // the back panel and tab slide up this far as the folder opens (OPEN in the CSS too)
const NUDGE_DOWN = 6; // the folders in front of a peeking folder nudge down this far
const SLIDE_UP_PHONE = 22; // phone: a lower folder only slides this far out of the stack
// The stack is drawn smaller on the phone (--u-stack, 0.7416 of the phone unit), so tab
// labels are set larger in its units to read 17px, the phone's step for 18px (15 Nov); 15.5px since the typed labels (29 Nov)
const TAB_LABEL_PHONE = 15.5 / 0.7416; // 15.5px: the typed labels are wider (29 Nov), so "Half baked" fits its tab
const SHEET_GAP = 6; // the back sheet stops this far below the opened back panel's top edge
const FAN_STEP = 11; // each sheet in front sits this much lower, so every label shows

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
export function backPath(i: number, top = backTop(i), bottomY = bottom(i), phone = false) {
  const x0 = tabX(i, phone);
  const x1 = x0 + TAB_W;
  const t = top - TAB_H;
  const tab = `L${x0 + 3} ${t + 5}Q${x0 + 4} ${t} ${x0 + 9} ${t}H${x1 - 9}Q${x1 - 4} ${t} ${x1 - 3} ${t + 5}L${x1} ${top}`;
  return `M0 ${bottomY}V${top}${x0 > 0 ? `H${x0}` : ""}${tab}H${W}V${bottomY}Z`;
}

// Tab label position for tab i on a back panel whose top edge is at `top`
export function tabLabelAt(i: number, top = backTop(i)) {
  return { x: tabX(i) + TAB_W / 2, y: top - 8 };
}

// Where folder i's body (the front cover area, W × H) sits on the desk: its centre in
// scene px and its turn in degrees. (A peek on the desk doesn't move the folder itself.)
export function folderPose(i: number) {
  const turn = (deg: number, x: number, y: number, ox: number, oy: number) => {
    const a = (deg * Math.PI) / 180;
    return [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
  };
  const { dx, rot } = NUDGE[i];
  // inside the stack drawing: the folder's own hand-placed nudge
  let [x, y] = turn(rot, W / 2, H / 2 - i * STEP, W / 2, (backTop(i) + bottom(i)) / 2);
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
  const x0 = tabX(i, step === STEP_PHONE);
  const x1 = x0 + TAB_W;
  const t = top - TAB_H;
  return `M${x0} ${top}L${x0 + 3} ${t + 5}Q${x0 + 4} ${t} ${x0 + 9} ${t}H${x1 - 9}Q${x1 - 4} ${t} ${x1 - 3} ${t + 5}L${x1} ${top}${closed ? "Z" : ""}`;
}

// The same outline as a clip-path polygon, in % of the folder's button box.
// On the phone (pad > 0) the tabs sit against the screen edge, so a lower folder's tap
// area is a strip along its tab reaching TOUCH_DEPTH in from the edge (over the folder in
// front, which it sits above), at least 44px across; Projects keeps its whole body.
function hitPolygon(i: number, step: number, pad = 0) {
  const x0 = tabX(i, pad > 0);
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
    const restTop = backTop(i, step) + 2 + k * 3; // inside the folder, edges just showing above the flap
    const raisedTop = backTop(i, step) - OPEN + SHEET_GAP + k * FAN_STEP;
    // A slight fan: across the stack from -1 (back) to 1 (front), plus a small fixed jitter
    const slot = count > 1 ? (k / (count - 1)) * 2 - 1 : 0;
    const fan = slot * 1.4 + [0.6, -0.5, 0.3][k % 3];
    const shift = slot * 8 + [2, -2, 1][k % 3];
    return { k, kind, x: [27, 23, 29][k % 3], w: 541, h: 419, restTop, raisedTop, fan, shift };
  });
}

// A sheet's soft shadow (guardrails Do 6), drawn once as a picture by
// scripts/make-shadows.mjs rather than as a live SVG filter: Safari redrew the filter on
// all 15 sheets on every frame of a folder peek (speed check, 16 Nov). Offset -2, 3; its
// strength follows --shadow-soft-opacity, so it deepens at night.
const SHADOW_PAD = 12; // PAD in scripts/make-shadows.mjs
function SheetShadow({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <image
      href="/textures/sheet-shadow.webp"
      x={x - 2 - SHADOW_PAD}
      y={y + 3 - SHADOW_PAD}
      width={w + SHADOW_PAD * 2}
      height={h + SHADOW_PAD * 2}
      preserveAspectRatio="none"
      style={{ opacity: "var(--shadow-soft-opacity)" }}
    />
  );
}

// phone: the label sits at the sheet's far end as before; desktop: at the near (left) end,
// clear of the tabs, which all sit at the right since 1 Dec
function Sheet({ s, label, phone }: { s: ReturnType<typeof sheetLayout>[number]; label: string; phone: boolean }) {
  const ink = { fill: "var(--ink-fixed)" };
  const top = s.restTop;
  return (
    <g>
      <SheetShadow x={s.x} y={top} w={s.w} h={s.h} />
      <rect x={s.x} y={top} width={s.w} height={s.h} rx={1} style={{ fill: "var(--paper)" }} />
      <text x={phone ? s.x + s.w - 14 : s.x + 14} y={top + 11} textAnchor={phone ? "end" : "start"} fontSize={12} className={styles.sheetLabel} style={{ ...ink, fontFamily: "var(--font-body)" }}>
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
  night = false,
}: {
  openIndex: number | null;
  onOpen: (i: number) => void;
  cuePeek?: boolean;
  night?: boolean; // load the lamp-lit renders (lib/useNightRenders)
}) {
  // cue: the first-visit cue, which only tilts the cover (no rise)
  const [peek, setPeek] = useState<{ i: number; cue?: boolean } | null>(null);
  const phone = usePhone();
  const pad = phone ? TOUCH_PAD : 0;
  const step = phone ? STEP_PHONE : STEP;
  const TOP = topOf(step);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setPeek((p) => (cuePeek ? { i: 0, cue: true } : p?.cue ? null : p)), [cuePeek]);

  const start = (i: number, delay: number) => {
    clearTimeout(timer.current);
    if (delay === 0) setPeek({ i });
    else timer.current = setTimeout(() => setPeek({ i }), delay);
  };
  const stop = (i: number) => {
    clearTimeout(timer.current);
    setPeek((p) => (p?.i === i ? null : p));
  };

  // On a big screen the folders in front make a little room; on the phone (and for the
  // first-visit cue) a peeking lower folder slides up out of the stack instead
  const full = peek !== null && !peek.cue && !phone;
  const lift = (i: number) => (!full && peek?.i === i && i > 0 ? SLIDE_UP_PHONE : 0);
  const drop = (i: number) => (full && i < peek.i ? NUDGE_DOWN : 0);

  const box = { top: `calc(${TOP} * var(--u))`, height: `calc(${H - TOP} * var(--u))` };
  const pct = (y: number) => `${(((y - TOP) / (H - TOP)) * 100).toFixed(3)}%`; // a y in the drawing, as % of the box
  const order = FOLDERS.map((f, i) => ({ ...f, i })).reverse(); // bottom of the stack first
  return (
    <>
      {/* Shared drawing parts, used by every folder layer */}
      <svg width="0" height="0" className={styles.defs} aria-hidden="true">
        <defs>
          <pattern id="folder-paper" patternUnits="userSpaceOnUse" width={256} height={256}>
            <image href="/textures/paper-fibre.webp" width={256} height={256} />
          </pattern>
        </defs>
      </svg>

      {order.map(({ name, colour, i, sheets, count, label }) => {
        const layout = sheetLayout(i, sheets, count, step);
        const n = layout.length;
        const { dx, rot } = NUDGE[i];
        const cy = (backTop(i, step) + bottom(i, step)) / 2;
        const peeking = peek?.i === i;
        return (
          <div
            key={name}
            className={styles.folder}
            data-peek={peeking}
            data-moved={lift(i) !== 0 || drop(i) > 0}
            data-away={openIndex === i}
            style={{ ...box, "--move": lift(i) ? -lift(i) : drop(i) } as CSSProperties}
            aria-hidden="true"
          >
            <svg viewBox={`0 ${TOP} ${W} ${H - TOP}`} className={styles.drawing}>
              <g transform={`translate(${dx} 0) rotate(${rot} ${W / 2} ${cy})`}>
                <g className={styles.back}>
                  {!phone && <image className="render-day" href={`/render/folder-${i}-back.webp`} {...RENDER_BOX} />}
                  {!phone && night && <image className="render-night" href={`/render/folder-${i}-back-night.webp`} {...RENDER_BOX} />}
                  <Panel d={backPath(i, backTop(i, step), bottom(i, step), phone)} colour={colour} className={phone ? undefined : "drawn-day"} />
                </g>
                {layout.map((s) => (
                  <g
                    key={s.k}
                    className={styles.sheet}
                    style={
                      {
                        "--rise": `${s.raisedTop - s.restTop}px`,
                        "--shift": `${s.shift}px`,
                        "--fan": `${s.fan}deg`,
                        // in: back sheet first, 40ms apart, as the folder opens; out: reverse
                        "--in": `${60 + s.k * 40}ms`,
                        "--out": `${(n - 1 - s.k) * 40}ms`,
                        transformOrigin: `${s.x + s.w / 2}px ${s.restTop + s.h}px`,
                      } as CSSProperties
                    }
                  >
                    <Sheet s={s} label={label} phone={phone} />
                  </g>
                ))}
                <g className={styles.back}>
                  {!phone && (
                    <>
                      <clipPath id={`tab-clip-${i}`}>
                        <path d={tabPath(i, true, step)} />
                      </clipPath>
                      <image className="render-day" href={`/render/folder-${i}-back.webp`} {...RENDER_BOX} clipPath={`url(#tab-clip-${i})`} />
                      {night && <image className="render-night" href={`/render/folder-${i}-back-night.webp`} {...RENDER_BOX} clipPath={`url(#tab-clip-${i})`} />}
                    </>
                  )}
                  <g className={phone ? undefined : "drawn-day"}>
                    <path d={tabPath(i, true, step)} style={{ fill: colour }} />
                    <path d={tabPath(i, true, step)} fill="url(#folder-paper)" />
                    <path d={tabPath(i, false, step)} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--edge-ink)" }} />
                  </g>
                  <text
                    x={tabX(i, phone) + TAB_W / 2}
                    y={backTop(i, step) - (phone ? 6 : 8)}
                    textAnchor="middle"
                    fontSize={phone ? TAB_LABEL_PHONE : 18}
                    style={{ fill: "var(--ink-fixed)", fontFamily: "var(--font-stamp)" }} /* test 29 Nov: typed tab labels, as the stamp */
                  >
                    {name}
                  </text>
                </g>
              </g>
            </svg>
            {/* The front flap, in its own layer so it can lean toward you in perspective on
                its bottom edge. Lower folders' flaps sit under the folders in front at rest. */}
            <div className={styles.nudge} style={{ translate: `calc(${dx} * var(--u)) 0`, rotate: `${rot}deg`, transformOrigin: `50% ${pct(cy)}` }}>
              <div className={styles.cover} style={{ transformOrigin: `50% ${pct(bottom(i, step))}` }}>
                <svg viewBox={`0 ${TOP} ${W} ${H - TOP}`} className={styles.drawing}>
                  {!phone && <image className="render-day" href={`/render/folder-${i}-cover.webp`} {...RENDER_BOX} />}
                  {!phone && night && <image className="render-night" href={`/render/folder-${i}-cover-night.webp`} {...RENDER_BOX} />}
                  <Panel d={`M0 ${-i * step}H${W}V${bottom(i, step)}H0Z`} colour={colour} className={phone ? undefined : "drawn-day"} />
                  {i === 0 && <FolderStamp upright={phone} />}
                </svg>
              </div>
            </div>
          </div>
        );
      })}

      {/* One real button per folder, shaped like its back panel; Projects on top */}
      {FOLDERS.map(({ name }, i) => (
        <button
          key={name}
          type="button"
          className={`${deskStyles.hit} ${styles.hit}`}
          aria-label={name}
          data-moved={lift(i) !== 0 || drop(i) > 0}
          data-folder-button={i}
          style={
            {
              "--move": lift(i) ? -lift(i) : drop(i),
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
            } as CSSProperties
          }
          onPointerEnter={(e) => e.pointerType !== "touch" && start(i, INTENT_DELAY)}
          onPointerLeave={() => stop(i)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && start(i, 0)}
          onBlur={() => stop(i)}
          onClick={() => {
            onOpen(i);
            clearTimeout(timer.current);
            setPeek(null);
          }}
        />
      ))}
    </>
  );
}

// A folder panel: fill colour, paper texture, ink outline
function Panel({ d, colour, className }: { d: string; colour: string; className?: string }) {
  return (
    <g className={className}>
      <path d={d} style={{ fill: colour }} />
      <path d={d} fill="url(#folder-paper)" />
      <path d={d} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ fill: "none", stroke: "var(--edge-ink)" }} />
    </g>
  );
}

// Rendered-images test (29 Nov): each folder's back panel and front flap, rendered in
// Blender over folder x -40 to 632, y -138 to 496 (scripts/render-objects-test.py)
const RENDER_BOX = { x: -40, y: -182, width: 672, height: 678 }; // FOLDER_REGION in scripts/render-objects-test.py
