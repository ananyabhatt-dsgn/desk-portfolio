"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import PillButton from "@/components/desk/PillButton";
import { Settings } from "@/components/desk/ViewControls";
import { useNightRenders } from "@/lib/useNightRenders";
import { usePhone } from "@/lib/viewport";
import { artworkAlt, type Artwork } from "./artworks";
import Coil from "./Coil";
import Cover, { coverPicture } from "./Cover";
import { BOX, cssVar, durToken, easeToken, GAP, HINGE, PH, PW, SHIFT } from "./geometry";
import { drawLeaf, leafRect, type Colours, type LeafLook } from "./leaf";
import styles from "./OpenSketchbook.module.css";

// The open sketchbook (8 Dec). Click the closed book on the desk: it slides to the middle,
// the cover turns over the spiral and the book lies open on the first drawing. Each drawing
// fills a right-hand page; the left pages stay blank. Pages turn live in code (never a
// rendered film), so adding an artwork folder adds a page: click or drag a page, or use ← →,
// or swipe on the phone. Esc, "close sketchbook" or a click on the desk closes it.
//
// Pages are "leaves": leaf 0 is the cover, leaf n (1..N) carries artwork n on its front.
// `turned` leaves lie on the left; the right page shows the front of leaf `turned`.

export type SketchbookPose = { x: number; y: number; rot: number; scale: number }; // the closed book on the desk: screen px centre, degrees, size against the open book

export type SketchbookControls = {
  next: () => void;
  prev: () => void;
  hold: (p: number, dir?: 1 | -1) => void; // freeze a page mid turn, forward or back (for screenshots)
};

type Phase = "start" | "fly" | "opening" | "open" | "closing" | "flyback";
type Turn = { leaf: number; stack?: boolean; from: number; to: number; t0: number; dur: number; ease: (x: number) => number; dir?: 1 | -1 };

const PHONE_KEYS = ["ArrowRight", "ArrowLeft"];

