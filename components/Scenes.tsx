"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BoardScene from "./board/BoardScene";
import DeskScene from "./desk/DeskScene";
import styles from "./Scenes.module.css";

// The two scenes, one spatial model (master doc Concept): look down at the desk, look up
// at the notice board. About me (or scrolling up) pans the camera up to the wall;
// back to my desk, Esc or scrolling down pans back (0.8s, item 18). Only the scene in
// view can be reached; keyboard focus moves with the camera.

type View = "desk" | "board";

export default function Scenes() {
  const [view, setView] = useState<View>("desk");
  const shown = useRef<View>("desk"); // the scene focus was last moved to
  const toBoard = useCallback(() => setView("board"), []);
  const toDesk = useCallback(() => setView("desk"), []);

  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    const target =
      view === "board"
        ? document.querySelector<HTMLElement>("[data-board-scene]")
        : document.querySelector<HTMLElement>('[aria-label="About me"]');
    target?.focus({ preventScroll: true });
  }, [view]);

  return (
    <div className={styles.world} data-view={view}>
      <div className={`${styles.scene} ${styles.desk}`} inert={view !== "desk"}>
        <DeskScene active={view === "desk"} onAboutMe={toBoard} />
      </div>
      <div className={`${styles.scene} ${styles.board}`} inert={view !== "board"}>
        <BoardScene active={view === "board"} onBack={toDesk} />
      </div>
    </div>
  );
}
