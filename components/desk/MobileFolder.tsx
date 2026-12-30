"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FOLDERS } from "./FolderStack";
import { CONTACT_NOTE, RESUME_PDF, type FolderContent } from "./folderContent";
import CaseStudyBody, { accentVars } from "./CaseStudyBody";
import cs from "./CaseStudyBody.module.css";
import { ContactLinks, ResumePage } from "./FolderPages";
import PillButton from "./PillButton";
import { Settings } from "./ViewControls";
import { syncAddress } from "@/lib/address";
import styles from "./MobileFolder.module.css";

// A folder on the phone (master doc Build notes, Mobile 3): a tap on a tab opens the folder
// straight into the reading view, growing from its place in the stack to full screen
// (0.48s). Top bar: "close folder" and the folder name; below it the index as a dropdown
// on ruled paper with the current title highlighted; the page fills the width and
// scrolls, with previous / next at its end. Content is placeholder, marked TBD.

const two = (k: number) => String(k + 1).padStart(2, "0");

export default function MobileFolder({
  index,
  content,
  from,
  closing,
  onClose,
  startPage = 0,
}: {
  index: number;
  content: FolderContent; // fetched before the folder opens (DeskScene)
  from: () => DOMRect | null; // the folder in the stack, to grow from and shrink back to
  closing: boolean;
  onClose: () => void;
  startPage?: number; // a direct link opens the folder at this page (29 Dec)
}) {
  const folder = FOLDERS[index];
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [active, setActive] = useState(startPage);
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
  const items = content.kind === "index" ? content.items : null;

  // The address follows the case study on screen, so it can be copied and shared (29 Dec)
  const slug = content.kind === "index" ? content.pages[active]?.slug : undefined;
  useEffect(() => {
    syncAddress(slug);
  }, [slug]);
  useEffect(() => () => syncAddress(undefined), []);

  return (
    <div className={styles.layer} data-state={state}>
      <div
        ref={panel}
        className={styles.panel}
        style={{ "--folder": folder.colour, "--hl": content.highlight, "--page": `url("/render/page-folder-${index}-phone.webp")` } as React.CSSProperties}
        role="dialog"
        aria-label={`${folder.name} folder`}
        tabIndex={-1}
      >
        <div className={styles.inner}>
          <header className={styles.bar}>
            <div className={styles.closeSpot}>
              <PillButton label="close folder" name="Close folder" arrow="left" anchor="start" onClick={onClose} />
            </div>
            {/* Settings (music, light/dark), as in every view (3 Dec). The folder's name
                moves into the index button; a folder without an index keeps it here. */}
            {!items && <h2 className={styles.name}>{folder.name}</h2>}
            <Settings className={styles.barSettings} />
          </header>

          {items && <IndexPicker items={items} tags={content.kind === "index" ? content.tags : []} active={active} onPick={pick} numbered={content.kind === "index"} folder={folder.name} />}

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
  tags,
  active,
  onPick,
  numbered,
  folder,
}: {
  folder: string;
  items: string[];
  tags: string[];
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
        aria-label={`${folder} index, showing ${items[active]}`}
        onClick={() => setListOpen((o) => !o)}
      >
        {numbered && <span className={styles.num}>{two(active)}</span>}
        <span className={styles.current}>
          <span className={styles.mark}>{items[active]}</span>
        </span>
        <span className={styles.indexWord}>{folder}</span>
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
                <span className={styles.listText}>
                  <span className={k === active ? styles.mark : undefined}>{title}</span>
                  {tags[k] && <span className={styles.listTag}>{tags[k]}</span>}
                </span>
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
        {/* The folder's one-line note (Explorations, 9 Dec), above every page */}
        {content.note && <p className={`${styles.small} ${styles.folderNote}`}>{content.note}</p>}
        <p className={`${styles.small} ${cs.kicker}`} style={accentVars(content.pages[active])}>
          {content.pageLabel} {two(active)}
        </p>
        <h1 className={styles.title}>{content.items[active]}</h1>
        <CaseStudyBody page={content.pages[active]} c={styles} />
      </>
    );
  }
  if (content.kind === "resume") {
    return (
      <>
        <div className={styles.download}>
          <a className={styles.plainPill} href={RESUME_PDF} download="Ananya Bhatt resume.pdf">
            download pdf
          </a>
        </div>
        <ResumePage phone />
        {/* contact details at the end of the resume (1 Dec: the Contact folder folded in) */}
        <p className={styles.body}>{CONTACT_NOTE}</p>
        <ContactLinks phone />
      </>
    );
  }
  return null;
}
