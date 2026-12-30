"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import DeskScene from "./desk/DeskScene";
import { isPhone, sceneOffsetX, sceneOffsetY, sceneUnit } from "@/lib/viewport";
import { prepareTheme } from "@/lib/useTheme";
import { arrived, piece, within } from "@/lib/onDemand";
import styles from "./Scenes.module.css";
import OpenNote from "./OpenNote";
import PhoneNote from "./PhoneNote";

// The two scenes, one spatial model (master doc Concept): look down at the desk, look up
// at the notice board. About me (or scrolling up) pans the camera up to the wall;
// back to my desk, Esc or scrolling down pans back (item 18). Only the scene in view can be
// reached; keyboard focus moves with the camera.
//
// The look itself (3 Dec, change list item 4): a short film of one Blender room, the camera
// tilting from the desk up to the board (and back), so things at different depths move past
// each other. It starts exactly on the desk and ends exactly on the board, which are stills
// of the same room: the film fades in over the live desk, plays, and fades out over the live
// board. Until a film has loaded (and with reduced motion) the scenes turn as before.

// The board, with its photos and the film up to it, is fetched when someone reaches for "about
// me" or scrolls up (30 Dec, optimisation), not with the desk
const BOARD = piece(() => import("./board/BoardScene").then((m) => m.default));
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type View = "desk" | "board";
type Dir = "up" | "down";

// What the film frames at its two ends (scripts/render-room.py): the desk in desk scene px,
// the board in board px. Desktop, then the phone.
const FRAME = {
  desk: { desk: [-464, -189, 2208, 1178], board: [-416, -50, 2112, 1127] },
  phone: { desk: [-130, 0, 650, 990], board: [0, 0, 650, 990] },
} as const;
const FADE = 0.15; // s: the film fades in over the scene it leaves, and out over the one it reaches

function filmSrc(dir: Dir) {
  const night = document.documentElement.dataset.theme === "dark" ? "-night" : "";
  return `/film/look-${dir}${isPhone() ? "-phone" : ""}${night}.mp4?v=60`; // e.g. look-up-phone-night.mp4; v: raise when the films change, so browsers fetch the new ones
}

// Where a film frame sits on screen at its desk end and its board end
function ends() {
  const phone = isPhone();
  const f = phone ? FRAME.phone : FRAME.desk;
  const u = sceneUnit();
  const [dx, dy, dw, dh] = f.desk;
  const desk = { x: sceneOffsetX() + dx * u, y: sceneOffsetY() + dy * u, w: dw * u, h: dh * u };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const ub = phone ? vh / 800 : Math.min(vw / 1280, vh / 880); // BoardScene.module.css --u
  const ox = phone ? 0 : (vw - 1280 * ub) / 2;
  const [bx, by, bw, bh] = f.board;
  // the phone's board pans sideways as it scrolls (BoardScene): start the film from the pan
  const pan = phone ? (document.querySelector<HTMLElement>("[data-board-scene]")?.scrollTop ?? 0) : 0;
  const board = { x: ox + bx * ub - pan, y: by * ub, w: bw * ub, h: bh * ub };
  return { desk, board };
}

// the site's --ease-look, cubic-bezier(0.6, 0, 0.3, 1): the film's camera moves along it
function easeLook(t: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const u = (lo + hi) / 2;
    const x = 3 * (1 - u) ** 2 * u * 0.6 + 3 * (1 - u) * u * u * 0.3 + u ** 3;
    if (x < t) lo = u;
    else hi = u;
  }
  const u = (lo + hi) / 2;
  return 3 * (1 - u) * u * u + u ** 3;
}

