"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { DESK, DESK_MOBILE, type Placement } from "@/lib/desk-layout";
import { isPhone, sceneUnit } from "@/lib/viewport";
import { switchTheme } from "@/lib/useTheme";
import styles from "./LayoutEditor.module.css";

// The layout editor (3 Dec, Ananya: "prepare an editable interface for me where i can adjust,
// rotate the elements of the screen. make the sizes small or large"). Open the desk with
// ?edit=1. Every desk object gets a box: drag it to move, the round handle above it turns it,
// the square corner handle makes it bigger or smaller. Arrow keys nudge (Shift for 10).
// Nothing in the code changes: the moves are shown on top of the real desk, kept in this
// browser, and saved to docs/layout-edits.json with "Save for Claude", so the renders can be
// redone to match (the shadows in the pictures only fall right once they are re-rendered).
//
// Each object is found by its data-edit name (DeskObject's edit prop; the lamp's full-frame
// pictures carry it too, so they move with the lamp's box). The moves are applied with the
// CSS translate, rotate and scale properties, which sit on top of everything else the page
// does to the object.

type Edit = { dx: number; dy: number; rot: number; s: number }; // scene px, degrees, ratio
type Layout = "desk" | "phone";
type Edits = Record<Layout, Record<string, Edit>>;
const NONE: Edit = { dx: 0, dy: 0, rot: 0, s: 1 };
const KEY = "layout-edits-v2"; // v1 held the 3 Dec moves, now built into the layout
const NAMES: Record<string, string> = {
  folders: "Folders",
  idcard: "ID card and lanyard",
  ipod: "Music player",
  earphones: "Earphones",
  lamp: "Lamp",
  specs: "Specs",
  sketchbook: "Sketchbook",
  about: "About me",
};
const PX_PER_CM: Record<Layout, number> = { desk: 19.4, phone: 14.4 };
const placements = (l: Layout): Record<string, Placement> =>
  l === "desk" ? DESK : DESK_MOBILE;

