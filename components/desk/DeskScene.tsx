"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DESK, DESK_MOBILE, type Placement } from "@/lib/desk-layout";
import LAYOUT from "@/lib/layout.json";
import REST from "@/lib/rest.json";
import SLUGS from "@/lib/slugs.generated.json";
import { DayNight } from "@/components/Pics";
import { warm, warmHref, img } from "@/lib/img";
import { arrived, fetchOnce, piece, within } from "@/lib/onDemand";
import { useSettle } from "@/lib/useSettle";
import { isPhone } from "@/lib/viewport";
import AboutMeButton from "./AboutMeButton";
import CuttingMat from "./CuttingMat";
import DeskObject from "./DeskObject";
import FolderStack, { FOLDERS, folderPose } from "./FolderStack";
import type { FolderContent } from "./folderContent";
import { EarphonesDrawn, IpodDrawn, LampTop } from "./Drawn";
import IdBadgeDesk from "./IdBadgeDesk";
import { ContactRows, IdCardBack } from "./IdCardFaces";
import { IpodButton, IpodScreen } from "./IpodScreen";
import LampButton from "./LampButton";
import type { Pose } from "./OpenFolder";
import ClosedSketchbook from "@/components/sketchbook/ClosedSketchbook";
import type { SketchbookPose } from "@/components/sketchbook/OpenSketchbook";
import { sceneOffsetX, sceneOffsetY, sceneUnit, uiUnit } from "@/lib/viewport";
// Shared styles that the views below override: they must come first, so they load with the desk
import "./CaseStudyBody.module.css";
import "./ViewControls.module.css";
import styles from "./DeskScene.module.css";

// What opens from the desk comes only when someone goes for it (30 Dec, optimisation): its code,
// its words (app/data) and its pictures start on the first hover, touch or keyboard focus, and
// a click waits for whatever is still on its way (lib/onDemand.ts).
const OPEN_FOLDER = piece(() => import("./OpenFolder").then((m) => m.default));
const MOBILE_FOLDER = piece(() => import("./MobileFolder").then((m) => m.default));
const FOLDER_WORDS = FOLDERS.map(({ name }) => piece(() => import("./folderContent").then((m) => m.loadFolder(name))));
const ID_CARD = piece(() => import("./IdCardSpread").then((m) => m.default));
const SKETCHBOOK = piece(() => import("@/components/sketchbook/OpenSketchbook").then((m) => m.default));
const EDITOR = piece(() => import("./LayoutEditor").then((m) => m.default));

const lit = () => (document.documentElement.dataset.theme === "dark" ? "-night" : "");
const AWAY = ["badge-strap-away", "badge-case-away", "badge-sleeve-away"];

function fetchFolder(i: number, phone = isPhone()) {
  const t = lit();
  void document.fonts?.load(`500 20px ${getComputedStyle(document.documentElement).getPropertyValue("--font-fraunces") || "serif"}`).catch(() => {});
  if (phone) return Promise.all([MOBILE_FOLDER.load(), FOLDER_WORDS[i].load()]);
  void warmHref(`/render/spread-light${t}.webp`);
  return Promise.all([OPEN_FOLDER.load(), FOLDER_WORDS[i].load(), within(1200, warmHref(`/render/spread-folder-${i}${t}.webp`))]);
}
const fetchCard = () => {
  const t = lit();
  void warm(img(`/render/badge-hang-clip${t}.webp`, 160, "open"));
  return Promise.all([ID_CARD.load(), within(1200, warm(img(`/render/badge-hang-case${t}.webp`, 400, "open")))]);
};
const fetchSketchbook = () => Promise.all([SKETCHBOOK.load(), fetchOnce("/sketchbook/artworks.json")]);
const quietly = (p: Promise<unknown>) => void p.catch(() => {}); // a failed early fetch is tried again on the click

