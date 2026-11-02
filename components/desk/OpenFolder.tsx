"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type UIEvent } from "react";
import { BACK, FOLDERS, H, W, backPath, tabLabelAt } from "./FolderStack";
import { FOLDER_CONTENT, type FolderContent } from "./folderContent";
import PillButton from "./PillButton";
import styles from "./OpenFolder.module.css";

// The open folder (master doc Open decisions item 15 step 2, storyboard 04.1).
// A closed copy of the folder takes the desk folder's exact place, then:
//   phase A (0.54s): lifts, turns 90° from landscape to portrait like a closed book,
//     grows from 0.87 to full size and travels to the centre;
//   phase B (0.52s): the cover swings open on the spine (a flat flip, no perspective)
//     while the book slides half a page so the open spread ends centred.
// Closing plays both backwards (0.5s + 0.44s) and lands the folder back in the stack.
// The timings live in tokens.css; the motion itself in OpenFolder.module.css.
//
// The spread is drawn in book px: each panel is the desk folder body turned upright and
// scaled by 1 / 0.87 (456 × 592 → 524 × 680). Fold on the left of the right panel, tab
// on its right edge, as on a real folder turned on its side.

const K = 1 / 0.87;
const BW = H * K; // panel width
const BH = W * K; // panel height
const TAB_OUT = 28 + 4; // the tab (28) and its outline stand out past the back panel
const VB_W = H + BACK + TAB_OUT; // back panel drawing, landscape units turned upright

export type Pose = { cx: number; cy: number; rot: number };