// Where an element sits on the screen without any transform (its own or ours)
function untransformed(el: HTMLElement) {
  const parent = (
    el.offsetParent as HTMLElement | null
  )?.getBoundingClientRect() ?? { left: 0, top: 0 };
  return {
    left: parent.left + el.offsetLeft,
    top: parent.top + el.offsetTop,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
}

type Box = {
  name: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  layer: number;
};

export default function LayoutEditor({ onBoard }: { onBoard?: () => void }) {
  const [layout, setLayout] = useState<Layout>("desk");
  const [edits, setEdits] = useState<Edits>({ desk: {}, phone: {} });
  const [history, setHistory] = useState<Edits[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [u, setU] = useState(1);
  const [showBoxes, setShowBoxes] = useState(true);
  const [note, setNote] = useState("");
  const [folded, setFolded] = useState(false); // the panel tucked away, to see what's under it
  const drag = useRef<null | {
    mode: "move" | "turn" | "size";
    name: string;
    x: number;
    y: number;
    start: Edit;
    a0: number;
    d0: number;
    cx: number;
    cy: number;
  }>(null);

  // Load what was kept in this browser
  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (kept?.desk && kept?.phone) setEdits(kept);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(edits));
    } catch {}
  }, [edits]);

  // Measure every object where the page put it (again whenever the window changes)
  const measure = useCallback(() => {
    const l: Layout = isPhone() ? "phone" : "desk";
    setLayout(l);
    setU(sceneUnit());
    const found: Box[] = [];
    for (const name of Object.keys(NAMES)) {
      const el = [
        ...document.querySelectorAll<HTMLElement>(`div[data-edit="${name}"]`),
      ].find((e) => e.offsetWidth > 0);
      if (!el) continue;
      const r = untransformed(el);
      found.push({
        name,
        cx: r.left + r.w / 2,
        cy: r.top + r.h / 2,
        w: r.w,
        h: r.h,
        layer: Number(getComputedStyle(el).zIndex) || 0,
      });
    }
    setBoxes(found);
  }, []);
  useEffect(() => {
    measure();
    const t = setTimeout(measure, 3000); // after the objects have settled onto the desk
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Show the moves on the real objects
  const current = edits[layout];
  useLayoutEffect(() => {
    for (const b of boxes) {
      const e = current[b.name] ?? NONE;
      for (const el of document.querySelectorAll<HTMLElement>(
        `[data-edit="${b.name}"]`,
      )) {
        if (el.offsetWidth === 0) continue;
        const r = untransformed(el);
        el.style.transformOrigin = `${b.cx - r.left}px ${b.cy - r.top}px`;
        el.style.translate = `${e.dx * u}px ${e.dy * u}px`;
        el.style.rotate = `${e.rot}deg`;
        el.style.scale = `${e.s}`;
      }
    }
  }, [boxes, current, u]);
  // and put them back when the editor closes
  useEffect(
    () => () => {
      for (const el of document.querySelectorAll<HTMLElement>("[data-edit]")) {
        el.style.transformOrigin =
          el.style.translate =
          el.style.rotate =
          el.style.scale =
            "";
      }
    },
    [],
  );

  const change = useCallback(
    (name: string, next: Edit, remember = true) => {
      if (remember) setHistory((h) => [...h.slice(-80), edits]);
      setEdits((all) => ({
        ...all,
        [layout]: { ...all[layout], [name]: next },
      }));
    },
    [edits, layout],
  );
  const undo = () => {
    setHistory((h) => {
      if (!h.length) return h;
      setEdits(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  // Keys: arrows nudge, [ and ] turn, - and = resize, Esc lets go
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement).tagName === "INPUT") return;
      if ((ev.metaKey || ev.ctrlKey) && ev.key === "z") {
        ev.preventDefault();
        undo();
        return;
      }
      if (!sel) return;
      const e = current[sel] ?? NONE;
      const step = ev.shiftKey ? 10 : 1;
      const moves: Record<string, Partial<Edit>> = {
        ArrowLeft: { dx: e.dx - step },
        ArrowRight: { dx: e.dx + step },
        ArrowUp: { dy: e.dy - step },
        ArrowDown: { dy: e.dy + step },
        "[": { rot: e.rot - step },
        "]": { rot: e.rot + step },
        "-": { s: Math.max(0.2, Math.round(e.s * 100 - step) / 100) },
        "=": { s: Math.round(e.s * 100 + step) / 100 },
      };
      if (ev.key === "Escape") setSel(null);
      const m = moves[ev.key];
      if (!m) return;
      ev.preventDefault();
      ev.stopPropagation();
      change(sel, { ...e, ...m });
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const down = (
    ev: React.PointerEvent,
    name: string,
    mode: "move" | "turn" | "size",
  ) => {
    ev.stopPropagation();
    ev.preventDefault();
    setSel(name);
    const b = boxes.find((x) => x.name === name)!;
    const e = current[name] ?? NONE;
    const cx = b.cx + e.dx * u;
    const cy = b.cy + e.dy * u;
    drag.current = {
      mode,
      name,
      x: ev.clientX,
      y: ev.clientY,
      start: e,
      a0: Math.atan2(ev.clientY - cy, ev.clientX - cx),
      d0: Math.hypot(ev.clientX - cx, ev.clientY - cy) || 1,
      cx,
      cy,
    };
    setHistory((h) => [...h.slice(-80), edits]);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  };
  const move = (ev: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const s = d.start;
    if (d.mode === "move") {
      change(
        d.name,
        {
          ...s,
          dx: Math.round(s.dx + (ev.clientX - d.x) / u),
          dy: Math.round(s.dy + (ev.clientY - d.y) / u),
        },
        false,
      );
    } else if (d.mode === "turn") {
      let rot =
        s.rot +
        ((Math.atan2(ev.clientY - d.cy, ev.clientX - d.cx) - d.a0) * 180) /
          Math.PI;
      rot = ev.shiftKey ? Math.round(rot / 15) * 15 : Math.round(rot);
      change(d.name, { ...s, rot: ((rot + 540) % 360) - 180 }, false);
    } else {
      const k = Math.hypot(ev.clientX - d.cx, ev.clientY - d.cy) / d.d0;
      change(
        d.name,
        { ...s, s: Math.max(0.2, Math.round(s.s * k * 100) / 100) },
        false,
      );
    }
  };
  const up = () => (drag.current = null);

  // The new places, in the same terms as lib/desk-layout.ts
  const result = () => {
    const out: Record<string, unknown> = {};
    for (const l of ["desk", "phone"] as Layout[]) {
      const rows: Record<string, unknown> = {};
      for (const [name, e] of Object.entries(edits[l])) {
        if (e.dx === 0 && e.dy === 0 && e.rot === 0 && e.s === 1) continue;
        const p = placements(l)[name];
        const cm = PX_PER_CM[l];
        rows[name] = {
          moved_cm: {
            right: +(e.dx / cm).toFixed(1),
            down: +(e.dy / cm).toFixed(1),
          },
          turned_deg: e.rot,
          size_percent: Math.round(e.s * 100),
          ...(p && {
            new_place: {
              x: +(p.x + e.dx + (p.w * (1 - e.s)) / 2).toFixed(1),
              y: +(p.y + e.dy + (p.h * (1 - e.s)) / 2).toFixed(1),
              w: +(p.w * e.s).toFixed(1),
              h: +(p.h * e.s).toFixed(1),
              rotation: p.rotation + e.rot,
            },
          }),
        };
      }
      out[l] = rows;
    }
    return out;
  };
  const save = async () => {
    const text = JSON.stringify(result(), null, 2);
    let saved = false;
    try {
      const r = await fetch("/api/layout-edits", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: text,
      });
      saved = r.ok;
    } catch {}
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setNote(
      saved ? "Saved. Tell Claude it's ready." : "Copied. Paste it to Claude.",
    );
    setTimeout(() => setNote(""), 4000);
  };

  const e = sel ? (current[sel] ?? NONE) : null;
  const cm = PX_PER_CM[layout];
  const setField = (k: keyof Edit, v: number) =>
    sel && e && Number.isFinite(v) && change(sel, { ...e, [k]: v });

  // Drawn straight into the page body: inside the desk's moving layers, fixed positions
  // would follow those layers instead of the window
  return createPortal(
    <div
      className={styles.editor}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className={styles.catcher} onPointerDown={() => setSel(null)} />
      {showBoxes &&
        [...boxes]
          .sort((a, b) => a.layer - b.layer)
          .map((b) => {
            const be = current[b.name] ?? NONE;
            return (
              <div
                key={b.name}
                className={`${styles.box} ${sel === b.name ? styles.selected : ""}`}
                style={{
                  left: b.cx + be.dx * u - (b.w * be.s) / 2,
                  top: b.cy + be.dy * u - (b.h * be.s) / 2,
                  width: b.w * be.s,
                  height: b.h * be.s,
                  rotate: `${(placements(layout)[b.name]?.rotation ?? 0) + be.rot}deg`, // hugs the object at its own angle
                }}
                onPointerDown={(ev) => down(ev, b.name, "move")}
              >
                <span className={styles.label}>{NAMES[b.name]}</span>
                {sel === b.name && (
                  <>
                    <span className={styles.stick} />
                    <span
                      className={styles.turn}
                      title="Drag to turn (Shift: steps of 15°)"
                      onPointerDown={(ev) => down(ev, b.name, "turn")}
                    />
                    <span
                      className={styles.size}
                      title="Drag to make bigger or smaller"
                      onPointerDown={(ev) => down(ev, b.name, "size")}
                    />
                  </>
                )}
              </div>
            );
          })}

      <div
        className={styles.panel}
        onPointerDown={(ev) => ev.stopPropagation()}
      >
        <div className={styles.titleRow}>
          <p className={styles.title}>
            Layout editor, {layout === "desk" ? "big screen" : "phone"}
          </p>
          <button type="button" onClick={() => setFolded((f) => !f)}>
            {folded ? "Open" : "Tuck away"}
          </button>
        </div>
        {!folded && (
          <>
            <div className={styles.chips}>
              {boxes.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  className={sel === b.name ? styles.on : ""}
                  onClick={() => setSel(b.name)}
                >
                  {NAMES[b.name]}
                </button>
              ))}
            </div>
            {sel && e ? (
              <div className={styles.fields}>
                <label>
                  Right (cm)
                  <input
                    type="number"
                    step="0.5"
                    value={+(e.dx / cm).toFixed(1)}
                    onChange={(ev) =>
                      setField(
                        "dx",
                        Math.round(parseFloat(ev.target.value) * cm),
                      )
                    }
                  />
                </label>
                <label>
                  Down (cm)
                  <input
                    type="number"
                    step="0.5"
                    value={+(e.dy / cm).toFixed(1)}
                    onChange={(ev) =>
                      setField(
                        "dy",
                        Math.round(parseFloat(ev.target.value) * cm),
                      )
                    }
                  />
                </label>
                <label>
                  Turn (°)
                  <input
                    type="number"
                    step="1"
                    value={e.rot}
                    onChange={(ev) =>
                      setField("rot", parseFloat(ev.target.value))
                    }
                  />
                </label>
                <label>
                  Size (%)
                  <input
                    type="number"
                    step="5"
                    value={Math.round(e.s * 100)}
                    onChange={(ev) =>
                      setField(
                        "s",
                        Math.max(20, parseFloat(ev.target.value)) / 100,
                      )
                    }
                  />
                </label>
                <button type="button" onClick={() => change(sel, NONE)}>
                  Reset this
                </button>
              </div>
            ) : (
              <p className={styles.hint}>
                Pick an object. Drag to move it, the round handle turns it, the
                corner square resizes it. Arrow keys nudge, Shift for bigger
                steps.
              </p>
            )}
            <div className={styles.actions}>
              <button type="button" onClick={undo} disabled={!history.length}>
                Undo
              </button>
              <button type="button" onClick={() => setShowBoxes((v) => !v)}>
                {showBoxes ? "Hide boxes" : "Show boxes"}
              </button>
              <button
                type="button"
                onClick={() =>
                  switchTheme({ x: window.innerWidth - 40, y: 40 })
                }
              >
                Day / night
              </button>
              <button
                type="button"
                onClick={() => {
                  setHistory((h) => [...h, edits]); // Undo brings them back
                  setEdits((all) => ({ ...all, [layout]: {} }));
                }}
              >
                Reset all
              </button>
              <button type="button" className={styles.primary} onClick={save}>
                Save for Claude
              </button>
              {onBoard && (
                <button type="button" onClick={onBoard}>
                  Look up at the board
                </button>
              )}
            </div>
          </>
        )}
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </div>,
    document.body,
  );
}
