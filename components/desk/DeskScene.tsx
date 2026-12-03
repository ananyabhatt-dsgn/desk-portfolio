"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DESK, DESK_MOBILE, type Placement } from "@/lib/desk-layout";
import { useSettle } from "@/lib/useSettle";
import { isPhone } from "@/lib/viewport";
import AboutMeButton from "./AboutMeButton";
import CuttingMat from "./CuttingMat";
import DeskObject from "./DeskObject";
import FolderStack, { folderPose } from "./FolderStack";
import { EarphonesDrawn, HighlighterDrawn, IpodDrawn, LampTop } from "./Drawn";
import { useNightRenders } from "@/lib/useNightRenders";
import IdBadgeDesk from "./IdBadgeDesk";
import { ContactRows, IdCardBack } from "./IdCardFaces";
import IdCardSpread from "./IdCardSpread";
import { IpodButton, IpodScreen } from "./IpodScreen";
import LampButton from "./LampButton";
import MobileFolder from "./MobileFolder";
import OpenFolder, { type Pose } from "./OpenFolder";
import styles from "./DeskScene.module.css";

// The specs render covers -25..295 x -20..125 of their 270 x 100 box (scripts/render-objects-test.py)
const SPECS_IMG: React.CSSProperties = { position: "absolute", left: `${(-25 / 270) * 100}%`, top: "-20%", width: `${(320 / 270) * 100}%`, height: "145%", maxWidth: "none" };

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
// (atMobile), without the highlighters and earphones; a tap on a folder opens it as the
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
//   the three highlighters: turned nearly upright against the right edge, below the lamp;
//   the ID card badge: turned on its side, half off the left edge below "close folder",
//     its lanyard trailing off the top left.
// All of them stay clear of the open spread (x 116 to 1207 on the 1280 frame).
type Sweep = { turn: number; from: { x: number; y: number }; to: { x: number; y: number } };
const SWEEPS = {
  ipod: { turn: -24, from: { x: 71, y: 656.5 }, to: { x: 58, y: 730 } },
  highlighters: { turn: -40, from: { x: 1121, y: 433 }, to: { x: 1300, y: 560 } },
  idcard: { turn: -90, from: { x: 133.5, y: 174 }, to: { x: 0, y: 300 } },
} satisfies Record<string, Sweep>;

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