// The specs render covers -45..315 x -30..200 of their 270 x 112 box (scripts/render-objects-test.py)
// The MP3 player render covers -95..132 x -12..192 of its 119 x 179 box (its plug sticks out
// on the left); the earphones render is exactly their box
// PLAYER_REGION in scripts/render-objects-test.py: x -90 to 134.9, y -110 to 213.8 (4 Dec: taller at the top for the shadow)
const PLAYER_IMG: React.CSSProperties = { position: "absolute", left: `${(-90 / 94.9) * 100}%`, top: `${(-110 / 143.8) * 100}%`, width: `${(224.9 / 94.9) * 100}%`, height: `${(323.8 / 143.8) * 100}%`, maxWidth: "none" };
const IPOD_PX = DESK.ipod.w * (224.9 / 94.9); // the render is wider than the player, for its shadow
// Choice A (4 Dec): an object moved aside for an open folder has its own picture rendered
// where it lands ("<name>-away"), so its shadow falls the way the sun does there. The resting
// picture fades into it as the object settles, and back as it returns (.pic-rest, .pic-away in
// globals.css, keyed to .is-swept on the object). Desktop only: the phone never sweeps.
const PIC_WRAP: React.CSSProperties = { position: "absolute", inset: 0 };
function Pics({ name, px, style, phonePx, away }: { name: string; px: number; style: React.CSSProperties; phonePx?: number; away: boolean }) {
  return (
    <>
      <span className="pic-rest" style={PIC_WRAP}>
        {/* phonePx: the phone desk has its own render of it (16 Dec, change 34) */}
        <DayNight path={`/render/${name}.webp`} px={px} phone={phonePx ? { path: `/render/${name}-phone.webp`, px: phonePx } : undefined} style={style} />
      </span>
      {away && (
        <span className={`pic-away ${styles.desktopOnly}`} style={PIC_WRAP}>
          <DayNight path={`/render/${name}-away.webp`} px={px} style={style} />
        </span>
      )}
    </>
  );
}
const FILL_IMG: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none" };
const SB = LAYOUT.desk.sketchbook; // the closed sketchbook, lib/layout.json
const SPECS_IMG: React.CSSProperties = { position: "absolute", left: `${(-45 / 270) * 100}%`, top: `${(-30 / 112) * 100}%`, width: `${(360 / 270) * 100}%`, height: `${(230 / 112) * 100}%`, maxWidth: "none" };

// The desk: procedural wood with the cutting mat on top (master doc §1), and every
// desk object at its docs/layout-data.md position. The scene scales with the
// viewport width (1280px desktop frame, 390px mobile frame).
// Clickable objects lift with a hard offset shadow; decorative ones sit with a soft one.
//
// Clicking a folder opens it (OpenFolder). While it is open the iPod and earphones are
// swept aside, the iPod and lamp stay usable, and the rest of the desk is out of reach:
// a click on it, Esc or "close folder" closes the folder.
// The ID card badge peeks its back on hover and opens the big view on click (IdCardSpread).
// About me (or scrolling up) looks up at the notice board (Scenes).
//
// Phone (master doc Build notes, Mobile): the same objects in their phone places
// (atMobile), without the earphones; a tap on a folder opens it as the
// reading view (MobileFolder) instead of the open spread.
// On the first load of the session the objects settle onto the desk (lib/useSettle.ts).

const CLOSE_MS = 940;
const PHONE_CLOSE_MS = 560; // the folder shrinks back to the stack (0.48s)
const FADE_MS = 150; // reduced motion
const CARD_CLOSE_MS = 220;

// Clearing the desk for an open folder (master doc, Animation inventory and item 15;
// widened 2 Nov): everything the open folder would cover is pushed partly off the desk,
// as you would clear a real desk, and comes back when the folder closes. A group moves
// as one, turning around a point and landing somewhere new:
//   iPod and earphones (the cable stays attached): bottom left, the iPod tilted -14° with
//     its screen fully in view;
//   the ID card badge: turned on its side, half off the left edge below "close folder",
//     its lanyard trailing off the top left;
//   the lamp (4 Dec, Ananya): slid further into the top right corner, not turned, so its
//     rendered shadow still falls the way the sun does. Its picture moves with it (LAMP_AWAY).
// All of them stay clear of the open spread (x 116 to 1207 on the 1280 frame).
type Sweep = { turn: number; from: { x: number; y: number }; to: { x: number; y: number } };
const SWEEPS = LAYOUT.openFolder.sweeps satisfies Record<string, Sweep>; // lib/layout.json

