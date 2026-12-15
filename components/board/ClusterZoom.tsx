"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { sizeOf, type BoardItem, type Cluster } from "@/lib/board-layout";
import PillButton from "../desk/PillButton";
import { CloseButton } from "../desk/ViewControls";
import { BoardPiece } from "./BoardPieces";
import styles from "./ClusterZoom.module.css";
import { WordsBar, WordsOverlay, type WordsDraft } from "./WordsEditor";

// The spread view (15 Dec, Ananya: "when you click on a specific cluster, all of them would
// pan out and spread like a grid on the screen"). On the board a pile's pieces overlap; a
// click lifts them off and deals them out side by side over the board, which goes far out
// of focus (15 Dec: so nothing behind competes with the photos), each flying
// from its place in the pile (0.45s, a little after the one before). Clips play there,
// silent, on a loop. No label or counter. The arrows step from pile to pile in story order
// (board.md), no loop: the first pile has no previous arrow and the last none for next,
// where "back to my desk" (bottom centre, drawn by the board) is the way on. × top right,
// Esc or a click outside closes.
// Phone (15 Dec, Ananya: yes, turn it on; the phone's zoom had been dropped 30 Oct): the same, as a column of two photos a row that scrolls, arrows at the bottom.

// The spread fills this area of the 1280 × 800 frame, clear of the arrows, × and pills
const FIT = { x: 110, y: 66, w: 1060, h: 650, maxScale: 2.2, gap: 30 };
const CLOSE_MS = 360;

const hash = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

type Spot = { item: BoardItem; cx: number; cy: number; w: number; h: number; rotation: number };

// Deal the pile out in rows, as big as fits: every column count is tried and the biggest wins
function spread(cluster: Cluster): { s: number; spots: Spot[] } {
  const sizes = cluster.items.map(sizeOf);
  const cw = Math.max(...sizes.map((z) => z.w));
  const ch = Math.max(...sizes.map((z) => z.h));
  const n = cluster.items.length;
  let best = { s: 0, cols: 1 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const s = Math.min(FIT.maxScale, FIT.w / (cols * cw + (cols - 1) * FIT.gap), FIT.h / (rows * ch + (rows - 1) * FIT.gap));
    if (s > best.s + 0.001) best = { s, cols };
  }
  const { s, cols } = best;
  const rows = Math.ceil(n / cols);
  const top = FIT.y + FIT.h / 2 - ((rows * ch + (rows - 1) * FIT.gap) * s) / 2;
  const spots = cluster.items.map((item, k) => {
    const row = Math.floor(k / cols);
    const inRow = Math.min(cols, n - row * cols);
    const left = FIT.x + FIT.w / 2 - ((inRow * cw + (inRow - 1) * FIT.gap) * s) / 2;
    const col = k - row * cols;
    return {
      item,
      cx: left + (col * (cw + FIT.gap) + cw / 2) * s,
      cy: top + (row * (ch + FIT.gap) + ch / 2) * s,
      w: sizes[k].w,
      h: sizes[k].h,
      rotation: ((hash(item.id) % 5) - 2) * 0.7, // dealt by hand, not ruled
    };
  });
  return { s, spots };
}