export default function DeskScene({ active, onAboutMe }: { active: boolean; onAboutMe: () => void }) {
  const [open, setOpen] = useState<{ i: number; pose: Pose; phone: boolean } | null>(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refocus = useRef<number | null>(null);
  const [card, setCard] = useState<"closed" | "open" | "closing">("closed");
  const settle = useSettle();
  const cardTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      clearTimeout(cardTimer.current);
    },
    [],
  );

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

  const openFolder = (i: number) => {
    if (open) return;
    setClosing(false);
    setOpen({ i, pose: folderPose(i), phone: isPhone() });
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
  const cardOpen = card !== "closed"; // the desk behind is out of reach

  // Scrolling up looks up at the notice board (only from the bare desk)
  useEffect(() => {
    if (!active || isOpen || cardOpen) return;
    let total = 0;
    let reset: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      total += e.deltaY;
      clearTimeout(reset);
      reset = setTimeout(() => (total = 0), 250);
      if (total < -60) onAboutMe();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      clearTimeout(reset);
      window.removeEventListener("wheel", onWheel);
    };
  }, [active, isOpen, cardOpen, onAboutMe]);
  const swept = isOpen && !closing && !open.phone;
  // Each group is pushed a moment after the last (highlighters, ID card, then the iPod)
  const sweep = (group: keyof typeof SWEEPS, p: Placement) => (swept ? sweptAside(p, SWEEPS[group]) : p);
  const sweepClass = (order: 1 | 2 | 3) => `${styles.sweepable} ${styles[`push${order}`]} ${swept ? styles.swept : ""}`;
  const night = useNightRenders();
  return (
    <main className={styles.desk}>
      {/* For screen readers: who this is, the same words as the stamp on the Projects
          folder, which is a picture to them (accessibility pass, 16 Nov) */}
      <h1 className="sr-only">Ananya Bhatt</h1>
      <p className="sr-only">Interaction &amp; Digital Product Designer, Dehradun</p>
      <div className={styles.wood} aria-hidden="true" />
      <div className={`${styles.wood} ${styles.woodNight}`} aria-hidden="true" />

      <div className={`${styles.mat} ${styles.desktopOnly}`}>
        <CuttingMat widthCm={60} heightCm={45} pxPerCm={19.4} labelEvery={1} />
      </div>
      <div className={`${styles.mat} ${styles.mobileOnly}`}>
        <CuttingMat widthCm={45} heightCm={60} pxPerCm={14.4} labelEvery={2} />
      </div>
      {/* Rendered-images test (29 Nov): by day, the wood, mat and highlighters come from
          one Blender render lit by one sun; the lamp is its own render with its shadow;
          the leaf light lies over the whole desk. At night the drawn desk shows again. */}
      <img className={`${styles.render} ${styles.desktopOnly}`} src="/render/bg.webp" alt="" aria-hidden="true" />
      {night && <img className={`${styles.render} ${styles.renderNight} ${styles.desktopOnly}`} src="/render/bg-night.webp" alt="" aria-hidden="true" />}
      {/* The phone desk's own renders (3 Dec), laid out as on the phone; lazy, so a big
          screen never fetches them */}
      <img className={`${styles.render} ${styles.renderPhone} ${styles.mobileOnly}`} src="/render/bg-phone.webp" alt="" aria-hidden="true" loading="lazy" />
      {night && <img className={`${styles.render} ${styles.renderPhone} ${styles.renderNight} ${styles.mobileOnly}`} src="/render/bg-phone-night.webp" alt="" aria-hidden="true" loading="lazy" />}
      <div className={styles.shade} aria-hidden="true" />
      <div className={`${styles.glow} ${styles.desktopOnly}`} aria-hidden="true" />
      <div className={`${styles.glowMobile} ${styles.mobileOnly}`} aria-hidden="true" />

      {/* Highlighters and earphones stay off the phone desk */}
      <DeskObject
        at={sweep("ipod", DESK.earphones)}
        elevation="soft"
        className={`${sweepClass(3)} ${styles.desktopOnly} ${styles.rendered}`}
        settle={settle.phase.ipod}
      >
        {/* lazy: never fetched on the phone, where it is hidden */}
        <img className="render-day" src="/render/earphones.webp" alt="" loading="lazy" style={{ position: "absolute", left: `${(-40 / 199) * 100}%`, top: `${(-30 / 477) * 100}%`, width: `${(280 / 199) * 100}%`, height: `${(530 / 477) * 100}%`, maxWidth: "none" }} />
        {night && <img className="render-night" src="/render/earphones-night.webp" alt="" loading="lazy" style={{ position: "absolute", left: `${(-40 / 199) * 100}%`, top: `${(-30 / 477) * 100}%`, width: `${(280 / 199) * 100}%`, height: `${(530 / 477) * 100}%`, maxWidth: "none" }} />}
        <EarphonesDrawn className="drawn-day" />
      </DeskObject>
      <DeskObject
        at={sweep("highlighters", DESK.hlY)}
        elevation="soft"
        className={`${sweepClass(1)} ${styles.desktopOnly}`}
        settle={settle.phase.highlighters}
      >
        <HighlighterDrawn className={styles.dayHidden} colour="#f3e48a" deep="#d9b92e" />
      </DeskObject>
      <DeskObject
        at={sweep("highlighters", DESK.hlP)}
        elevation="soft"
        className={`${sweepClass(1)} ${styles.desktopOnly}`}
        settle={settle.phase.highlighters}
      >
        <HighlighterDrawn className={styles.dayHidden} colour="#f3aebf" deep="#d9607e" />
      </DeskObject>
      <DeskObject
        at={sweep("highlighters", DESK.hlO)}
        elevation="soft"
        className={`${sweepClass(1)} ${styles.desktopOnly}`}
        settle={settle.phase.highlighters}
      >
        <HighlighterDrawn className={styles.dayHidden} colour="#f4b47c" deep="#e07a2c" />
      </DeskObject>

      {/* Ananya's specs (3 Dec): decorative, rendered by day and night, off the phone desk */}
      <DeskObject at={DESK.specs} elevation="soft" className={`${styles.desktopOnly} ${styles.rendered}`} settle={settle.phase.highlighters}>
        <img className="render-day" src="/render/specs.webp" alt="" loading="lazy" style={SPECS_IMG} />
        {night && <img className="render-night" src="/render/specs-night.webp" alt="" loading="lazy" style={SPECS_IMG} />}
      </DeskObject>

      {/* Soft focus toward the screen edges (30 Nov, after Ananya's Oryzo reference), like a
          camera lens. It blurs only what lies under it: the wood, the mat and the decorative
          earphones and highlighters. Everything you can use (folders, ID card, iPod, lamp,
          buttons) sits above it and stays sharp, so sharpness itself says what works. */}
      <div className={`${styles.softFocus} ${styles.desktopOnly}`} aria-hidden="true" />

      <DeskObject
        at={DESK.folders}
        atMobile={DESK_MOBILE.folders}
        elevation="lift"
        className={`${styles.stack} ${styles.rendered}`}
        inert={isOpen || cardOpen}
        settle={settle.phase.folders}
      >
        <div className={styles.stackUnits}>
          <FolderStack openIndex={open?.i ?? null} onOpen={openFolder} cuePeek={settle.peek} night={night} />
        </div>
      </DeskObject>
      <DeskObject
        at={sweep("idcard", DESK.idcard)}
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
            onClick={() => setCard("open")}
          />
        }
      >
        <IdBadgeDesk
          night={night}
          back={
            <div className={`${styles.cardBack} night-dim`} data-hit onClick={() => setCard("open")}>
              <IdCardBack />
              <ContactRows still />
            </div>
          }
        />
      </DeskObject>
      <DeskObject
        at={{ ...sweep("ipod", DESK.ipod), layer: isOpen ? 12 : DESK.ipod.layer }}
        atMobile={DESK_MOBILE.ipod}
        elevation="lift"
        className={`${sweepClass(3)} ${settle.ipodCue ? styles.cue : ""} ${styles.rendered}`}
        inert={cardOpen}
        settle={settle.phase.ipod}
        control={<IpodButton />}
      >
        <img className="render-day" src="/render/ipod.webp" alt="" style={{ position: "absolute", left: "-20%", top: `${(-20 / 213) * 100}%`, width: "140%", height: `${(253 / 213) * 100}%`, maxWidth: "none" }} />
        {night && <img className="render-night" src="/render/ipod-night.webp" alt="" style={{ position: "absolute", left: "-20%", top: `${(-20 / 213) * 100}%`, width: "140%", height: `${(253 / 213) * 100}%`, maxWidth: "none" }} />}
        <IpodDrawn className="drawn-day" />
        <IpodScreen />
      </DeskObject>
      <DeskObject
        at={{ ...DESK.lamp, layer: isOpen ? 12 : DESK.lamp.layer }}
        atMobile={DESK_MOBILE.lamp}
        elevation="lift"
        inert={cardOpen}
        settle={settle.phase.lamp}
        control={<LampButton />}
      >
        <LampTop className={styles.dayHidden} />
      </DeskObject>
      {/* The pill carries its own shadow and lift (PillButton.module.css) */}
      {/* About me steps away while a folder is open: a click on the desk already goes back */}
      <DeskObject
        at={DESK.about}
        atMobile={DESK_MOBILE.about}
        inert={isOpen || cardOpen}
        settle={settle.phase.about}
        className={swept ? styles.away : styles.here}
      >
        <AboutMeButton onClick={onAboutMe} cue={settle.aboutCue} />
      </DeskObject>

      <img className={`${styles.render} ${styles.renderLamp} ${styles.desktopOnly}`} src="/render/lamp.webp" alt="" aria-hidden="true" />
      {night && <img className={`${styles.render} ${styles.renderLamp} ${styles.renderNight} ${styles.desktopOnly}`} src="/render/lamp-night.webp" alt="" aria-hidden="true" />}
      <img className={`${styles.render} ${styles.renderPhone} ${styles.renderLamp} ${styles.mobileOnly}`} src="/render/lamp-phone.webp" alt="" aria-hidden="true" loading="lazy" />
      {night && <img className={`${styles.render} ${styles.renderPhone} ${styles.renderLamp} ${styles.renderNight} ${styles.mobileOnly}`} src="/render/lamp-phone-night.webp" alt="" aria-hidden="true" loading="lazy" />}
      {open &&
        (open.phone ? (
          <MobileFolder index={open.i} from={() => folderRect(open.i)} closing={closing} onClose={closeFolder} />
        ) : (
          <OpenFolder index={open.i} pose={open.pose} closing={closing} onClose={closeFolder} />
        ))}
      {card !== "closed" && <IdCardSpread closing={card === "closing"} onClose={closeCard} />}
    </main>
  );
}
