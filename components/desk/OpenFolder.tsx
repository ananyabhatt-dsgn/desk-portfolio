"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { BACK, FOLDERS, H, W, backPath, tabLabelAt } from "./FolderStack";
import FolderStamp from "./FolderStamp";
import { uiUnit } from "@/lib/viewport";
import { CONTACT_NOTE, FOLDER_CONTENT, RESUME_PDF, type CaseStudy, type FolderContent } from "./folderContent";
import { CoverRow, accentVars, metaLines, rich } from "./CaseStudyBody";
import cs from "./CaseStudyBody.module.css";
import { ContactLinks, EducationList, ResumePage } from "./FolderPages";
import PillButton from "./PillButton";
import ReadingView from "./ReadingView";
import { Settings } from "./ViewControls";
import styles from "./OpenFolder.module.css";

// The open folder (master doc Open decisions item 15 step 2, storyboard 04.1).
// A closed copy of the folder takes the desk folder's exact place, then:
//   phase A (0.54s): lifts, turns 90° from landscape to portrait like a closed book,
//     grows from 0.87 to full size and travels to the centre;
//   phase B (0.52s): the cover swings open on the spine (a flat flip, no perspective)
//     while the book slides half a page so the open spread ends centred.
// Closing plays both backwards (0.5s + 0.44s) and lands the folder back in the stack.
// The timings live in tokens.css; the motion itself in OpenFolder.module.css.
// Clicking the preview page opens it full screen (ReadingView); Esc steps back one view.
//
// The spread is drawn in book px: each panel is the desk folder body turned upright and
// scaled by 1 / 0.87 (456 × 592 → 524 × 680). Fold on the left of the right panel, tab
// on its right edge, as on a real folder turned on its side.

const K = 1 / 0.87;
const BW = H * K; // panel width
const BH = W * K; // panel height
const TAB_OUT = 28 + 4; // the tab (28) and its outline stand out past the back panel
const VB_W = H + BACK + TAB_OUT; // back panel drawing, landscape units turned upright
// The index paper and the page stack on each panel (OpenFolder.module.css .paper and .pages:
// 42, 56, 440 x 568 book px), in drawing px
const PAPER_AREA = { x: 42 / K, y: 56 / K, width: 440 / K, height: 568 / K };
// The pages under the top one peek out (OpenFolder.module.css .underPage: moved, then turned
// about their middle), in drawing px
const UNDER_PAGES = [
  { dx: -7 / K, dy: -9 / K, turn: -0.8 },
  { dx: 9 / K, dy: -14 / K, turn: 0.9 },
];
const underPageTransform = ({ dx, dy, turn }: (typeof UNDER_PAGES)[number]) => {
  const cx = PAPER_AREA.x + PAPER_AREA.width / 2;
  const cy = PAPER_AREA.y + PAPER_AREA.height / 2;
  return `translate(${cx + dx} ${cy + dy}) rotate(${turn}) translate(${-cx} ${-cy})`;
};
const READ_CLOSE_MS = 560; // the reading view's words fade, then the sheet shrinks (0.45s)
const FADE_MS = 150; // reduced motion

const previewRect = () => document.querySelector("[data-preview-page]")?.getBoundingClientRect() ?? null;

export type Pose = { cx: number; cy: number; rot: number };

// /?work=<slug> while a case study is open full screen, the plain address otherwise (29 Dec).
// /work/<slug> is the short form to share; next.config.ts sends it here.
export function syncAddress(slug: string | undefined) {
  const url = new URL(window.location.href);
  if ((url.searchParams.get("work") ?? undefined) === slug) return;
  if (slug) url.searchParams.set("work", slug);
  else url.searchParams.delete("work");
  window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
}