export default function Scenes() {
  const [view, setView] = useState<View>("desk");
  const [film, setFilm] = useState<Dir | null>(null);
  const [phase, setPhase] = useState<"a" | "b">("a"); // a: the scene left behind shows, b: the one reached
  const shown = useRef<View>("desk"); // the scene focus was last moved to
  const current = useRef<View>("desk");
  const holder = useRef<HTMLDivElement>(null);
  const ready = useRef<Record<string, HTMLVideoElement>>({}); // films loaded so far, by file

  // A film for this window and light, fetched once; resolves when it can play through
  const films = useRef<Record<string, Promise<void>>>({});
  const fetchFilm = useCallback((dir: Dir) => {
    if (still()) return Promise.resolve();
    const src = filmSrc(dir);
    return (films.current[src] ??= new Promise<void>((done) => {
      const v = document.createElement("video");
      v.className = styles.film;
      v.setAttribute("aria-hidden", "true");
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.src = src;
      v.addEventListener("canplaythrough", () => ((ready.current[src] = v), done()), { once: true });
      v.addEventListener("error", () => (delete films.current[src], done()), { once: true });
      v.load();
    }));
  }, []);

  // Someone is heading up: put the board in place, out of sight, and wait for its pictures
  const [boardIn, setBoardIn] = useState(false);
  const heading = useRef<Promise<void>>(undefined);
  const fetchBoard = useCallback(() => {
    void fetchFilm("up");
    return (heading.current ??= BOARD.load().then(
      async () => {
        setBoardIn(true);
        await new Promise((r) => setTimeout(r, 50));
        const now = document.documentElement.dataset.theme === "dark" ? "night" : "day";
        await within(3000, Promise.all([...document.querySelectorAll<HTMLImageElement>(`img[data-board-light].render-${now}`)].map((i) => i.decode().catch(() => {}))));
      },
      (e) => {
        heading.current = undefined; // no network: the next try starts again
        throw e;
      },
    ));
  }, [fetchFilm]);

  const go = useCallback((to: View) => {
    if (current.current === to) return;
    current.current = to;
    const dir: Dir = to === "board" ? "up" : "down";
    if (ready.current[filmSrc(dir)] && !still()) {
      setFilm(dir);
      setPhase("a");
    } else {
      setFilm(null);
    }
    setView(to);
  }, []);
  // Films that took too long once are not waited for again (a phone saving power or data may
  // never load one): the scenes turn instead, as with no film
  const slow = useRef(new Set<string>());
  const toBoard = useCallback(async () => {
    if (current.current === "board") return;
    const src = filmSrc("up");
    // usually here already, since the pointer got there first; never more than a short wait
    const film = slow.current.has(src) ? undefined : within(1500, fetchFilm("up"));
    if (!(await arrived(() => Promise.all([fetchBoard(), film])))) return;
    if (!ready.current[src]) slow.current.add(src);
    go("board");
  }, [go, fetchBoard, fetchFilm]);
  const boardSoon = useCallback(() => void fetchBoard().catch(() => {}), [fetchBoard]);
  const toDesk = useCallback(() => go("desk"), [go]);

  // The lamp answers its first press at once: when the desk has been quiet a moment, the few
  // pictures it shows in the other light are fetched too (not for visitors saving data)
  useEffect(() => {
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving) return;
    let t: ReturnType<typeof setTimeout>;
    const soon = () => (t = setTimeout(() => void prepareTheme({ few: true }), 3000));
    if (document.readyState === "complete") soon();
    else window.addEventListener("load", soon, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", soon);
    };
  }, []);

  // Once up at the board, fetch the way back down; and again if the lamp changes the light
  useEffect(() => {
    if (view !== "board") return;
    const load = () => void fetchFilm("down");
    load();
    const theme = new MutationObserver(load);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => theme.disconnect();
  }, [view, fetchFilm]);

  // Play the film: fade in over the scene left behind, swap the scenes underneath while it
  // covers them, fade out over the scene reached
  useEffect(() => {
    const v = film ? ready.current[filmSrc(film)] : undefined;
    if (!film || !v || !holder.current) return;
    // looking up, the phone's board comes into view at the start of its pan, where the film ends
    const boardScene = document.querySelector<HTMLElement>("[data-board-scene]");
    if (film === "up" && boardScene && boardScene.scrollTop) {
      boardScene.scrollTop = 0;
      boardScene.dispatchEvent(new Event("scroll"));
    }
    holder.current.replaceChildren(v);
    const { desk, board } = ends();
    const [from, to] = film === "up" ? [desk, board] : [board, desk];
    let raf = 0;
    let swapped = false;
    const place = () => {
      const t = v.duration ? Math.min(1, v.currentTime / v.duration) : 0;
      const p = easeLook(t);
      const r = {
        x: from.x + (to.x - from.x) * p,
        y: from.y + (to.y - from.y) * p,
        w: from.w + (to.w - from.w) * p,
        h: from.h + (to.h - from.h) * p,
      };
      // moved and sized by transform, which the graphics chip does on its own (30 Dec)
      v.style.transform = `translate(${r.x}px, ${r.y}px) scale(${r.w / from.w}, ${r.h / from.h})`;
      const left = v.duration ? v.duration - v.currentTime : 1;
      v.style.opacity = String(Math.min(1, v.currentTime / FADE, left / FADE));
      if (!swapped && v.currentTime >= FADE) {
        swapped = true;
        setPhase("b");
      }
      if (v.ended) {
        setFilm(null);
        return;
      }
      raf = requestAnimationFrame(place);
    };
    Object.assign(v.style, { left: "0", top: "0", width: `${from.w}px`, height: `${from.h}px`, transformOrigin: "0 0", willChange: "transform, opacity" });
    v.currentTime = 0;
    v.style.opacity = "0";
    place();
    v.play().then(
      () => (raf = requestAnimationFrame(place)),
      () => setFilm(null), // could not play: the scenes have already swapped
    );
    return () => {
      cancelAnimationFrame(raf);
      v.pause();
      v.remove();
    };
  }, [film]);

  useEffect(() => {
    // the scene reached can only take focus once the film has swapped the two
    if (shown.current === view || (film && phase === "a")) return;
    shown.current = view;
    const target =
      view === "board"
        ? document.querySelector<HTMLElement>("[data-board-scene]")
        : document.querySelector<HTMLElement>('[aria-label="About me"]');
    target?.focus({ preventScroll: true });
  }, [view, film, phase]);

  const BoardScene = boardIn ? BOARD.get() : undefined;
  return (
    <div className={styles.world} data-view={view} data-film={film ?? undefined} data-phase={film ? phase : undefined}>
      <div className={`${styles.scene} ${styles.desk}`} inert={view !== "desk"}>
        <DeskScene active={view === "desk"} onAboutMe={toBoard} onAboutIntent={boardSoon} />
      </div>
      <div className={`${styles.scene} ${styles.board}`} inert={view !== "board"}>
        {BoardScene && <BoardScene active={view === "board"} onBack={toDesk} />}
      </div>
      <div ref={holder} className={styles.filmHolder} />
      <PhoneNote />
      <OpenNote />
    </div>
  );
}
