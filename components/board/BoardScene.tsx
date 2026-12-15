"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BOARD, BOARD_LAMP_SHADE, BOARD_LAMP_SHADE_PHONE, BOARD_PLACES, boardClusters, boardItems, pinPosition, sizeOf, stageTitles, type BoardItem } from "@/lib/board-layout";
import { BOARD_LAMP_SHAPE, BOARD_LAMP_SHAPE_PHONE } from "@/lib/board-lamp-shape";
import { switchTheme, useTheme } from "@/lib/useTheme";
import { isPhone, usePhone } from "@/lib/viewport";
import { useNightRenders } from "@/lib/useNightRenders";
import DeskObject from "../desk/DeskObject";
import PillButton from "../desk/PillButton";
import { Settings } from "../desk/ViewControls";
import deskStyles from "../desk/DeskScene.module.css";
import BoardEditor from "./BoardEditor";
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
  // The board editor (?edit=1, 15 Dec): Ananya drags the pieces and titles into place
  const [editing, setEditing] = useState(false);
  useEffect(() => setEditing(new URLSearchParams(window.location.search).has("edit")), []);
  const [places, setPlaces] = useState(BOARD_PLACES);
  const items = useMemo(() => boardItems(places), [places]);
  const titles = useMemo(() => stageTitles(places), [places]);
  const clusters = useMemo(() => boardClusters(items), [items]);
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
      !editing &&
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
  }, [active, zooming, editing]);

  // Esc or (on desktop) a scroll down goes back to the desk
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (zooming ? closeZoom() : onBack());
    let total = 0;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (isPhone() || zooming || editing) return; // on the phone scrolling pans the board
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
  }, [active, onBack, zooming, closeZoom, editing]);

  const { board, deskStrip } = BOARD;
  // the room's board view: the phone has its own, rendered from where its film ends
  const ph = phone ? "-phone" : "";
  const view: readonly [number, number, number, number] = phone ? ROOM_VIEW_PHONE : ROOM_VIEW;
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
          {/* Rendered board: since 3 Dec one room with the desk (scripts/render-room.py), lit
              by the window by day and the lamp at night, seen from where the look up film
              ends. Each layer drifts with the mouse like the drawn one it covers. */}
          {warm && (
            <>
              <img className={`${styles.rLayer} ${styles.rWall} render-day`} src={`/render/board-wall${ph}.webp`} style={place(...view)} alt="" aria-hidden="true" />
              <img className={`${styles.rLayer} ${styles.rDesk} render-day`} src={`/render/board-desk${ph}.webp`} style={place(...view)} alt="" aria-hidden="true" />
              <img className={`${styles.rLayer} ${styles.rBoard} render-day`} src={`/render/board-board${ph}.webp`} style={place(...view)} alt="" aria-hidden="true" />
              {night && (
                <>
                  <img className={`${styles.rLayer} ${styles.rWall} render-night`} src={`/render/board-wall${ph}-night.webp`} style={place(...view)} alt="" aria-hidden="true" />
                  <img className={`${styles.rLayer} ${styles.rDesk} render-night`} src={`/render/board-desk${ph}-night.webp`} style={place(...view)} alt="" aria-hidden="true" />
                  <img className={`${styles.rLayer} ${styles.rBoard} render-night`} src={`/render/board-board${ph}-night.webp`} style={place(...view)} alt="" aria-hidden="true" />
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

          {/* Stage titles: chalk in Ananya's handwriting (content/board/board.md). A title still
              TBD draws nothing, except a faint space in the board editor so it can be placed */}
          {titles.map((t) =>
            t.text || editing ? (
              <p
                key={t.id}
                className={`${styles.stageTitle} ${t.text ? "" : styles.blankTitle}`}
                data-stage-title={t.id}
                style={{ left: `calc(var(--ox, 0px) + ${t.x} * var(--u))`, top: `calc(${t.y} * var(--u))`, rotate: `${t.rotation}deg` }}
                aria-hidden={!t.text || undefined}
              >
                {t.text || "stage title"}
              </p>
            ) : null,
          )}

          {/* Groups in thread order; each lifts as one on hover and zooms on click. Only
              the first piece's button is in the tab order, so a group is one stop. */}
          {/* All the pieces share one layer of the board (under the light laid over them), so
              however many there are and whatever their stacking order, they stay lit */}
          <div className={styles.pieces}>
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
                      !phone &&
                      !editing && (
                        <button
                          type="button"
                          className={deskStyles.hit}
                          aria-label={k === 0 ? `Zoom in on ${titles.find((t) => t.id === cluster.id)?.text || `group ${c + 1} of ${clusters.length}`}` : undefined}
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
          </div>

          {/* the light falling on the pinned cards, laid over them */}
          {warm && (
            <>
              <img className={`${styles.rLayer} ${styles.rCards} render-day`} src={`/render/board-cards${ph}.webp`} style={place(...view)} alt="" aria-hidden="true" />
              {night && <img className={`${styles.rLayer} ${styles.rCards} render-night`} src={`/render/board-cards${ph}-night.webp`} style={place(...view)} alt="" aria-hidden="true" />}
            </>
          )}

          <ThreadAndPins items={items} />

          {editing && active && !phone && <BoardEditor items={items} titles={titles} places={places} onChange={setPlaces} place={place} />}

          <BoardLamp warm={warm} night={night} phone={phone} />
          <svg width="0" height="0" className={styles.defs} aria-hidden="true">
            <clipPath id="board-lamp-shape" clipPathUnits="objectBoundingBox">
              {/* shade, wire frame and foot, traced from the lamp's render (3 Dec) */}
              <path d={phone ? BOARD_LAMP_SHAPE_PHONE : BOARD_LAMP_SHAPE} />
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

// Black map pins on top of the cards. The red thread that ran pin to pin was dropped
// (9 Dec, Ananya)
function ThreadAndPins({ items }: { items: BoardItem[] }) {
  const pins = items.filter((i) => i.pin).map(pinPosition);
  return (
    <svg className={styles.thread} viewBox="0 0 1280 800" aria-hidden="true">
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

// The board view of the one room (3 Dec, scripts/render-room.py MODE=board): every rendered
// layer covers board x -416 to 1696, y -50 to 1077, the end of the look up film
const ROOM_VIEW = [-416, -50, 2112, 1127] as const;
const ROOM_VIEW_PHONE = [-40, 0, 1400, 990] as const; // the phone's whole pan

// Board lamp (lamp2): front view. The on photo (lined up with the off one, 2 Nov) fades in
// with the theme and the off one fades out, so only one lamp ever shows. Any
// visible part switches light and dark; the clickable shape follows the lamp's outline.
function BoardLamp({ warm, night, phone }: { warm: boolean; night: boolean; phone: boolean }) {
  const label = useTheme() === "dark" ? "Turn lamp off" : "Turn lamp on";
  return (
    <DeskObject
      at={BOARD.lamp}
      atMobile={BOARD.lampPhone}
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
            // the light burst starts at the shade
            const r = e.currentTarget.getBoundingClientRect();
            const lamp = phone ? BOARD.lampPhone : BOARD.lamp;
            const shade = phone ? BOARD_LAMP_SHADE_PHONE : BOARD_LAMP_SHADE;
            switchTheme({
              x: r.left + (r.width * (shade.x - lamp.x)) / lamp.w,
              y: r.top + (r.height * (shade.y - lamp.y)) / lamp.h,
            });
          }}
        />
      }
    >
      {/* the rendered lamp (30 Nov): one model with the desk's lamp, day and night */}
      {warm && (
        <>
          <img src={`/render/board-lamp${phone ? "-phone" : ""}.webp`} alt="" className={`${styles.lampRender} render-day`} />
          {night && <img src={`/render/board-lamp${phone ? "-phone" : ""}-night.webp`} alt="" className={`${styles.lampRender} render-night`} />}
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