export default function OpenFolder({
  index,
  pose,
  closing,
  onClose,
  startPage = 0,
  startReading = false,
}: {
  index: number;
  pose: Pose;
  closing: boolean;
  onClose: () => void;
  startPage?: number; // a direct link opens the folder at this page (29 Dec)
  startReading?: boolean; // and straight into the full-screen reading view
}) {
  const folder = FOLDERS[index];
  const content = FOLDER_CONTENT[folder.name];
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [fit, setFit] = useState(1);
  const [active, setActive] = useState(startPage); // the chosen index item
  const [reading, setReading] = useState<"off" | "open" | "closing">("off");
  const book = useRef<HTMLDivElement>(null);
  const readTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(readTimer.current), []);
  const closingNow = useRef(closing);
  closingNow.current = closing;

  // Shrinks the spread on screens too short for it at full size
  useLayoutEffect(() => {
    const measure = () => {
      const u = uiUnit();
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

  // A direct link: once the folder has flown open, the page widens to full screen
  useEffect(() => {
    if (!startReading || state !== "open") return;
    const t = setTimeout(() => setReading((r) => (r === "off" ? "open" : r)), 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // The address follows the case study being read, so it can be copied and shared (29 Dec)
  const readSlug = reading === "open" && content.kind === "index" ? content.pages[active]?.slug : undefined;
  useEffect(() => {
    syncAddress(readSlug);
  }, [readSlug]);
  useEffect(() => () => syncAddress(undefined), []);

  const items = content.kind === "index" ? content.items : [];
  const closeReading = useCallback(() => {
    setReading("closing");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    readTimer.current = setTimeout(() => setReading("off"), reduce ? FADE_MS : READ_CLOSE_MS);
  }, []);

  // Back in the folder, keyboard focus returns to the preview page
  const wasReading = useRef(false);
  useEffect(() => {
    if (reading === "off" && wasReading.current) {
      (document.querySelector("[data-preview-page]") as HTMLElement | null)?.focus({ preventScroll: true });
    }
    wasReading.current = reading !== "off";
  }, [reading]);

  // Esc steps back one view: reading view to the folder, folder to the desk.
  // ← → move between case studies while reading.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (reading === "open") {
        if (e.key === "Escape") closeReading();
        if (e.key === "ArrowLeft" && active > 0) setActive(active - 1);
        if (e.key === "ArrowRight" && active < items.length - 1) setActive(active + 1);
      } else if (reading === "off" && e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, closeReading, reading, active, items.length]);

  const shut = state !== "open";
  const label = tabLabelAt(index, -BACK);
  return (
    <>
      {/* The visible desk around the folder: a click anywhere on it closes the folder */}
      <div className={styles.catcher} onClick={onClose} aria-hidden="true" />

      {/* Settings top left (master doc Folder views, Global rules): music and light/dark.
          (3 Dec, Ananya: they had gone missing from the open folder) */}
      <Settings className={styles.settings} data-state={reading === "off" ? state : "reading"} />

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
            <div
              ref={book}
              className={styles.book}
              role="dialog"
              aria-label={`${folder.name} folder`}
              tabIndex={-1}
              inert={reading !== "off"}
            >
              {/* Back panel with the tab, drawn like the desk folder and turned upright */}
              <svg
                className={styles.back}
                viewBox={`0 0 ${VB_W} ${W}`}
                style={{ width: `calc(${VB_W * K} * var(--u))` }}
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="book-back-clip">
                    <path d={backPath(index, -BACK, H)} transform={`translate(${H} 0) rotate(90)`} />
                  </clipPath>
                </defs>
                <OpenPaper index={index} x={-H} clip="book-back-clip" />
                <g transform={`translate(${H} 0) rotate(90)`}>
                  <PanelEdge d={backPath(index, -BACK, H)} />
                  <text
                    x={label.x}
                    y={label.y}
                    textAnchor="middle"
                    className={styles.tabLabel}
                    style={{ fill: "var(--ink-fixed)", fontFamily: "var(--font-stamp)" }} /* test 29 Nov: typed, as the stamp */
                  >
                    {folder.name}
                  </text>
                </g>
              </svg>

              {/* Front cover: outside on the desk, inside (the index) once open. It comes
                  first so "close folder" and the index come first with the keyboard. */}
              <div className={styles.cover}>
                <svg className={`${styles.face} ${styles.outside}`} viewBox={`0 0 ${H} ${W}`} aria-hidden="true">
                  {/* closed, the cover lies over the right panel and catches its light */}
                  <OpenPaper index={index} x={-H} />
                  <g transform={`translate(${H} 0) rotate(90)`}>
                    <PanelEdge d={`M0 0H${W}V${H}H0Z`} />
                    {index === 0 && <FolderStamp />}
                  </g>
                </svg>
                <div className={`${styles.face} ${styles.inside}`} inert={shut}>
                  <svg className={styles.insidePaper} viewBox={`0 0 ${H} ${W}`} preserveAspectRatio="none" aria-hidden="true">
                    <OpenPaper index={index} x={0} />
                  </svg>
                  <div className={styles.closeSpot}>
                    <PillButton label="close folder" name="Close folder" arrow="left" anchor="start" onClick={onClose} />
                  </div>
                  <LeftPanel content={content} name={folder.name} active={active} onPick={setActive} />
                </div>
              </div>

              {/* Inside the back panel: the pages (under the cover until it opens) */}
              <div className={styles.right} inert={shut}>
                <RightPanel content={content} active={active} onRead={() => setReading("open")} />
              </div>

              {/* The light where the spread lies open (3 Dec): the window by day, the lamp at
                  night, rendered in Blender and multiplied over the papers only (the folder's
                  own paper is rendered in that light already) */}
              <svg
                className={styles.light}
                viewBox={`${-H} 0 ${H + VB_W} ${W}`}
                style={{ left: `calc(${-H * K} * var(--u))`, width: `calc(${(H + VB_W) * K} * var(--u))` }}
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="spread-light-clip">
                    <rect {...PAPER_AREA} x={-H + PAPER_AREA.x} />
                    <rect {...PAPER_AREA} />
                    {UNDER_PAGES.slice(0, content.kind === "index" ? Math.min(content.items.length, 3) - 1 : 0).map((p, n) => (
                      <rect key={n} {...PAPER_AREA} transform={underPageTransform(p)} />
                    ))}
                  </clipPath>
                </defs>
                <g clipPath="url(#spread-light-clip)">
                  <image className="render-day" href="/render/spread-light.webp" x={-H} y={0} width={H + VB_W} height={W} preserveAspectRatio="none" />
                  <image className="render-night" href="/render/spread-light-night.webp" x={-H} y={0} width={H + VB_W} height={W} preserveAspectRatio="none" />
                </g>
              </svg>

            </div>
          </div>
        </div>
      </div>

      {reading !== "off" && content.kind === "index" && (
        <ReadingView
          label={`${content.pageLabel} ${String(active + 1).padStart(2, "0")}`}
          title={items[active]}
          page={content.pages[active]}
          closing={reading === "closing"}
          previewRect={previewRect}
          onClose={closeReading}
          onPrev={active > 0 ? () => setActive(active - 1) : undefined}
          onNext={active < items.length - 1 ? () => setActive(active + 1) : undefined}
        />
      )}
    </>
  );
}

// The folder's own paper where the spread lies open (3 Dec, change list item 7): rendered in
// Blender in the very paper, fibre, light and grade of the folder on the desk
// (scripts/render-objects-test.py "spread-folder-N"), one image under the whole spread (spread
// x from -H to VB_W). x: where the spread's left edge falls in this drawing; clip: the panel.
function OpenPaper({ index, x, clip }: { index: number; x: number; clip?: string }) {
  const at = { x, y: 0, width: H + VB_W, height: W, preserveAspectRatio: "none" } as const;
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <rect x={x} y={0} width={H + VB_W} height={W} style={{ fill: "var(--folder)" }} /> {/* until it loads */}
      <image className="render-day" href={`/render/spread-folder-${index}.webp`} {...at} />
      <image className="render-night" href={`/render/spread-folder-${index}-night.webp`} {...at} />
    </g>
  );
}

// The ink outline, as on the desk
function PanelEdge({ d }: { d: string }) {
  return (
    <>
      <path
        d={d}
        strokeWidth={1.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        style={{ fill: "none", stroke: "var(--edge-ink)" }}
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
    <div className={`${styles.paper} ${content.kind === "resume" ? "" : styles.ruled}`}>
      {/* Ruled index paper; the Resume page is plain (15 Dec, Ananya) */}
      {content.kind !== "resume" && (
        <div className={styles.rules} aria-hidden="true">
          {Array.from({ length: 11 }, (_, n) => (
            <span key={n} style={{ top: `calc(${76 + n * 44} * var(--u))` }} />
          ))}
        </div>
      )}
      {content.kind !== "resume" && <p className={`${styles.small} ${styles.paperFoot}`}>Index</p>}

      {content.kind === "resume" ? (
        // Resume: "Download PDF" (settled 1 Nov), and since 1 Dec the contact details too,
        // as the Contact folder was folded in here
        <div className={styles.download}>
          <a className={styles.plainPill} href={RESUME_PDF} download="Ananya Bhatt resume.pdf">
            download pdf
          </a>
          <p className={styles.note}>{CONTACT_NOTE}</p>
          <ContactLinks />
          <EducationList />
        </div>
      ) : (
        <>
          <h2 className={styles.indexTitle}>{name}</h2>
          {/* One line on what the folder holds, on the first rule (Explorations, 9 Dec) */}
          {content.kind === "index" && content.note && <p className={styles.indexNote}>{content.note}</p>}
          {(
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
                        {/* One chisel-tip sweep: slanted ends, a wavering edge, and the ink a
                            little heavier where the pen paused at each end (test 29 Nov) */}
                        <path d="M4.2 3.6C18 2.4 36 3.8 54 3 70 2.3 86 3.4 99.2 2.4L96.6 17.4C84 18.3 70 17 54 17.9 36 18.8 20 17.5 1 18.5Z" />
                        <path d="M4.2 3.6L9.4 3.3 6.8 18.3 1 18.5Z" opacity={0.45} />
                        <path d="M93.8 2.6L99.2 2.4 96.6 17.4 91.4 17.6Z" opacity={0.4} />
                      </svg>
                      <span className={styles.titleText}>{title}</span>
                    </span>
                    {/* What kind of project it is, on the next rule (15 Dec) */}
                    {content.kind === "index" && content.tags[k] && <span className={styles.tag}>{content.tags[k]}</span>}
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

// ---------- Right panel: the page stack ----------

function RightPanel({ content, active, onRead }: { content: FolderContent; active: number; onRead: () => void }) {

  const count = content.kind === "index" ? content.items.length : 1;
  return (
    <div className={styles.pages}>
      {/* At most 3 page edges show, whatever the count */}
      {Array.from({ length: Math.min(count, 3) - 1 }, (_, n) => (
        <div key={n} className={`${styles.page} ${styles.underPage}`} data-n={n + 1} />
      ))}
      {content.kind === "index" ? (
        <PreviewPage
          key={active}
          label={`${content.pageLabel} ${String(active + 1).padStart(2, "0")}`}
          title={content.items[active]}
          page={content.pages[active]}
          onRead={onRead}
        />
      ) : (
        // The resume is longer than the page, so it scrolls inside it
        <div className={`${styles.page} ${styles.plainPage} ${styles.scrollPage}`} tabIndex={0} role="region" aria-label="Resume page">
          <ResumePage />
        </div>
      )}
    </div>
  );
}

// The case study intro at reduced size; scrolls inside the page. A click (or Enter)
// opens it full screen.
function PreviewPage({ label, title, page, onRead }: { label: string; title: string; page: CaseStudy; onRead: () => void }) {
  const turnBlock = page.blocks.find((b) => b.kind === "turn");
  const turn = turnBlock && "text" in turnBlock ? turnBlock.text : undefined;
  const [scrolling, setScrolling] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The scroll bar shows only while the page is moving
  const onScroll = () => {
    setScrolling(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScrolling(false), 700);
  };
  return (
    <article
      className={`${styles.page} ${styles.topPage}`}
      style={accentVars(page)}
      data-preview-page
      data-scrolling={scrolling}
      onScroll={onScroll}
      onClick={onRead}
      onKeyDown={(e: ReactKeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onRead();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Read the case study: ${title}`}
    >
      <p className={`${styles.small} ${cs.kicker}`}>{label}</p>
      <h3 className={styles.pageTitle}>{title}</h3>
      {/* 13 Dec (Ananya): the preview opens the way the full case study does (lede, meta,
          accent highlights, the turning point), so clicking in feels like reading on */}
      {page.lede && <p className={`${styles.body} ${cs.lede} ${styles.lede}`}>{page.lede}</p>}
      {page.meta && <p className={`${styles.small} ${cs.meta} ${styles.meta}`}>{metaLines(page.meta)}</p>}
      {page.cover?.length ? (
        <CoverRow page={page} className={styles.coverRow} />
      ) : (
        <div className={styles.coverImage}>
          <span className={styles.small}>Cover image TBD</span>
        </div>
      )}
      <h4 className={styles.section}>The problem</h4>
      <p className={styles.body}>{rich(page.problem ?? "TBD.")}</p>
      {turn && (
        <div className={`${cs.turn} ${styles.turn}`}>
          <p className={`${styles.small} ${cs.turnLabel}`}>Turning point</p>
          <p className={`${cs.turnText} ${styles.turnText}`}>{rich(turn)}</p>
        </div>
      )}
      <h4 className={styles.section}>My role</h4>
      <p className={styles.body}>{rich(page.role ?? "TBD.")}</p>
      <h4 className={styles.section}>The outcome</h4>
      <p className={styles.body}>{rich(page.outcome ?? "TBD.")}</p>
      <p className={`${styles.readOn} ${cs.kicker}`}>Read the full case study</p>
    </article>
  );
}