function sweptAside(p: Placement, sweep: Sweep): Placement {
  const a = (sweep.turn * Math.PI) / 180;
  const dx = p.x + p.w / 2 - sweep.from.x;
  const dy = p.y + p.h / 2 - sweep.from.y;
  const cx = sweep.to.x + dx * Math.cos(a) - dy * Math.sin(a);
  const cy = sweep.to.y + dx * Math.sin(a) + dy * Math.cos(a);
  return { ...p, x: cx - p.w / 2, y: cy - p.h / 2, rotation: p.rotation + sweep.turn };
}

const folderRect = (i: number) => document.querySelector(`[data-folder-button="${i}"]`)?.getBoundingClientRect() ?? null;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The sketchbook's render (9 Dec, scripts/render-objects-test.py): its box plus 30 px each
// side (for the spiral and shadow), in the book's own unturned frame; the site turns it
const SB_IMG: React.CSSProperties = {
  position: "absolute",
  left: `${(-30 / SB.w) * 100}%`,
  top: `${(-30 / SB.h) * 100}%`,
  width: `${((SB.w + 60) / SB.w) * 100}%`,
  height: `${((SB.h + 60) / SB.h) * 100}%`,
  maxWidth: "none",
};
const sbRender = () => <DayNight path="/render/sketchbook.webp" px={SB.w + 60} style={SB_IMG} />;

// The desk at rest is the film's own landing frame (16 Dec, Ananya: landing from the board,
// nothing but the viewing angle may change). scripts/rest-pictures.mjs cuts it from the film's
// desk frame: the frame, with soft holes where an object can move, and a patch over each hole.
// It lies over every desk object, under "about me" and everything that opens; the pieces
// underneath show through a hole only while its object is hovered, focused or moving, and the
// whole frame steps aside while something is open or the desk is settling (DeskScene.module.css).
type Box = number[];
const boxStyle = ([x, y, w, h]: Box): React.CSSProperties => ({
  left: `calc(var(--ox, 0px) + ${x} * var(--u))`,
  top: `calc(var(--oy, 0px) + ${y} * var(--u))`,
  width: `calc(${w} * var(--u))`,
  height: `calc(${h} * var(--u))`,
});
function RestFrame({ phone, off, hide }: { phone: boolean; off: boolean; hide: string[] }) {
  const { frame, ...patches } = (phone ? REST.phone : REST.desk) as Record<string, Box>;
  const t = phone ? "-phone" : "";
  const view = phone ? "deskPhone" : "desk";
  return (
    <div className={`${styles.rest} ${off ? styles.restOff : ""} ${phone ? styles.mobileOnly : styles.desktopOnly}`} aria-hidden="true">
      <span className={styles.restPiece} style={boxStyle(frame)}>
        <DayNight path={`/render/rest${t}.webp`} px={frame[2]} view={view} first />
      </span>
      {Object.entries(patches).map(([name, box]) => (
        <span key={name} className={styles.restPiece} data-rest={name} data-hide={hide.includes(name) || undefined} style={boxStyle(box)}>
          <DayNight path={`/render/rest-${name}${t}.webp`} px={box[2]} view={view} first />
        </span>
      ))}
    </div>
  );
}

// A folder open on the big screen (16 Dec, change 34): the whole desk from the room with the
// iPod, earphones and ID card slid aside and the lamp in its corner, faded in once the folder
// has opened and everything has landed; gone the moment it starts to close
function RestOpen({ on }: { on: boolean }) {
  const frame = REST.desk.frame as Box;
  return (
    <div className={`${styles.rest} ${styles.restOpen} ${on ? styles.restOpenOn : ""} ${styles.desktopOnly}`} aria-hidden="true">
      <span className={styles.restPiece} style={boxStyle(frame)}>
        <DayNight path="/render/rest-open.webp" px={frame[2]} />
      </span>
    </div>
  );
}

