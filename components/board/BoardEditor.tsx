"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { sizeOf, type BoardItem, type BoardPlaces, type StageTitle } from "@/lib/board-layout";
import { sceneUnit } from "@/lib/viewport";
import { switchTheme } from "@/lib/useTheme";
import styles from "../desk/LayoutEditor.module.css";
import own from "./BoardEditor.module.css";

// The board editor (15 Dec, Ananya: "i need to upload pictures, make titles for each"). Open
// the site with ?edit=1 and look up. Every piece and every chalk title gets a box: drag to
// move, the round handle turns it (within 5°, the board's rule), arrow keys nudge (Shift for
// 10), [ and ] turn. "Bring to front" and "Send back" change which piece lies on top.
// The board shows the moves at once; "Save" writes the places into the one layout file
// (lib/layout.json, board section), so they are the site's from then on. The rendered
// shadows under the cards follow once the board is rendered again.
// The words and photos themselves live in content/board/board.md (Claude adds them).

const MAX_TURN = 5;
const clampTurn = (r: number) => Math.max(-MAX_TURN, Math.min(MAX_TURN, Math.round(r)));

type Target = { kind: "piece" | "title"; id: string };
const key = (t: Target) => `${t.kind}:${t.id}`;

export default function BoardEditor({
  items,
  titles,
  places,
  onChange,
  place,
}: {
  items: BoardItem[];
  titles: StageTitle[];
  places: BoardPlaces;
  onChange: (next: BoardPlaces) => void;
  place: (x: number, y: number, w: number, h: number) => CSSProperties;
}) {
  const [sel, setSel] = useState<Target | null>(null);
  const [history, setHistory] = useState<BoardPlaces[]>([]);
  const [saved, setSaved] = useState(places);
  const [note, setNote] = useState("");
  const [folded, setFolded] = useState(false);
  const [titleSize, setTitleSize] = useState<Record<string, { w: number; h: number }>>({});
  const drag = useRef<null | { mode: "move" | "turn"; t: Target; x: number; y: number; start: { x: number; y: number; rotation: number }; cx: number; cy: number; a0: number; u: number }>(null);
  const dirty = JSON.stringify(saved) !== JSON.stringify(places);

  // The chalk titles' size, measured where the board drew them
  useEffect(() => {
    const u = sceneUnit();
    const out: Record<string, { w: number; h: number }> = {};
    for (const t of titles) {
      const el = document.querySelector<HTMLElement>(`[data-stage-title="${t.id}"]`);
      out[t.id] = el && el.offsetWidth ? { w: el.offsetWidth / u, h: el.offsetHeight / u } : { w: 220, h: 50 };
    }
    setTitleSize(out);
  }, [titles]);

  const get = (t: Target) => (t.kind === "piece" ? places.pieces[t.id] : places.titles[t.id]);
  const set = (t: Target, patch: Partial<{ x: number; y: number; rotation: number; layer: number }>, remember = true) => {
    if (remember) setHistory((h) => [...h.slice(-80), places]);
    if (t.kind === "piece") onChange({ ...places, pieces: { ...places.pieces, [t.id]: { ...places.pieces[t.id], ...patch } } });
    else onChange({ ...places, titles: { ...places.titles, [t.id]: { ...places.titles[t.id], ...patch } } });
  };
  const undo = () => {
    if (!history.length) return;
    onChange(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };
  const layers = Object.values(places.pieces).map((p) => p.layer);
  const toFront = (t: Target) => set(t, { layer: Math.max(...layers) + 1 });
  const toBack = (t: Target) => set(t, { layer: Math.max(2, Math.min(...layers) - 1) });

  // Keys: arrows nudge, [ and ] turn, Esc lets go; Cmd/Ctrl+Z undoes
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key === "z") {
        ev.preventDefault();
        undo();
        return;
      }
      if (ev.key === "Escape") {
        ev.stopImmediatePropagation(); // lets go instead of leaving the board
        setSel(null);
        return;
      }
      if (!sel) return;
      const p = get(sel);
      if (!p) return;
      const step = ev.shiftKey ? 10 : 1;
      const moves: Record<string, Partial<{ x: number; y: number; rotation: number }>> = {
        ArrowLeft: { x: p.x - step },
        ArrowRight: { x: p.x + step },
        ArrowUp: { y: p.y - step },
        ArrowDown: { y: p.y + step },
        "[": { rotation: clampTurn(p.rotation - 1) },
        "]": { rotation: clampTurn(p.rotation + 1) },
      };
      const m = moves[ev.key];
      if (!m) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      set(sel, m);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const down = (ev: React.PointerEvent, t: Target, mode: "move" | "turn") => {
    ev.stopPropagation();
    ev.preventDefault();
    setSel(t);
    const p = get(t);
    const box = (ev.currentTarget as HTMLElement).closest<HTMLElement>("[data-box]")!.getBoundingClientRect();
    drag.current = {
      mode,
      t,
      x: ev.clientX,
      y: ev.clientY,
      start: { x: p.x, y: p.y, rotation: p.rotation },
      cx: box.left + box.width / 2,
      cy: box.top + box.height / 2,
      a0: Math.atan2(ev.clientY - (box.top + box.height / 2), ev.clientX - (box.left + box.width / 2)),
      u: sceneUnit(),
    };
    setHistory((h) => [...h.slice(-80), places]);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  };
  const move = (ev: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.mode === "move") {
      set(d.t, { x: Math.round(d.start.x + (ev.clientX - d.x) / d.u), y: Math.round(d.start.y + (ev.clientY - d.y) / d.u) }, false);
    } else {
      const turn = ((Math.atan2(ev.clientY - d.cy, ev.clientX - d.cx) - d.a0) * 180) / Math.PI;
      set(d.t, { rotation: clampTurn(d.start.rotation + turn) }, false);
    }
  };
  const up = () => (drag.current = null);

  const save = async () => {
    let ok = false;
    try {
      const r = await fetch("/api/board-layout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(places),
      });
      ok = r.ok;
    } catch {}
    if (ok) setSaved(places);
    setNote(ok ? "Saved to the board." : "Couldn't save. Is the site running on this computer?");
    setTimeout(() => setNote(""), 4000);
  };

  // Warn before leaving with unsaved moves
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const boxes: { t: Target; label: string; x: number; y: number; w: number; h: number; rotation: number; layer: number }[] = [
    ...titles.map((t) => ({
      t: { kind: "title" as const, id: t.id },
      label: t.text ? `Title: ${t.text}` : `Title ${t.id} (blank)`,
      x: t.x,
      y: t.y,
      ...(titleSize[t.id] ?? { w: 220, h: 50 }),
      rotation: t.rotation,
      layer: 1,
    })),
    ...items.map((i) => ({
      t: { kind: "piece" as const, id: i.id },
      label: `${i.id}${"caption" in i && i.caption ? `: ${i.caption}` : "text" in i && i.text ? `: ${i.text}` : ""}`.slice(0, 34),
      x: i.x,
      y: i.y,
      ...sizeOf(i),
      rotation: i.rotation,
      layer: i.layer,
    })),
  ];
  const current = sel ? get(sel) : null;
  const selItem = sel?.kind === "piece" ? items.find((i) => i.id === sel.id) : undefined;

  return (
    <>
      {/* The boxes sit in the board's own coordinates, inside its moving world */}
      <div className={own.layer} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerDown={(ev) => (ev.preventDefault(), setSel(null))}>
        {[...boxes]
          .sort((a, b) => a.layer - b.layer)
          .map((b) => (
            <div
              key={key(b.t)}
              data-box
              className={`${styles.box} ${own.box} ${sel && key(sel) === key(b.t) ? styles.selected : ""}`}
              style={{ ...place(b.x, b.y, b.w, b.h), rotate: `${b.rotation}deg` }}
              onPointerDown={(ev) => down(ev, b.t, "move")}
            >
              <span className={styles.label}>{b.label}</span>
              {sel && key(sel) === key(b.t) && (
                <>
                  <span className={styles.stick} />
                  <span className={styles.turn} title="Drag to turn (up to 5° each way)" onPointerDown={(ev) => down(ev, b.t, "turn")} />
                </>
              )}
            </div>
          ))}
      </div>

      {createPortal(
        <div className={styles.panel} onPointerDown={(ev) => ev.stopPropagation()}>
          <div className={styles.titleRow}>
            <p className={styles.title}>Board editor</p>
            <button type="button" onClick={() => setFolded((f) => !f)}>
              {folded ? "Open" : "Tuck away"}
            </button>
          </div>
          {!folded && (
            <>
              {sel && current ? (
                <div className={styles.fields}>
                  <label>
                    Right (px)
                    <input type="number" value={current.x} onChange={(e) => Number.isFinite(+e.target.value) && set(sel, { x: +e.target.value })} />
                  </label>
                  <label>
                    Down (px)
                    <input type="number" value={current.y} onChange={(e) => Number.isFinite(+e.target.value) && set(sel, { y: +e.target.value })} />
                  </label>
                  <label>
                    Turn (°)
                    <input type="number" min={-MAX_TURN} max={MAX_TURN} value={current.rotation} onChange={(e) => Number.isFinite(+e.target.value) && set(sel, { rotation: clampTurn(+e.target.value) })} />
                  </label>
                  <span />
                  {selItem && (
                    <div className={own.order}>
                      <button type="button" onClick={() => toFront(sel)}>
                        Bring to front
                      </button>
                      <button type="button" onClick={() => toBack(sel)}>
                        Send back
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className={styles.hint}>
                  Drag a photo, note or title to move it. Click it, then use the round handle to tilt it. Arrow keys nudge, Shift for bigger steps. To add photos or
                  change words, tell Claude.
                </p>
              )}
              <div className={styles.actions}>
                <button type="button" onClick={undo} disabled={!history.length}>
                  Undo
                </button>
                <button type="button" onClick={() => switchTheme({ x: window.innerWidth - 40, y: 40 })}>
                  Day / night
                </button>
                <button type="button" onClick={() => (setHistory((h) => [...h, places]), onChange(saved))} disabled={!dirty}>
                  Undo all since saving
                </button>
                <button type="button" className={styles.primary} onClick={save} disabled={!dirty}>
                  Save
                </button>
              </div>
            </>
          )}
          {(note || dirty) && <p className={styles.note}>{note || "Not saved yet."}</p>}
        </div>,
        document.body,
      )}
    </>
  );
}