export default function OpenSketchbook({
  artworks: given,
  from,
  closing,
  onClose,
  onClosed,
  controls,
}: {
  artworks?: Artwork[]; // the pages; fetched from /sketchbook/artworks.json when not given
  from?: SketchbookPose | null; // where it flies from and back to; fades in the middle without
  closing: boolean; // set by the parent once onClose has been called
  onClose: () => void;
  onClosed?: () => void;
  controls?: RefObject<SketchbookControls | null>;
}) {
  const [artworks, setArtworks] = useState<Artwork[]>(given ?? []);
  useEffect(() => {
    if (given) return;
    fetch("/sketchbook/artworks.json")
      .then((r) => r.json())
      .then((list: Artwork[]) => setArtworks(list))
      .catch(() => {});
  }, [given]);
  const n = artworks.length;

  const phone = usePhone();
  const night = useNightRenders();
  const uid = useId().replace(/:/g, "");
  const [phase, setPhase] = useState<Phase>("start");
  const [turned, setTurned] = useState(0);
  const [moving, setMoving] = useState<{ leaf: number; stack?: boolean } | null>(null);
  const [fit, setFit] = useState(1);

  const book = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const leafClip = useRef<SVGRectElement>(null);
  const turn = useRef<Turn | null>(null);
  const drag = useRef<{ id: number; x0: number; leaf: number; base: number; dir: 1 | -1; p: number; moved: boolean; v: number; last: number; lastT: number } | null>(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const coverPic = useRef<HTMLCanvasElement | null>(null);
  const state = useRef({ phase, turned, n, moving });
  state.current = { phase, turned, n, moving };
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Load the artworks near the open page for the canvas (9 Dec: 31 drawings, about 6 MB in
  // all, so only the two either side of the page are fetched, as the visitor turns)
  useEffect(() => {
    images.current = [];
  }, [artworks]);
  useEffect(() => {
    for (let i = turned - 3; i <= turned + 2; i++) {
      if (i < 0 || i >= artworks.length || images.current[i]) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = artworks[i].src;
      images.current[i] = img;
    }
  }, [artworks, turned]);
  useEffect(() => {
    coverPicture().then((c) => (coverPic.current = c));
  }, []);

  // Shrinks the book on screens too short (or narrow) for it at full size
  useLayoutEffect(() => {
    const measure = () => {
      if (window.matchMedia("(max-width: 767px), (orientation: portrait) and (max-width: 1199px)").matches) return setFit(1);
      const u = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
      setFit(Math.min(1, window.innerHeight / ((PH + SHIFT + 150) * u), window.innerWidth / ((2 * PW + GAP + 80) * u)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // The canvas: sized to its box, redrawn on every frame of a turn
  const colours = useRef<Colours | null>(null);
  const held = useRef<1 | -1>(1); // the preview page's frozen frames: which way they turn
  const draw = useCallback(() => {
    const c = canvas.current;
    const m = state.current.moving;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(c.offsetWidth * dpr);
    const h = Math.round(c.offsetHeight * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    if (!m) {
      ctx.clearRect(0, 0, c.width, c.height);
      leafClip.current?.setAttribute("width", "0");
      return;
    }
    colours.current ??= {
      paper: cssVar("--sb-paper"),
      shade: cssVar("--shadow-ink"),
      light: cssVar("--paper-bright"),
      edge: cssVar("--sb-paper-edge"),
    };
    const p = progress.current;
    const t = state.current.turned;
    const look: LeafLook =
      m.stack
        ? { front: coverPic.current, back: t <= 1 ? cssVar("--sb-cover") : colours.current.paper, stiff: true }
        : m.leaf === 0
          ? { front: coverPic.current, back: cssVar("--sb-cover"), stiff: true }
          : { front: images.current[m.leaf - 1]?.complete ? images.current[m.leaf - 1] : null, back: colours.current.paper, stiff: false };
    // which way it is going: a turn's own direction, or the way the finger set off
    const a = turn.current;
    const dir: 1 | -1 = a ? (a.dir ?? (a.to >= a.from ? 1 : -1)) : (drag.current?.dir ?? held.current);
    drawLeaf(ctx, c.width / BOX.w, p, look, colours.current, dir);
    const r = leafRect(p, look.stiff, dir);
    const clip = leafClip.current;
    if (clip) {
      clip.setAttribute("x", String(r.x));
      clip.setAttribute("y", String(r.y));
      clip.setAttribute("width", String(r.w));
      clip.setAttribute("height", String(r.h));
    }
  }, []);

  // Theme changes: read the colours again
  useEffect(() => {
    const o = new MutationObserver(() => {
      colours.current = null;
      draw();
    });
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(() => draw());
    if (canvas.current) ro.observe(canvas.current);
    return () => {
      o.disconnect();
      ro.disconnect();
    };
  }, [draw]);
  useLayoutEffect(() => draw(), [moving, draw]);

  // Runs a turn: leaf from progress `from` to `to` (0 lying right, 1 lying left)
  const run = useCallback(
    (t: Omit<Turn, "t0">, done: () => void) => {
      cancelAnimationFrame(frame.current);
      turn.current = { ...t, t0: performance.now() };
      setMoving({ leaf: t.leaf, stack: t.stack });
      progress.current = t.from;
      const step = (now: number) => {
        const a = turn.current;
        if (!a) return;
        const x = a.dur > 0 ? Math.min(1, (now - a.t0) / a.dur) : 1;
        progress.current = a.from + (a.to - a.from) * a.ease(x);
        draw();
        if (x < 1) frame.current = requestAnimationFrame(step);
        else {
          turn.current = null;
          progress.current = 0;
          setMoving(null);
          done();
        }
      };
      frame.current = requestAnimationFrame(step);
    },
    [draw],
  );
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Opening: one frame where the closed book lies, the flight to the middle, the cover turn
  useEffect(() => {
    book.current?.focus({ preventScroll: true });
    if (reduce()) {
      setTurned(1);
      const id = requestAnimationFrame(() => setPhase("open"));
      return () => cancelAnimationFrame(id);
    }
    let timer = 0;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        setPhase("fly");
        timer = window.setTimeout(() => {
          setPhase("opening");
          run({ leaf: 0, from: 0, to: 1, dur: durToken("--dur-open-b"), ease: easeToken("--ease-open-b") }, () => {
            setTurned(1);
            setPhase("open");
          });
        }, durToken("--dur-open-a"));
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      clearTimeout(timer);
    };
  }, [run]);

  // Closing: the left side (cover and turned pages) turns back as one, then the book flies home
  useEffect(() => {
    if (!closing) return;
    cancelAnimationFrame(frame.current);
    turn.current = null;
    drag.current = null;
    if (reduce()) {
      setPhase("flyback");
      const id = window.setTimeout(() => onClosed?.(), 150);
      return () => clearTimeout(id);
    }
    let timer = 0;
    setPhase("closing");
    const t = state.current.turned;
    const home = () => {
      setTurned(0);
      setPhase("flyback");
      timer = window.setTimeout(() => onClosed?.(), durToken("--dur-close-a"));
    };
    if (t === 0) home();
    else run({ leaf: 0, stack: true, from: 1, to: 0, dur: durToken("--dur-close-b"), ease: easeToken("--ease-close-b") }, home);
    return () => clearTimeout(timer);
  }, [closing, run, onClosed]);

  // Next and previous page
  const go = useCallback(
    (dir: 1 | -1, from?: number, dur?: number) => {
      const s = state.current;
      if (s.phase !== "open" || turn.current) return;
      const leaf = dir > 0 ? s.turned : s.turned - 1;
      if (dir > 0 && s.turned >= s.n) return;
      if (dir < 0 && s.turned <= 1) return;
      const after = () => setTurned(s.turned + dir);
      if (reduce()) return after();
      const start = from ?? (dir > 0 ? 0 : 1);
      const end = dir > 0 ? 1 : 0;
      const full = durToken("--dur-page-turn");
      run({ leaf, from: start, to: end, dur: dur ?? full * Math.max(0.35, Math.abs(end - start)), ease: from === undefined ? easeToken("--ease-page-turn") : (x) => 1 - (1 - x) ** 2 }, after);
    },
    [run],
  );

  // For the preview page's screenshots
  useEffect(() => {
    if (!controls) return;
    controls.current = {
      next: () => go(1),
      prev: () => go(-1),
      hold: (p: number, dir: 1 | -1 = 1) => {
        const s = state.current;
        if (dir > 0 ? s.turned >= s.n : s.turned <= 1) return;
        cancelAnimationFrame(frame.current);
        turn.current = null;
        held.current = dir;
        progress.current = p;
        setMoving({ leaf: dir > 0 ? s.turned : s.turned - 1 });
        requestAnimationFrame(() => draw());
      },
    };
  }, [controls, go, draw]);

  // Keys: ← → turn, Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (PHONE_KEYS.includes(e.key)) {
        e.preventDefault();
        go(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Pointer: a click turns, a drag turns with the finger (the page's free edge follows it)
  const toBook = (clientX: number) => {
    const r = canvas.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * BOX.w + BOX.x - HINGE; // page px from the spiral
  };
  const edgeP = (x: number) => Math.acos(Math.max(-1, Math.min(1, x / PW))) / Math.PI;
  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current;
    if (s.phase !== "open" || turn.current || e.button !== 0) return;
    const x = toBook(e.clientX);
    const dir = x > 0 ? 1 : -1;
    const leaf = dir > 0 ? s.turned : s.turned - 1;
    drag.current = { id: e.pointerId, x0: e.clientX, leaf, base: edgeP(x), dir, p: dir > 0 ? 0 : 1, moved: false, v: 0, last: x, lastT: e.timeStamp };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const s = state.current;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x0) < 6) return;
      if ((d.dir > 0 && s.turned >= s.n) || (d.dir < 0 && s.turned <= 1) || reduce()) return;
      d.moved = true;
      setMoving({ leaf: d.leaf });
    }
    const x = toBook(e.clientX);
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = 0.8 * d.v + 0.2 * ((x - d.last) / dt);
    d.last = x;
    d.lastT = e.timeStamp;
    const p = (d.dir > 0 ? 0 : 1) + edgeP(x) - d.base;
    d.p = Math.max(0, Math.min(1, p));
    progress.current = d.p;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(draw);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return go(d.dir);
    // let go: it falls the way it was going, or flicked
    const fling = d.v < -0.25 ? 1 : d.v > 0.25 ? 0 : d.p > 0.5 ? 1 : 0;
    const full = durToken("--dur-page-turn");
    const s = state.current;
    const ease = (x: number) => 1 - (1 - x) ** 2;
    const dur = full * Math.max(0.25, Math.abs(fling - d.p));
    const done = d.dir > 0 ? fling === 1 : fling === 0;
    run({ leaf: d.leaf, from: d.p, to: fling, dur, ease, dir: d.dir }, () => done && setTurned(s.turned + d.dir));
  };

  // What lies still on each side (the turning leaf is drawn on the canvas)
  const under = moving && !moving.stack ? { right: moving.leaf + 1, left: moving.leaf - 1 } : { right: turned, left: turned - 1 };
  if (moving?.stack) under.left = -1;
  if (phase === "opening") under.right = 1;
  const rightArt = under.right >= 1 && under.right <= n ? artworks[under.right - 1] : null;
  const leftPage = phase === "start" || phase === "fly" || phase === "flyback" ? -1 : under.left;
  const shut = phase !== "open";

  const vars = {
    "--fit": fit,
    "--from": from ? `translate(${from.x}px, ${from.y}px) rotate(${from.rot}deg) scale(${from.scale})` : undefined,
  } as CSSProperties;

  return (
    <>
      <div className={styles.catcher} onClick={onClose} aria-hidden="true" />
      <Settings className={styles.settings} data-state={phase === "open" ? "open" : "shut"} />

      <div className={styles.layer} data-state={phase} data-from={from ? "desk" : "none"} data-phone={phone || undefined} style={vars}>
        <div className={styles.pos}>
          <div className={styles.slide}>
            <div className={styles.closeSpot} inert={shut}>
              <PillButton label="close sketchbook" name="Close sketchbook" arrow="left" anchor="start" onClick={onClose} />
            </div>
            <div ref={book} className={styles.book} role="dialog" aria-label="Sketchbook" tabIndex={-1} data-moving={moving ? "" : undefined}>
              {/* The pages under the top ones: their edges show a little (fixed thickness) */}
              <div className={styles.under} data-side="right" data-last={turned >= n || undefined} aria-hidden="true" />
              {leftPage >= 0 && <div className={styles.under} data-side="left" data-first={leftPage === 0 || undefined} aria-hidden="true" />}

              {/* Left: the inside of the cover, then the backs of the pages (blank) */}
              {leftPage >= 0 && <div className={styles.page} data-side="left" data-face={leftPage === 0 ? "cover" : "paper"} aria-hidden="true" />}

              {/* Right: the cover while shut, then a drawing filling the page */}
              <div className={styles.page} data-side="right" data-face={under.right === 0 ? "cover" : rightArt ? "art" : "back"}>
                {under.right === 0 && <Cover />}
                {rightArt && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={rightArt.slug} className={styles.art} src={rightArt.src} alt={artworkAlt(rightArt)} draggable={false} />
                )}
              </div>

              {/* Under the pointer, the corner of the page it would turn lifts a little */}
              <div className={styles.cornerWrap} data-side="right" aria-hidden="true">
                <div className={styles.corner} />
              </div>
              {leftPage >= 1 && (
                <div className={styles.cornerWrap} data-side="left" aria-hidden="true">
                  <div className={styles.corner} />
                </div>
              )}

              <canvas
                ref={canvas}
                className={styles.canvas}
                style={{ left: `calc(${BOX.x} * var(--u))`, top: `calc(${BOX.y} * var(--u))`, width: `calc(${BOX.w} * var(--u))`, height: `calc(${BOX.h} * var(--u))` }}
                aria-hidden="true"
              />
              <Coil left={leftPage >= 0} id={`${uid}-coil`} />

              {/* The light where the book lies open: the window by day, the lamp at night,
                  rendered in Blender (the open folder's light) and multiplied over the
                  pages only */}
              <svg
                className={styles.light}
                viewBox={`${HINGE - 524} -20 1096.6 680`}
                style={{ left: `calc(${HINGE - 524} * var(--u))`, top: `calc(-20 * var(--u))` }}
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={`${uid}-light`}>
                    <rect x={-GAP - PW} y={-SHIFT} width={PW} height={PH} />
                    <rect x={0} y={0} width={PW} height={PH} />
                    <rect ref={leafClip} x={0} y={0} width={0} height={PH} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#${uid}-light)`}>
                  <image className="render-day" href="/render/spread-light.webp" x={HINGE - 524} y={-20} width={1096.6} height={680} preserveAspectRatio="none" />
                  {night && (
                    <image className="render-night" href="/render/spread-light-night.webp" x={HINGE - 524} y={-20} width={1096.6} height={680} preserveAspectRatio="none" />
                  )}
                </g>
              </svg>

              {/* Where to click or drag: the left page goes back, the right page forward */}
              <div
                className={styles.hit}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                inert={shut}
              >
                <button type="button" className={styles.hitLeft} aria-label="Previous page" disabled={turned <= 1} onClick={(e) => e.detail === 0 && go(-1)} />
                <button type="button" className={styles.hitRight} aria-label="Next page" disabled={turned >= n} onClick={(e) => e.detail === 0 && go(1)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
