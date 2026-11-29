"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BOARD, BOARD_ITEMS, BOARD_LAMP_SHADE, boardClusters, pinPosition, sizeOf } from "@/lib/board-layout";
import { switchTheme, useTheme } from "@/lib/useTheme";
import { isPhone, usePhone } from "@/lib/viewport";
import { useNightRenders } from "@/lib/useNightRenders";
import DeskObject from "../desk/DeskObject";
import PillButton from "../desk/PillButton";
import { Settings } from "../desk/ViewControls";
import deskStyles from "../desk/DeskScene.module.css";
import { BoardPiece } from "./BoardPieces";
import ClusterZoom, { CLUSTER_CLOSE_MS } from "./ClusterZoom";
import styles from "./BoardScene.module.css";

// The notice board (master doc, Notice board scene; items 18 to 20). Front view of the
// cubicle wall: a framed green felt board, the reusable pieces at their layout
// positions, black pins and the red thread, the board lamp standing on the desk's far
// edge, and "back to my desk". Esc, the pill or scrolling down goes back to the desk.
// Each group of pieces (a cluster) lifts on hover and a click zooms in on it
// (ClusterZoom); Esc then closes the zoom first.
//
// Phone (master doc Build notes, Mobile 5): the same landscape board at the phone's
// height (the 800px-tall scene fills it). Scrolling pans it sideways from the first stage
// to the last and the lamp, a slim bar at the top shows how far, and "back to my desk"
// stays pinned bottom left.