// Which folder and page a case study's slug lives in, for direct links (29 Dec)
function findLinkedPage(slug: string | null) {
  if (!slug) return null;
  for (let i = 0; i < FOLDERS.length; i++) {
    const page = (SLUGS as Record<string, string[]>)[FOLDERS[i].name]?.indexOf(slug) ?? -1;
    if (page >= 0) return { i, page };
  }
  return null;
}

export default function DeskScene({ active, onAboutMe, onAboutIntent }: { active: boolean; onAboutMe: () => void; onAboutIntent: () => void }) {
  const [open, setOpen] = useState<{ i: number; pose: Pose; phone: boolean; content: FolderContent } | null>(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refocus = useRef<number | null>(null);
  const [card, setCard] = useState<"closed" | "open" | "closing">("closed");
  // The sketchbook (9 Dec, from the sketchbook chat): flies up from where it lies and opens
  const [sb, setSb] = useState<SketchbookPose | null>(null);
  const [sbClosing, setSbClosing] = useState(false);
  const openSketchbook = useCallback(async () => {
    if (!(await arrived(fetchSketchbook))) return;
    const u = sceneUnit();
    const fit = Math.min(1, window.innerHeight / ((640 + 12.9 + 150) * uiUnit()));
    setSbClosing(false);
    setSb({
      x: sceneOffsetX() + (SB.x + SB.w / 2) * u,
      y: sceneOffsetY() + (SB.y + SB.h / 2) * u,
      rot: SB.rotation,
      scale: (SB.w * u) / (451 * uiUnit() * fit),
    });
  }, []);
  const sbClosed = useCallback(() => {
    setSb(null);
    setSbClosing(false);
    // once the desk can be reached again
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-label="Sketchbook"]')?.focus({ preventScroll: true }));
  }, []);
  const settle = useSettle();
  const cardTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(cardTimer.current);
    },
    [],
  );

  const openCard = async () => {
    if (await arrived(fetchCard)) setCard("open");
  };
  const closeCard = useCallback(() => {
    clearTimeout(cardTimer.current);
    setCard("closing");
    cardTimer.current = setTimeout(() => setCard("closed"), reducedMotion() ? FADE_MS : CARD_CLOSE_MS);
  }, []);

  // Back on the desk, keyboard focus returns to the card
  const cardWasOpen = useRef(false);
  useEffect(() => {
    if (card === "closed" && cardWasOpen.current) {
      document.querySelector<HTMLElement>('[aria-label="Open ID card"]')?.focus({ preventScroll: true });
    }
    cardWasOpen.current = card !== "closed";
  }, [card]);

  // A direct link to a case study (29 Dec): /work/ims comes here as /?work=ims, and the desk
  // opens that folder straight to the page once the objects have landed
  const [start, setStart] = useState<{ page: number; read: boolean } | null>(null);
  const openFolder = async (i: number, at?: { page: number; read: boolean }) => {
    const phone = isPhone(); // asked once: the window may turn while the folder is on its way
    if (open || !(await arrived(() => fetchFolder(i, phone)))) return false;
    const content = FOLDER_WORDS[i].get();
    if (!content) return false;
    setClosing(false);
    setStart(at ?? null);
    setOpen({ i, pose: folderPose(i), phone, content });
    return true;
  };

  const closeFolder = useCallback(() => {
    if (!open || closing) return;
    setClosing(true);
    setOpen({ ...open, pose: folderPose(open.i) }); // lands back at rest in the stack
    timer.current = setTimeout(() => {
      // Hand keyboard focus back to the folder's tab if it was inside the folder
      const focus = document.activeElement;
      if (!focus || focus === document.body || focus.closest('[role="dialog"]')) refocus.current = open.i;
      setOpen(null);
      setClosing(false);
    }, reducedMotion() ? FADE_MS : open.phone ? PHONE_CLOSE_MS : CLOSE_MS);
  }, [open, closing]);

  useEffect(() => {
    if (open || refocus.current === null) return;
    document.querySelector<HTMLElement>(`[data-folder-button="${refocus.current}"]`)?.focus({ preventScroll: true });
    refocus.current = null;
  }, [open]);

  const isOpen = open !== null;
  const cardOpen = card !== "closed" || sb !== null; // the ID card or the sketchbook is open: the desk behind is out of reach

  // Scrolling up looks up at the notice board (only from the bare desk)
  useEffect(() => {
    if (!active || isOpen || cardOpen) return;
    let total = 0;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      total += e.deltaY;
      if (e.deltaY < 0) onAboutIntent();
      clearTimeout(reset);
      reset = setTimeout(() => (total = 0), 250);
      if (total < -60) onAboutMe();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      clearTimeout(reset);
      window.removeEventListener("wheel", onWheel);
    };
  }, [active, isOpen, cardOpen, onAboutMe, onAboutIntent]);
  const swept = isOpen && !closing && !open.phone;
  // Each group is pushed a moment after the last (ID card, then the iPod)
  const sweep = (group: keyof typeof SWEEPS, p: Placement) => (swept ? sweptAside(p, SWEEPS[group]) : p);
  const sweepClass = (order: 1 | 2 | 3) => `${styles.sweepable} ${styles[`push${order}`]} ${swept ? `${styles.swept} is-swept` : ""}`;
  // The moved-aside pictures (and the desk as it lies then) are fetched as someone goes for a
  // folder on the big screen, and shown once they are all in
  const [awayPics, setAwayPics] = useState(false);
  const goingFor = (i: number) => {
    quietly(fetchFolder(i));
    if (isPhone() || awayPics) return;
    const t = lit();
    void Promise.all([
      ...AWAY.map((n) => warmHref(`/render/${n}${t}.webp`)),
      warm(img(`/render/ipod-away${t}.webp`, IPOD_PX, "desk")),
      warm(img(`/render/earphones-away${t}.webp`, DESK.earphones.w, "desk")),
    ]).then(() => setAwayPics(true));
  };
  useEffect(() => {
    if (swept) setAwayPics(true);
  }, [swept]);
  // The layout editor, for Ananya to place things by hand: open the desk with ?edit=1
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("edit")) EDITOR.load().then(() => setEditing(true));
  }, []);
  // The objects are still landing (on the phone the specs never arrive, so their "pending" is not
  // waited for: before 31 Dec it was, and a phone's first visit never got the sharp resting desk)
  const landing =
    Object.entries(settle.phase).some(([g, v]) => v && !(g === "specs" && isPhone())) || settle.ipodCue || settle.peek;
  const linked = useRef<{ i: number; page: number } | null | undefined>(undefined);
  useEffect(() => {
    if (linked.current === undefined) linked.current = findLinkedPage(new URLSearchParams(window.location.search).get("work"));
    if (!linked.current) return;
    quietly(fetchFolder(linked.current.i)); // on its way while the objects land
    if (landing || !active) return;
    const t = setTimeout(async () => {
      if (!linked.current) return;
      const { i, page } = linked.current;
      linked.current = null;
      for (let go = 0; go < 2; go++) if (await openFolder(i, { page, read: true })) break; // a dropped connection gets a second try
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landing, active]);
  // The room's own picture stays on while the ID card or the sketchbook is open (only that
  // object's patch steps aside), and while the phone's folder grows; with a folder open on the big
  // screen the desk is the room's open picture (RestOpen) once everything has landed (change 34)
  const restOff = (isOpen && !open.phone) || editing || landing;
  const restHide = [
    ...(card !== "closed" ? ["idcard"] : []),
    ...(sb !== null ? ["sketchbook"] : []),
    ...(isOpen && open.phone ? ["folders"] : []),
  ];
  // The views that have arrived so far
  const OpenFolder = OPEN_FOLDER.get();
  const MobileFolder = MOBILE_FOLDER.get();
  const IdCardSpread = ID_CARD.get();
  const OpenSketchbook = SKETCHBOOK.get();
  const LayoutEditor = EDITOR.get();
  return (
    <main className={styles.desk} style={{ "--stack-k": DESK.folders.w / 592 } as React.CSSProperties}>
      {/* For screen readers: who this is, the same words as the stamp on the Projects
          folder, which is a picture to them (accessibility pass, 16 Nov) */}
      <h1 className="sr-only">Ananya Bhatt</h1>
      <p className="sr-only">Interaction &amp; Digital Product Designer, Dehradun</p>
      <div className={styles.wood} aria-hidden="true" />

      <div className={`${styles.mat} ${styles.desktopOnly}`}>
        <CuttingMat widthCm={60} heightCm={45} pxPerCm={19.4} labelEvery={1} />
      </div>
      <div className={`${styles.mat} ${styles.mobileOnly}`}>
        <CuttingMat widthCm={45} heightCm={60} pxPerCm={14.4} labelEvery={2} />
      </div>
      {/* Rendered-images test (29 Nov): by day, the wood and mat come from
          one Blender render lit by one sun; the lamp is its own render with its shadow;
          the leaf light lies over the whole desk. At night the drawn desk shows again. */}
      <DayNight path="/render/bg.webp" px={2080} first className={`${styles.render} ${styles.desktopOnly}`} />
      {/* The phone desk's own renders (3 Dec), laid out as on the phone */}
      <DayNight path="/render/bg-phone.webp" px={630} view="deskPhone" first className={`${styles.render} ${styles.renderPhone} ${styles.mobileOnly}`} />
      <div className={styles.shade} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.desktopOnly}`} aria-hidden="true" />
      <div className={`${styles.glowMobile} ${styles.mobileOnly}`} aria-hidden="true" />

      {/* The earphones stay off the phone desk. The highlighters left the desk on 3 Dec
          (Ananya), keeping their spot free for her sketchbook */}
      <DeskObject
        at={sweep("ipod", DESK.earphones)}
        edit="earphones"
        elevation="soft"
        className={`${sweepClass(3)} ${styles.desktopOnly} ${styles.rendered}`}
        settle={settle.phase.ipod}
      >
        {/* lazy: never fetched on the phone, where it is hidden */}
        <Pics name="earphones" px={DESK.earphones.w} style={FILL_IMG} away={awayPics} />
        <EarphonesDrawn className="drawn-day" />
      </DeskObject>
      {/* Ananya's specs (3 Dec): decorative, rendered by day and night, off the phone desk */}
      <DeskObject at={DESK.specs} edit="specs" elevation="soft" className={`${styles.desktopOnly} ${styles.rendered}`} settle={settle.phase.specs}>
        <DayNight path="/render/specs.webp" px={DESK.specs.w * (360 / 270)} style={SPECS_IMG} />
      </DeskObject>


      {/* Ananya's sketchbook (9 Dec), where the highlighters were; big screen only for now.
          The cover is drawn in code until the room render has the book. */}
      <div className={styles.desktopOnly} inert={isOpen || cardOpen}>
        <ClosedSketchbook
          className={styles.sketchbook}
          rot={SB.rotation}
          edit="sketchbook"
          face={sbRender()}
          under={sbRender()}
          onOpen={openSketchbook}
          onIntent={() => quietly(fetchSketchbook())}
          hidden={sb !== null}
          style={{ "--x": SB.x + SB.w / 2, "--y": SB.y + SB.h / 2, zIndex: SB.layer } as React.CSSProperties}
        />
      </div>
      <DeskObject
        at={DESK.folders}
        edit="folders"
        atMobile={DESK_MOBILE.folders}
        elevation="lift"
        className={`${styles.stack} ${styles.rendered}`}
        inert={isOpen || cardOpen}
        settle={settle.phase.folders}
      >
        <div className={styles.stackUnits}>
          <FolderStack openIndex={open?.i ?? null} onOpen={openFolder} onIntent={goingFor} cuePeek={settle.peek} />
        </div>
      </DeskObject>
      <DeskObject
        at={sweep("idcard", DESK.idcard)}
        edit="idcard"
        atMobile={DESK_MOBILE.idcard}
        elevation="lift"
        className={`${sweepClass(2)} ${styles.rendered}`}
        inert={isOpen || cardOpen}
        settle={settle.phase.idcard}
        control={
          <button
            type="button"
            className={styles.hit}
            aria-label="Open ID card"
            data-tooltip="Open ID card"
            data-hit
            onPointerEnter={() => quietly(fetchCard())}
            onFocus={() => quietly(fetchCard())}
            onClick={openCard}
          />
        }
      >
        <IdBadgeDesk
          away={awayPics}
          back={
            <div className={`${styles.cardBack} night-dim`} data-hit onClick={openCard}>
              <IdCardBack />
              <ContactRows still />
            </div>
          }
        />
      </DeskObject>
      <DeskObject
        at={{ ...sweep("ipod", DESK.ipod), layer: isOpen ? 12 : DESK.ipod.layer }}
        edit="ipod"
        atMobile={DESK_MOBILE.ipod}
        elevation="lift"
        className={`${sweepClass(3)} ${settle.ipodCue ? styles.cue : ""} ${styles.rendered}`}
        inert={cardOpen}
        settle={settle.phase.ipod}
        control={<IpodButton />}
      >
        <Pics name="ipod" px={IPOD_PX} style={PLAYER_IMG} phonePx={DESK_MOBILE.ipod.w * (224.9 / 94.9)} away={awayPics} />
        <IpodDrawn className="drawn-day" />
        <IpodScreen />
      </DeskObject>
      <DeskObject
        at={{ ...sweep("lamp", DESK.lamp), layer: isOpen ? 12 : DESK.lamp.layer }}
        edit="lamp"
        atMobile={DESK_MOBILE.lamp}
        elevation="lift"
        className={sweepClass(1)}
        inert={cardOpen}
        settle={settle.phase.lamp}
        control={<LampButton />}
      >
        <LampTop className={styles.dayHidden} />
      </DeskObject>
      <RestFrame phone={false} off={restOff} hide={restHide} />
      <RestFrame phone off={restOff} hide={restHide} />
      {awayPics && <RestOpen on={swept && !editing} />}
      {/* The pill carries its own shadow and lift (PillButton.module.css) */}
      {/* About me steps away while a folder or the sketchbook is open: a click on the desk already goes back */}
      <DeskObject
        at={DESK.about}
        edit="about"
        atMobile={DESK_MOBILE.about}
        inert={isOpen || cardOpen}
        settle={settle.phase.about}
        className={swept || sb !== null ? styles.away : styles.here} /* and while the sketchbook is open (9 Dec) */
      >
        <AboutMeButton onIntent={onAboutIntent} onClick={onAboutMe} cue={settle.aboutCue} />
      </DeskObject>

      <DayNight path="/render/lamp.webp" px={2080} edit="lamp" className={`${styles.render} ${styles.renderLamp} ${swept ? styles.lampAway : ""} ${styles.desktopOnly}`} />
      <DayNight path="/render/lamp-phone.webp" px={630} view="deskPhone" edit="lamp" className={`${styles.render} ${styles.renderPhone} ${styles.renderLamp} ${styles.mobileOnly}`} />
      {open && open.phone && MobileFolder && (
        <MobileFolder index={open.i} content={open.content} from={() => folderRect(open.i)} closing={closing} onClose={closeFolder} startPage={start?.page} />
      )}
      {open && !open.phone && OpenFolder && (
        <OpenFolder index={open.i} content={open.content} pose={open.pose} closing={closing} onClose={closeFolder} startPage={start?.page} startReading={start?.read} />
      )}
      {sb && OpenSketchbook && <OpenSketchbook from={sb} closing={sbClosing} onClose={() => setSbClosing(true)} onClosed={sbClosed} />}
      {card !== "closed" && IdCardSpread && <IdCardSpread closing={card === "closing"} onClose={closeCard} />}
      {editing && active && LayoutEditor && <LayoutEditor onBoard={onAboutMe} />}
    </main>
  );
}
