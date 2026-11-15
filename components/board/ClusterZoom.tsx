"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { pinPosition, sizeOf, type Cluster } from "@/lib/board-layout";
import PillButton from "../desk/PillButton";
import { CloseButton } from "../desk/ViewControls";
import { BoardPiece } from "./BoardPieces";
import styles from "./ClusterZoom.module.css";

// Cluster zoom (master doc, Animation inventory; storyboard 12 and 13): a click on a group
// on the board brings it up close over the blurred board, flying from its place (0.45s).
// No label or counter. Arrows walk along the red thread, no loop: the first group has no
// previous arrow and the last none for next, where "back to my desk" (bottom centre, drawn
// by the board) is the way on. × top right, Esc or a click outside closes.
// Desktop only: the phone pans the board instead (decided 30 Oct).

// The zoomed group fits this area of the 1280 × 800 frame, clear of the arrows and pills
const FIT = { w: 1000, h: 560, maxScale: 2.4 };
const CLOSE_MS = 360;

function placement(cluster: Cluster) {
  const { box } = cluster;
  const scale = Math.min(FIT.maxScale, FIT.w / box.w, FIT.h / box.h);
  const left = 640 - (box.w * scale) / 2;
  const top = 390 - (box.h * scale) / 2;
  return { scale, left, top };
}

export default function ClusterZoom({
  clusters,
  index,
  onIndex,
  closing,
  onClose,
}: {
  clusters: Cluster[];
  index: number;
  onIndex: (i: number) => void;
  closing: boolean;
  onClose: () => void;
}) {
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [came, setCame] = useState<"next" | "previous" | null>(null); // which way the last step went
  const dialog = useRef<HTMLDivElement>(null);
  const cluster = clusters[index];
  const { scale, left, top } = placement(cluster);
  const prev = index > 0 ? () => (setCame("previous"), onIndex(index - 1)) : undefined;
  const next = index < clusters.length - 1 ? () => (setCame("next"), onIndex(index + 1)) : undefined;

  useEffect(() => {
    dialog.current?.focus({ preventScroll: true });
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setState((s) => (s === "start" ? "open" : s)));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  useEffect(() => {
    if (closing) setState("closing");
  }, [closing]);

  // ← and → walk the thread (Esc is the board's: it closes this first)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev?.();
      if (e.key === "ArrowRight") next?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const u = (n: number) => `calc(${n} * var(--u))`;
  // Flying in and out: from the group's place on the board, at board size
  const from = `translate(${u(cluster.box.x - left)}, ${u(cluster.box.y - top)}) scale(${1 / scale})`;

  return (
    <div className={styles.layer} data-state={state}>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={dialog} className={styles.view} role="dialog" aria-label={`Notice board, group ${index + 1} of ${clusters.length}`} tabIndex={-1}>
        <div
          key={cluster.id}
          className={styles.cluster}
          data-came={came ?? undefined}
          style={
            {
              left: u(left),
              top: u(top),
              width: u(cluster.box.w * scale),
              height: u(cluster.box.h * scale),
              "--zu": `calc(var(--u) * ${scale})`,
              "--from": from,
            } as CSSProperties
          }
        >
          {cluster.items.map((item) => {
            const { w, h } = sizeOf(item);
            return (
              <div
                key={item.id}
                className={styles.item}
                style={{
                  left: `calc(${item.x - cluster.box.x} * var(--u))`,
                  top: `calc(${item.y - cluster.box.y} * var(--u))`,
                  width: `calc(${w} * var(--u))`,
                  height: `calc(${h} * var(--u))`,
                  rotate: `${item.rotation}deg`,
                  zIndex: item.layer,
                }}
              >
                <BoardPiece item={item} />
              </div>
            );
          })}
          {/* The pins come along, so the group still reads as pinned to the board */}
          <svg className={styles.pins} viewBox={`${cluster.box.x} ${cluster.box.y} ${cluster.box.w} ${cluster.box.h}`} aria-hidden="true">
            {cluster.items
              .filter((i) => i.pin)
              .map((i) => {
                const p = pinPosition(i);
                return (
                  <g key={i.id} transform={`translate(${p.x} ${p.y})`}>
                    <ellipse cx={-2.5} cy={3.5} rx={10.5} ry={10} className={styles.pinShadow} />
                    <circle r={11.5} className={styles.pinHead} />
                    <ellipse cx={-3.6} cy={-4.2} rx={3.6} ry={2.4} transform="rotate(-30 -3.6 -4.2)" className={styles.pinShine} />
                  </g>
                );
              })}
          </svg>
        </div>
      </div>

      <CloseButton className={styles.controls} onClick={onClose} />
      {prev && (
        <div className={`${styles.controls} ${styles.side} ${styles.prev}`}>
          <PillButton label="previous" name="Previous group on the board" arrow="left" anchor="start" onClick={prev} />
        </div>
      )}
      {next && (
        <div className={`${styles.controls} ${styles.side} ${styles.next}`}>
          <PillButton label="next" name="Next group on the board" arrow="right" anchor="end" onClick={next} />
        </div>
      )}
    </div>
  );
}

export { CLOSE_MS as CLUSTER_CLOSE_MS };