export default function BoardScene({ active, onBack }: { active: boolean; onBack: () => void }) {
  const scene = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const clusters = useMemo(() => boardClusters(), []);
  const [zoom, setZoom] = useState<{ i: number; closing: boolean } | null>(null);
  const zoomTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(zoomTimer.current), []);

  // The board's pictures (cloth, wall, frame wood, lamp) load only once the desk is up,
  // a moment after the page has loaded, or at once if the visitor heads up here first,
  // so they don't slow the desk down on a phone connection (speed check, 16 Nov)
  const [warm, setWarm] = useState(false);
  const night = useNightRenders();
  useEffect(() => {
    if (active) setWarm(true);
  }, [active]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const later = () => (timer = setTimeout(() => setWarm(true), 1500));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", later);
    };
  }, []);

  const closeZoom = useCallback(() => {
    setZoom((z) => (z && !z.closing ? { ...z, closing: true } : z));
    clearTimeout(zoomTimer.current);
    zoomTimer.current = setTimeout(() => {
      setZoom((z) => {
        // keyboard focus goes back to the group on the board
        if (z) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-cluster-hit="${z.i}"]`)?.focus({ preventScroll: true }));
        return null;
      });
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 150 : CLUSTER_CLOSE_MS);
  }, []);
  // "back to my desk" from the zoom: straight back, no fly home first
  const back = useCallback(() => {
    clearTimeout(zoomTimer.current);
    setZoom(null);
    onBack();
  }, [onBack]);
  const zooming = zoom !== null;

  // Phone: the vertical scroll moves the board sideways, one px for one px
  const onScroll = () => {
    const el = scene.current;
    if (!el || !world.current) return;
    world.current.style.transform = `translateX(${-el.scrollTop}px)`;
    const range = el.scrollHeight - el.clientHeight;
    bar.current?.style.setProperty("--progress", String(range > 0 ? el.scrollTop / range : 0));
  };

  // Depth with the mouse (29 Nov, from Ananya's Stitch test): on a laptop the board's
  // layers drift against the pointer by distance, the lamp and desk edge most, the board
  // and its pieces less, the wall least, so the wall feels like a real room. It settles
  // back to rest while a group is zoomed, on the desk, on touch screens and with reduced
  // motion. --mx and --my run from -1 to 1 (BoardScene.module.css sets each layer's share).
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const can =
      active &&
      !zooming &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const now = {
      x: parseFloat(el.style.getPropertyValue("--mx")) || 0,
      y: parseFloat(el.style.getPropertyValue("--my")) || 0,
    };
    let frame = 0;
    const step = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      const done = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001;
      if (done) Object.assign(now, target);
      el.style.setProperty("--mx", now.x.toFixed(4));
      el.style.setProperty("--my", now.y.toFixed(4));
      frame = done ? 0 : requestAnimationFrame(step);
    };
    const run = () => (frame ||= requestAnimationFrame(step));
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      run();
    };
    const onLeave = () => {
      target.x = target.y = 0;
      run();
    };
    if (can) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    } else run(); // ease back to rest
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [active, zooming]);

  // Esc or (on desktop) a scroll down goes back to the desk
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (zooming ? closeZoom() : onBack());
    let total = 0;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (isPhone() || zooming) return; // on the phone scrolling pans the board
      total += e.deltaY;
      clearTimeout(reset);
      reset = setTimeout(() => (total = 0), 250);
      if (total > 60) onBack();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      clearTimeout(reset);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [active, onBack, zooming, closeZoom]);

  const { board, deskStrip } = BOARD;
  const place = (x: number, y: number, w: number, h: number) => ({
    left: `calc(var(--ox, 0px) + ${x} * var(--u))`,
    top: `calc(${y} * var(--u))`,
    width: `calc(${w} * var(--u))`,
    height: `calc(${h} * var(--u))`,
  });

  return (
    <section ref={scene} className={styles.scene} aria-label="Notice board" tabIndex={-1} data-board-scene data-warm={warm || undefined} onScroll={onScroll}>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.stage}>
        <div ref={world} className={styles.world}>
          <div className={styles.wall} aria-hidden="true" />
          {/* Rendered board (30 Nov): the same room as the desk, lit by the window by day
              and the lamp at night (scripts/render-board-test.py). Each layer drifts with
              the mouse like the drawn one it covers. */}
          {warm && (
            <>
              <img className={`${styles.rLayer} ${styles.rWall} render-day`} src="/render/board-wall.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
              <img className={`${styles.rLayer} ${styles.rDesk} render-day`} src="/render/board-desk.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
              <img className={`${styles.rLayer} ${styles.rBoard} render-day`} src="/render/board-board.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
              {night && (
                <>
                  <img className={`${styles.rLayer} ${styles.rWall} render-night`} src="/render/board-wall-night.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
                  <img className={`${styles.rLayer} ${styles.rDesk} render-night`} src="/render/board-desk-night.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
                  <img className={`${styles.rLayer} ${styles.rBoard} render-night`} src="/render/board-board-night.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
                </>
              )}
            </>
          )}
          {/* The desk's far edge, carried down to the bottom of the screen so the lamp always
              stands on it, however tall the window */}
          <div
            className={styles.deskStrip}
            style={{
              ...place(0, deskStrip.y, 1280, deskStrip.h),
              left: "calc(-40 * var(--u))", // runs past the sides, as it drifts with the mouse
              width: "calc(100% + 80 * var(--u))",
              height: "auto",
              bottom: 0,
            }}
            aria-hidden="true"
          >
            <div className={styles.wood} />
            <div className={`${styles.wood} ${styles.woodNight}`} />
          </div>

          {/* The board: green suede felt over cork (Ananya's photo) in a mitred wooden frame
              matched to the chalkboard reference photo (2 Nov) */}
          <div className={styles.frame} style={place(board.x, board.y, board.w, board.h)} aria-hidden="true">
            <div className={styles.felt} style={{ inset: `calc(${board.frame} * var(--u))` }} />
            {(["top", "bottom", "left", "right"] as const).map((side) => (
              <div
                key={side}
                className={`${styles.length} ${styles[side]}`}
                style={{ "--f": `calc(${board.frame} * var(--u))` } as CSSProperties}
              />
            ))}
            <svg className={styles.moulding} viewBox={`0 0 ${board.w} ${board.h}`} preserveAspectRatio="none">
              {MOULDING.map(([d, cls], k) => (
                <rect
                  key={k}
                  x={d}
                  y={d}
                  width={board.w - 2 * d}
                  height={board.h - 2 * d}
                  className={styles[cls]}
                  vectorEffect={cls === "lip" ? undefined : "non-scaling-stroke"}
                />
              ))}
              {[
                [0, 0, board.frame, board.frame],
                [board.w, 0, board.w - board.frame, board.frame],
                [0, board.h, board.frame, board.h - board.frame],
                [board.w, board.h, board.w - board.frame, board.h - board.frame],
              ].map(([x1, y1, x2, y2], k) => (
                <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.mitre} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <div className={styles.night} />
          </div>

          {/* Dark theme: the lamp head casts a warm pool of light on the board */}
          <div
            className={styles.pool}
            style={place(BOARD_LAMP_SHADE.x - 620, BOARD_LAMP_SHADE.y - 300, 840, 840)}
            aria-hidden="true"
          />

          {/* Stage titles (STAGE_TITLES) stay blank: nothing is drawn until Ananya writes them */}

          {/* Groups in thread order; each lifts as one on hover and zooms on click. Only
              the first piece's button is in the tab order, so a group is one stop. */}
          {clusters.map((cluster, c) => (
            <div key={cluster.id} className={styles.cluster} data-zoomed={zoom?.i === c}>
              {cluster.items.map((item, k) => {
                const { w, h } = sizeOf(item);
                return (
                  <DeskObject
                    key={item.id}
                    at={{ x: item.x, y: item.y, w, h, rotation: item.rotation, layer: item.layer }}
                    elevation="soft"
                    className={`${styles.clusterItem} ${warm ? deskStyles.rendered : ""}`}
                    control={
                      !phone && (
                        <button
                          type="button"
                          className={deskStyles.hit}
                          aria-label={k === 0 ? `Zoom in on group ${c + 1} of ${clusters.length}` : undefined}
                          aria-hidden={k > 0 || undefined}
                          tabIndex={k === 0 ? 0 : -1}
                          data-tooltip="Zoom in"
                          data-hit
                          data-cluster-hit={k === 0 ? c : undefined}
                          onClick={() => setZoom({ i: c, closing: false })}
                        />
                      )
                    }
                  >
                    <BoardPiece item={item} />
                  </DeskObject>
                );
              })}
            </div>
          ))}

          {/* the light falling on the pinned cards, laid over them */}
          {warm && (
            <>
              <img className={`${styles.rLayer} ${styles.rCards} render-day`} src="/render/board-cards.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />
              {night && <img className={`${styles.rLayer} ${styles.rCards} render-night`} src="/render/board-cards-night.webp" style={place(-120, -60, 1520, 1060)} alt="" aria-hidden="true" />}
            </>
          )}

          <ThreadAndPins />

          <BoardLamp warm={warm} night={night} />
          <svg width="0" height="0" className={styles.defs} aria-hidden="true">
            <clipPath id="board-lamp-shape" clipPathUnits="objectBoundingBox">
              {/* shade, arm, base: traced from the 436 × 674 photo */}
              <path transform="scale(0.0022936 0.0014837)" d={LAMP_OUTLINE} />
            </clipPath>
          </svg>
        </div>

        {zoom && !phone && (
          <ClusterZoom clusters={clusters} index={zoom.i} onIndex={(i) => setZoom({ i, closing: false })} closing={zoom.closing} onClose={closeZoom} />
        )}

        <div ref={bar} className={styles.progress} aria-hidden="true">
          <span />
        </div>
        <DeskObject at={BOARD.back} atMobile={BOARD.backPhone}>
          <PillButton label="back to my desk" name="Back to my desk" arrow="down" anchorPhone="start" onClick={back} />
        </DeskObject>

        <Settings className={styles.settings} bulb={false} />
      </div>
    </section>
  );
}

// The red thread runs pin to pin, left to right, with a natural sag; black map pins on top
function ThreadAndPins() {
  const pins = BOARD_ITEMS.filter((i) => i.pin)
    .map(pinPosition)
    .sort((a, b) => a.x - b.x);
  const path = pins
    .map((p, k) => {
      if (k === 0) return `M${p.x} ${p.y}`;
      const a = pins[k - 1];
      const slack = 0.15 * Math.hypot(p.x - a.x, p.y - a.y) + 12; // dips below the lower pin
      const low = Math.max(a.y, p.y) + slack * 1.33;
      const dx = p.x - a.x;
      return `C${a.x + dx * 0.2} ${low} ${p.x - dx * 0.2} ${low} ${p.x} ${p.y}`;
    })
    .join("");
  return (
    <svg className={styles.thread} viewBox="0 0 1280 800" aria-hidden="true">
      <path d={path} className={styles.threadLine} />
      {pins.map((p, k) => (
        <g key={k} transform={`translate(${p.x} ${p.y})`}>
          <ellipse cx={-2.5} cy={3.5} rx={10.5} ry={10} className={styles.pinShadow} />
          <circle r={11.5} className={styles.pinHead} />
          <ellipse cx={-3.6} cy={-4.2} rx={3.6} ry={2.4} transform="rotate(-30 -3.6 -4.2)" className={styles.pinShine} />
        </g>
      ))}
    </svg>
  );
}

// Board lamp (lamp2): front view. The on photo (lined up with the off one, 2 Nov) fades in
// with the theme and the off one fades out, so only one lamp ever shows. Any
// visible part switches light and dark; the clickable shape follows the lamp's outline.
function BoardLamp({ warm, night }: { warm: boolean; night: boolean }) {
  const label = useTheme() === "dark" ? "Turn lamp off" : "Turn lamp on";
  return (
    <DeskObject
      at={BOARD.lamp}
      elevation="lift"
      className={`${styles.near} ${warm ? deskStyles.rendered : ""}`}
      control={
        <button
          type="button"
          className={`${deskStyles.hit} ${styles.lampHit}`}
          aria-label={label}
          data-tooltip="Turn lamp on"
          data-tooltip-dark="Turn lamp off"
          data-hit
          onClick={(e) => {
            // the shade opens at about 25%, 34% of the lamp photo
            const r = e.currentTarget.getBoundingClientRect();
            switchTheme({ x: r.left + r.width * 0.25, y: r.top + r.height * 0.34 });
          }}
        />
      }
    >
      {/* the rendered lamp (30 Nov): one model with the desk's lamp, day and night */}
      {warm && (
        <>
          <img src="/render/board-lamp.webp" alt="" className={`${styles.lampRender} render-day`} />
          {night && <img src="/render/board-lamp-night.webp" alt="" className={`${styles.lampRender} render-night`} />}
        </>
      )}
    </DeskObject>
  );
}

// The frame's moulding, as lines set in from the outer edge, in the proportions of the
// chalkboard reference photo: a broad outer band, a dark groove, a narrower raised lip
// catching the light, and a dark line where the frame meets the board. [inset, style]
const MOULDING: [number, "edgeLight" | "groove" | "lip" | "lipLight" | "innerShadow"][] = [
  [1, "edgeLight"],
  [30, "groove"],
  [38.5, "lip"],
  [32, "lipLight"],
  [47, "innerShadow"],
];

const LAMP_OUTLINE = [
  "M5 150L45 100L110 70L175 52L215 40L230 18L262 6L285 26L264 62L252 100L244 210L212 294L160 280L90 230L18 182Z",
  "M240 92L325 120L358 148L356 190L392 270L398 310L366 334L332 440L290 548L254 546L298 430L334 320L328 212L316 172L244 142Z",
  "M158 604L198 564L250 544L302 548L346 574L370 612L372 658L300 674L198 670L156 650Z",
].join("");
