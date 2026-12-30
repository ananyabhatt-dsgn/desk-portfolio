"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import Coil from "./Coil";
import Cover from "./Cover";
import styles from "./ClosedSketchbook.module.css";

// The closed sketchbook on the desk. Hover (or keyboard focus): the same small lift as the
// other objects, plus a corner of the cover peeling up at the top right, showing the white
// page under it (8 Dec; the top right because the bottom runs off a 1280 × 800 screen).
// Click opens it.
//
// Sizes are page px (× --u, set by whoever places it: the desk's scale). `face` is the
// book's picture: the room render, once the main chat has it, or the cover and spiral
// drawn in code until then. The peel is drawn in code over either.
export default function ClosedSketchbook({
  rot = 0,
  onOpen,
  onIntent,
  hidden,
  face,
  under,
  className = "",
  style,
  edit,
}: {
  rot?: number;
  onOpen: () => void;
  onIntent?: () => void; // the pointer, a finger or the keyboard is on it: fetch what it opens
  hidden?: boolean;
  face?: ReactNode;
  under?: ReactNode; // the render's spiral and shadow, past the cover's edge (9 Dec): not clipped, under the page
  className?: string;
  style?: CSSProperties;
  edit?: string; // its name in the desk's layout editor (9 Dec)
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`${styles.closed} ${className}`} data-edit={edit} style={{ ...style, visibility: hidden ? "hidden" : undefined }}>
      <div className={styles.lift}>
        <div className={styles.turn} style={{ transform: `rotate(${rot}deg)` }}>
          {under && <div className={styles.under} aria-hidden="true">{under}</div>}
          <div className={styles.sheet} aria-hidden="true" />
          <div className={styles.face} aria-hidden="true">
            {face ?? <Cover />}
          </div>
          {!face && <Coil left={false} id={`${id}-coil`} />}
          <div className={styles.flapWrap} aria-hidden="true">
            <div className={styles.flap} />
          </div>
          <button type="button" className={styles.hit} data-hit aria-label="Sketchbook" onClick={onOpen} onPointerEnter={onIntent} onFocus={onIntent} />
        </div>
      </div>
    </div>
  );
}