export default function OpenFolder({
  index,
  pose,
  closing,
  onClose,
}: {
  index: number;
  pose: Pose;
  closing: boolean;
  onClose: () => void;
}) {
  const folder = FOLDERS[index];
  const content = FOLDER_CONTENT[folder.name];
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [fit, setFit] = useState(1);
  const [active, setActive] = useState(0); // the chosen index item
  const book = useRef<HTMLDivElement>(null);
  const closingNow = useRef(closing);
  closingNow.current = closing;

  // Shrinks the spread on screens too short for it at full size
  useLayoutEffect(() => {
    const measure = () => {
      const u = window.innerWidth / 1280;
      setFit(Math.min(1, window.innerHeight / ((BH + 120) * u))); // room for "close folder" above
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Show the copy in the desk folder's place for one frame, then let it fly
  useEffect(() => {
    book.current?.focus({ preventScroll: true });
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => !closingNow.current && setState("open"));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  useEffect(() => {
    if (closing) setState("closing");
  }, [closing]);

  // Esc closes the folder (one step back)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const shut = state !== "open";
  const label = tabLabelAt(index, -BACK);
  return (
    <>
      {/* The visible desk around the folder: a click anywhere on it closes the folder */}
      <div className={styles.catcher} onClick={onClose} aria-hidden="true" />

      <div
        className={styles.layer}
        data-state={state}
        style={
          {
            "--sx": pose.cx,
            "--sy": pose.cy,
            "--sr": pose.rot,
            "--fit": fit,
            "--bw": BW,
            "--bh": BH,
            "--folder": folder.colour,
            "--hl": content.highlight,
          } as CSSProperties
        }
      >
        <div className={styles.slide}>
          <div className={styles.shadow}>
            <div ref={book} className={styles.book} role="dialog" aria-label={`${folder.name} folder`} tabIndex={-1}>
              {/* Back panel with the tab, drawn like the desk folder and turned upright */}
              <svg
                className={styles.back}
                viewBox={`0 0 ${VB_W} ${W}`}
                style={{ width: `calc(${VB_W * K} * var(--u))` }}
                aria-hidden="true"
              >
                <defs>
                  <pattern id="book-paper" patternUnits="userSpaceOnUse" width={256} height={256}>
                    <image href="/textures/paper-fibre.webp" width={256} height={256} />
                  </pattern>
                </defs>
                <g transform={`translate(${H} 0) rotate(90)`}>
                  <PanelShape d={backPath(index, -BACK, H)} />
                  <text
                    x={label.x}
                    y={label.y}
                    textAnchor="middle"
                    fontSize={18}
                    fontWeight={600}
                    style={{ fill: "var(--ink-fixed)", fontFamily: "var(--font-display)" }}
                  >
                    {folder.name}
                  </text>
                </g>
              </svg>

              {/* Front cover: outside on the desk, inside (the index) once open. It comes
                  first so "close folder" and the index come first with the keyboard. */}
              <div className={styles.cover}>
                <svg className={`${styles.face} ${styles.outside}`} viewBox={`0 0 ${H} ${W}`} aria-hidden="true">
                  <g transform={`translate(${H} 0) rotate(90)`}>
                    <PanelShape d={`M0 0H${W}V${H}H0Z`} />
                  </g>
                </svg>
                <div className={`${styles.face} ${styles.inside}`} inert={shut}>
                  <div className={styles.closeSpot}>
                    <PillButton label="close folder" name="Close folder" arrow="left" anchor="start" onClick={onClose} />
                  </div>
                  <LeftPanel content={content} name={folder.name} active={active} onPick={setActive} />
                </div>
              </div>

              {/* Inside the back panel: the pages (under the cover until it opens) */}
              <div className={styles.right} inert={shut}>
                <RightPanel content={content} active={active} />
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Folder colour, paper texture, ink outline (as on the desk)
function PanelShape({ d }: { d: string }) {
  return (
    <>
      <path d={d} style={{ fill: "var(--folder)" }} />
      <path d={d} fill="url(#book-paper)" />
      <path
        d={d}
        strokeWidth={1.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{ fill: "none", stroke: "var(--ink-fixed)" }}
      />
    </>
  );
}

// ---------- Left panel: the inside of the cover with the ruled index paper ----------

function LeftPanel({
  content,
  name,
  active,
  onPick,
}: {
  content: FolderContent;
  name: string;
  active: number;
  onPick: (k: number) => void;
}) {
  return (
    <div className={`${styles.paper} ${styles.ruled}`}>
      <div className={styles.rules} aria-hidden="true">
        {Array.from({ length: 11 }, (_, n) => (
          <span key={n} style={{ top: `calc(${76 + n * 44} * var(--u))` }} />
        ))}
      </div>
      {content.kind !== "resume" && <p className={`${styles.small} ${styles.paperFoot}`}>Index</p>}

      {content.kind === "resume" ? (
        // Resume: "Download PDF" only (settled 1 Nov)
        <div className={styles.download}>
          <button type="button" className={styles.plainPill} aria-label="Download PDF (file TBD)">
            download pdf
          </button>
          <p className={styles.small}>PDF file TBD</p>
        </div>
      ) : (
        <>
          <h2 className={styles.indexTitle}>{content.kind === "hobbies" ? `${name}:` : name}</h2>
          {content.kind === "contact" ? (
            <p className={styles.note}>Short note TBD: what I&rsquo;m open to, my city and time zone.</p>
          ) : (
            <ol className={styles.index}>
              {content.items.map((title, k) => (
                <li key={title}>
                  <button
                    type="button"
                    className={styles.indexItem}
                    data-active={k === active}
                    aria-current={k === active ? "true" : undefined}
                    onClick={() => onPick(k)}
                  >
                    <svg className={styles.tick} viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3 8.5l3.2 3.2L13 4" />
                    </svg>
                    {content.kind === "index" && <span className={styles.num}>{String(k + 1).padStart(2, "0")}</span>}
                    <span className={styles.titleWrap}>
                      <svg className={styles.mark} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                        <path d="M2.5 4.2C20 2.6 46 3.6 70 2.8 82 2.4 92 3 98.6 2.2 99.4 7 98.8 12.5 99.2 17.4 80 18.6 58 17.2 36 18.3 22 19 10 18 1.2 18.6 1.8 13 0.8 8.4 2.5 4.2Z" />
                      </svg>
                      <span className={styles.titleText}>{title}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}

// ---------- Right panel: the page stack, or the polaroid pile ----------

function RightPanel({ content, active }: { content: FolderContent; active: number }) {

  if (content.kind === "hobbies") {
    const hobby = content.items[active];
    return (
      <div className={styles.pile} key={hobby}>
        {[0, 1, 2].map((n) => (
          <div key={n} className={styles.polaroid} data-n={n}>
            <div className={styles.photo}>Photo TBD</div>
            <p className={styles.caption}>{hobby}, TBD</p>
          </div>
        ))}
      </div>
    );
  }

  const count = content.kind === "index" ? content.items.length : 1;
  return (
    <div className={styles.pages}>
      {/* At most 3 page edges show, whatever the count */}
      {Array.from({ length: Math.min(count, 3) - 1 }, (_, n) => (
        <div key={n} className={`${styles.page} ${styles.underPage}`} data-n={n + 1} />
      ))}
      {content.kind === "index" ? (
        <PreviewPage key={active} label={`${content.pageLabel} ${String(active + 1).padStart(2, "0")}`} title={content.items[active]} />
      ) : content.kind === "resume" ? (
        <div className={`${styles.page} ${styles.plainPage}`}>
          <h3 className={styles.pageTitle}>Resume</h3>
          <p className={styles.body}>Resume page TBD.</p>
          <Lines />
        </div>
      ) : (
        <div className={`${styles.page} ${styles.plainPage}`}>
          <dl className={styles.links}>
            {["Email", "LinkedIn", "Behance", "Instagram"].map((what) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>TBD</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

// The case study intro at reading size; scrolls inside the page. Opening it full screen
// (click) comes in Step 6.
function PreviewPage({ label, title }: { label: string; title: string }) {
  const [scrolling, setScrolling] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The scroll bar shows only while the page is moving
  const onScroll = (_: UIEvent) => {
    setScrolling(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScrolling(false), 700);
  };
  return (
    <article className={`${styles.page} ${styles.topPage}`} data-scrolling={scrolling} onScroll={onScroll} tabIndex={0} aria-label={title}>
      <p className={styles.small}>{label}</p>
      <h3 className={styles.pageTitle}>{title}</h3>
      <div className={styles.coverImage}>
        <span className={styles.small}>Cover image TBD</span>
      </div>
      <h4 className={styles.section}>Problem</h4>
      <p className={styles.body}>TBD. A sentence or two on the problem.</p>
      <h4 className={styles.section}>My role</h4>
      <p className={styles.body}>TBD.</p>
      <h4 className={styles.section}>Outcome</h4>
      <p className={styles.body}>TBD, in one line.</p>
      <p className={styles.readOn}>Read the case study</p>
    </article>
  );
}

// Grey placeholder lines of text
function Lines() {
  return (
    <div className={styles.lines} aria-hidden="true">
      {Array.from({ length: 14 }, (_, n) => (
        <span key={n} style={{ width: `${[92, 100, 84, 96, 60][n % 5]}%` }} />
      ))}
    </div>
  );
}
