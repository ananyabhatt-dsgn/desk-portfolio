"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { sceneOffsetX, sceneOffsetY, sceneUnit, uiUnit } from "@/lib/viewport";
import type { Artwork } from "./artworks";
import Cover from "./Cover";
import OpenSketchbook, { type SketchbookControls, type SketchbookPose } from "./OpenSketchbook";
import styles from "./SketchbookPreview.module.css";

// Where the stand-in closed book lies, in desk scene px (a guess: the room placement is
// the main chat's), and its size on the desk: A5 at 19.4 px per cm
const SPOT = { x: 1010, y: 560, rot: -8 };
const DESK_W = 14.8 * 19.4;

export default function SketchbookPreview({ artworks }: { artworks: Artwork[] }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [pose, setPose] = useState<SketchbookPose | null>(null);
  const controls = useRef<SketchbookControls | null>(null);

  const doOpen = useCallback(() => {
    const u = sceneUnit();
    const fit = Math.min(1, window.innerHeight / ((640 + 12.9 + 150) * uiUnit()));
    setPose({
      x: sceneOffsetX() + SPOT.x * u,
      y: sceneOffsetY() + SPOT.y * u,
      rot: SPOT.rot,
      scale: (DESK_W * u) / (451 * uiUnit() * fit),
    });
    setClosing(false);
    setOpen(true);
  }, []);
  const doClose = useCallback(() => setClosing(true), []);
  const closed = useCallback(() => {
    setOpen(false);
    setClosing(false);
  }, []);

  // For screenshots: window.sb.open(), .close(), .next(), .prev(), .hold(0.4)
  useEffect(() => {
    (window as unknown as { sb: object }).sb = {
      open: doOpen,
      close: doClose,
      next: () => controls.current?.next(),
      prev: () => controls.current?.prev(),
      hold: (p: number) => controls.current?.hold(p),
    };
  }, [doOpen, doClose]);

  return (
    <main className={styles.room}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`${styles.bg} render-day`} src="/render/bg.webp" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`${styles.bg} render-night`} src="/render/bg-night.webp" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`${styles.phone} render-day`} src="/render/bg-phone.webp" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`${styles.phone} render-night`} src="/render/bg-phone-night.webp" alt="" />
      <button
        type="button"
        className={styles.standin}
        aria-label="Sketchbook"
        onClick={doOpen}
        style={{ "--x": SPOT.x, "--y": SPOT.y, "--r": `${SPOT.rot}deg`, visibility: open ? "hidden" : "visible" } as CSSProperties}
      >
        <Cover />
      </button>
      {open && <OpenSketchbook artworks={artworks} from={pose} closing={closing} onClose={doClose} onClosed={closed} controls={controls} />}
    </main>
  );
}