export default function ClusterZoom({
  clusters,
  index,
  onIndex,
  closing,
  onClose,
  phone = false,
  words,
}: {
  clusters: Cluster[];
  index: number;
  onIndex: (i: number) => void;
  closing: boolean;
  onClose: () => void;
  phone?: boolean;
  words?: { draft: WordsDraft; onDraft: (d: WordsDraft) => void }; // the words editor (?words=1)
}) {
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [came, setCame] = useState<"next" | "previous" | null>(null); // which way the last step went
  const dialog = useRef<HTMLDivElement>(null);
  const cluster = clusters[index];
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

  // ← and → step from pile to pile (Esc is the board's: it closes this first)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea")) return; // typing a title
      if (e.key === "ArrowLeft") prev?.();
      if (e.key === "ArrowRight") next?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // A new pile on the phone starts at the top
  useEffect(() => {
    if (phone) dialog.current?.scrollTo({ top: 0 });
  }, [index, phone]);

  const label = `Notice board, pile ${index + 1} of ${clusters.length}`;

  if (phone) {
    return createPortal(
      <div className={`${styles.layer} ${styles.phone}`} data-state={state}>
        <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
        <div ref={dialog} className={styles.phoneView} role="dialog" aria-label={label} tabIndex={-1} onClick={(e) => e.target === e.currentTarget && onClose()}>
          <div key={cluster.id} className={styles.phoneGrid} data-came={came ?? undefined}>
            {cluster.items.map((item, k) => {
              const { w, h } = sizeOf(item);
              const wide = w > 160; // a note takes the whole row
              return (
                <div
                  key={item.id}
                  className={styles.phoneItem}
                  data-wide={wide || undefined}
                  style={
                    {
                      aspectRatio: `${w} / ${h}`,
                      "--u": wide ? `calc((100vw - 32px) / ${w})` : `calc((100vw - 48px) / 2 / ${w})`,
                      rotate: `${((hash(item.id) % 5) - 2) * 0.7}deg`,
                      transitionDelay: `${Math.min(k, 8) * 30}ms`,
                    } as CSSProperties
                  }
                >
                  <BoardPiece item={item} live />
                </div>
              );
            })}
          </div>
        </div>
        <CloseButton className={`${styles.controls} ${styles.phoneClose}`} onClick={onClose} />
        <div className={`${styles.controls} ${styles.phoneArrows}`}>
          <div>{prev && <PillButton label="previous" name="Previous pile on the board" arrow="left" anchor="start" onClick={prev} />}</div>
          <div>{next && <PillButton label="next" name="Next pile on the board" arrow="right" anchor="end" onClick={next} />}</div>
        </div>
      </div>,
      document.body,
    );
  }

  const { s, spots } = spread(cluster);
  const u = (n: number) => `calc(${n} * var(--u))`;

  return (
    <div className={styles.layer} data-state={state}>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={dialog} className={styles.view} role="dialog" aria-label={label} tabIndex={-1}>
        <div key={cluster.id} className={styles.cluster} data-came={came ?? undefined}>
          {spots.map(({ item, cx, cy, w, h, rotation }, k) => {
            // Flying in and out: from its place in the pile, at board size
            const bx = item.x + w / 2;
            const by = item.y + h / 2;
            return (
              <div
                key={item.id}
                className={styles.item}
                style={
                  {
                    left: `calc(var(--ox, 0px) + ${cx - (w * s) / 2} * var(--u))`,
                    top: u(cy - (h * s) / 2),
                    width: u(w * s),
                    height: u(h * s),
                    zIndex: spots.length - k,
                    "--zu": `calc(var(--u) * ${s})`,
                    "--to": `rotate(${rotation}deg)`,
                    "--from": `translate(${u(bx - cx)}, ${u(by - cy)}) scale(${1 / s}) rotate(${item.rotation}deg)`,
                    "--delay": `${Math.min(k, 12) * 22}ms`,
                  } as CSSProperties
                }
              >
                <BoardPiece item={item} live />
                {words && <WordsOverlay item={item} draft={words.draft} onDraft={words.onDraft} />}
              </div>
            );
          })}
        </div>
      </div>

      {words && <WordsBar draft={words.draft} onDraft={words.onDraft} />}
      <CloseButton className={styles.controls} onClick={onClose} />
      {prev && (
        <div className={`${styles.controls} ${styles.side} ${styles.prev}`}>
          <PillButton label="previous" name="Previous pile on the board" arrow="left" anchor="start" onClick={prev} />
        </div>
      )}
      {next && (
        <div className={`${styles.controls} ${styles.side} ${styles.next}`}>
          <PillButton label="next" name="Next pile on the board" arrow="right" anchor="end" onClick={next} />
        </div>
      )}
    </div>
  );
}

export { CLOSE_MS as CLUSTER_CLOSE_MS };
