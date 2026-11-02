"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FOLDERS } from "./FolderStack";
import { CASE_STUDY, CASE_STUDY_LEDE, FOLDER_CONTENT, type FolderContent } from "./folderContent";
import { EMAIL } from "./IdCardBack";
import PillButton from "./PillButton";
import styles from "./MobileFolder.module.css";

// A folder on the phone (master doc Build notes, Mobile 3): a tap on a tab opens the folder
// straight into the reading view, growing from its place in the stack to full screen
// (0.48s). Top bar: "close folder" and the folder name; below it the index as a dropdown
// on ruled paper with the current title highlighted; the page fills the width and
// scrolls, with previous / next at its end. Content is placeholder, marked TBD.

const two = (k: number) => String(k + 1).padStart(2, "0");

export default function MobileFolder({
  index,
  from,
  closing,
  onClose,
}: {
  index: number;
  from: () => DOMRect | null; // the folder in the stack, to grow from and shrink back to
  closing: boolean;
  onClose: () => void;
}) {
  const folder = FOLDERS[index];
  const content = FOLDER_CONTENT[folder.name];
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Clip the full-screen folder down to the folder's place in the stack
  const clipToStack = () => {
    const r = from();
    if (!r || !panel.current) return;
    const { innerWidth: w, innerHeight: h } = window;
    panel.current.style.setProperty("--from", `inset(${r.top}px ${w - r.right}px ${h - r.bottom}px ${r.left}px)`);
  };

  useLayoutEffect(() => {
    clipToStack();
    panel.current?.focus({ preventScroll: true });
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setState((s) => (s === "start" ? "open" : s)));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  useLayoutEffect(() => {
    if (!closing) return;
    clipToStack();
    setState("closing");
  }, [closing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pick = (k: number) => {
    setActive(k);
    scroller.current?.scrollTo({ top: 0 });
  };
  const items = content.kind === "index" || content.kind === "hobbies" ? content.items : null;

  return (
    <div className={styles.layer} data-state={state}>
      <div
        ref={panel}
        className={styles.panel}
        style={{ "--folder": folder.colour, "--hl": content.highlight } as React.CSSProperties}
        role="dialog"
        aria-label={`${folder.name} folder`}
        tabIndex={-1}
      >
        <div className={styles.inner}>
          <header className={styles.bar}>
            <div className={styles.closeSpot}>
              <PillButton label="close folder" name="Close folder" arrow="left" anchor="start" onClick={onClose} />
            </div>
            <h2 className={styles.name}>{folder.name}</h2>
          </header>

          {items && <IndexPicker items={items} active={active} onPick={pick} numbered={content.kind === "index"} />}

          <div ref={scroller} className={styles.scroller}>
            <article className={styles.page} key={active}>
              <Page content={content} active={active} />
              {content.kind === "index" && (
                <nav className={styles.prevNext} aria-label="Case studies">
                  <div className={styles.navSpot}>
                    {active > 0 && (
                      <PillButton label="previous" name="Previous case study" arrow="left" anchor="start" onClick={() => pick(active - 1)} />
                    )}
                  </div>
                  <div className={styles.navSpot}>
                    {active < content.items.length - 1 && (
                      <PillButton label="next" name="Next case study" arrow="right" anchor="end" onClick={() => pick(active + 1)} />
                    )}
                  </div>
                </nav>
              )}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

// The index as a dropdown: the current title, highlighted; a tap lists every title on
// ruled paper
function IndexPicker({
  items,
  active,
  onPick,
  numbered,
}: {
  items: string[];
  active: number;
  onPick: (k: number) => void;
  numbered: boolean;
}) {
  const [listOpen, setListOpen] = useState(false);
  return (
    <div className={styles.picker}>
      <button
        type="button"
        className={styles.pickerButton}
        aria-expanded={listOpen}
        aria-label={`Index, showing ${items[active]}`}
        onClick={() => setListOpen((o) => !o)}
      >
        {numbered && <span className={styles.num}>{two(active)}</span>}
        <span className={styles.current}>
          <span className={styles.mark}>{items[active]}</span>
        </span>
        <span className={styles.indexWord}>Index</span>
        <svg viewBox="0 0 12 12" className={styles.chevron} data-open={listOpen} aria-hidden="true">
          <path d="M2.5 4.5L6 8l3.5-3.5" />
        </svg>
      </button>
      {listOpen && (
        <ol className={styles.list}>
          {items.map((title, k) => (
            <li key={title}>
              <button
                type="button"
                className={styles.listItem}
                aria-current={k === active ? "true" : undefined}
                onClick={() => {
                  onPick(k);
                  setListOpen(false);
                }}
              >
                {numbered && <span className={styles.num}>{two(k)}</span>}
                <span className={k === active ? styles.mark : undefined}>{title}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// What the page holds for each kind of folder
function Page({ content, active }: { content: FolderContent; active: number }) {
  if (content.kind === "index") {
    return (
      <>
        <p className={styles.small}>
          {content.pageLabel} {two(active)}
        </p>
        <h1 className={styles.title}>{content.items[active]}</h1>
        <p className={styles.body}>{CASE_STUDY_LEDE}</p>
        {CASE_STUDY.map((block, n) =>
          "image" in block ? (
            <figure key={n} className={styles.figure}>
              <span className={styles.small}>{block.image}</span>
            </figure>
          ) : (
            <section key={n}>
              <h2 className={styles.heading}>{block.heading}</h2>
              {block.paragraphs.map((p) => (
                <p key={p} className={styles.body}>
                  {p}
                </p>
              ))}
            </section>
          ),
        )}
      </>
    );
  }
  if (content.kind === "resume") {
    return (
      <>
        <div className={styles.download}>
          <button type="button" className={styles.plainPill} aria-label="Download PDF (file TBD)">
            download pdf
          </button>
          <span className={styles.small}>PDF file TBD</span>
        </div>
        <h1 className={styles.title}>Resume</h1>
        <p className={styles.body}>Resume page TBD.</p>
      </>
    );
  }
  if (content.kind === "contact") {
    return (
      <>
        <p className={styles.body}>Short note TBD: what I&rsquo;m open to, my city and time zone.</p>
        <dl className={styles.links}>
          {["Email", "LinkedIn", "Behance", "Instagram"].map((what) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{what === "Email" ? EMAIL : "TBD"}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  }
  const hobby = content.items[active];
  return (
    <div className={styles.pile}>
      {[0, 1, 2].map((n) => (
        <div key={n} className={styles.polaroid} data-n={n}>
          <div className={styles.photo}>
            <span className={styles.small}>Photo TBD</span>
          </div>
          <p className={styles.caption}>{hobby}, TBD</p>
        </div>
      ))}
    </div>
  );
}
