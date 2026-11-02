"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toggleTheme, useTheme } from "@/lib/useTheme";
import { CASE_STUDY, CASE_STUDY_LEDE } from "./folderContent";
import PillButton from "./PillButton";
import styles from "./ReadingView.module.css";

// Full-screen reading (master doc Open decisions item 15 step 3). The preview page widens
// to full screen from its own place (0.45s) while the desk and folder blur under an ink
// scrim. Paper sheet 840px wide, bleeding off the bottom edge; text column 680px; images
// 800px. Type scale from §3: title 64, section heading 32, body 18 / 1.6, small 13.
// × top right and Esc go back to the open folder; Previous / Next case study sit at the
// sides as expanding pills (← → keys too); settings top left. The reading view itself
// carries no hard shadows; only its controls do.

export default function ReadingView({
  label,
  title,
  closing,
  previewRect,
  onClose,
  onPrev,
  onNext,
}: {
  label: string;
  title: string;
  closing: boolean;
  previewRect: () => DOMRect | null; // where the preview page sits, to grow from and shrink back to
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [state, setState] = useState<"start" | "open" | "closing">("start");
  const [scrolling, setScrolling] = useState(false);
  const [swapped, setSwapped] = useState(false); // moved on with Previous / Next
  const firstTitle = useRef(title);
  const scroller = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(scrollTimer.current), []);

  // Clip the full sheet down to the preview page's rectangle
  const clipToPreview = () => {
    const from = previewRect();
    const s = sheet.current?.getBoundingClientRect();
    if (!from || !s || !sheet.current) return;
    sheet.current.style.setProperty(
      "--from",
      `inset(${from.top - s.top}px ${s.right - from.right}px ${s.bottom - from.bottom}px ${from.left - s.left}px)`,
    );
  };

  useLayoutEffect(() => {
    clipToPreview();
    scroller.current?.focus({ preventScroll: true });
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
    clipToPreview();
    setState("closing");
  }, [closing]);

  // A new case study starts at the top
  useEffect(() => {
    if (title === firstTitle.current && !swapped) return;
    setSwapped(true);
    scroller.current?.scrollTo({ top: 0 });
  }, [title, swapped]);

  // The scroll bar shows only while the page is moving
  const onScroll = () => {
    setScrolling(true);
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => setScrolling(false), 700);
  };

  return (
    <div className={styles.reading} data-state={state}>
      <div className={styles.scrim} />
      <div
        ref={scroller}
        className={styles.scroller}
        data-scrolling={scrolling}
        onScroll={onScroll}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <article ref={sheet} className={styles.sheet}>
          <div key={title} className={`${styles.content} ${swapped ? styles.swapped : ""}`}>
            <p className={styles.small}>{label}</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lede}>{CASE_STUDY_LEDE}</p>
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
          </div>
        </article>
      </div>

      <div className={`${styles.controls} ${styles.settings}`}>
        <MusicButton />
        <BulbButton />
      </div>
      <button
        type="button"
        className={`${styles.controls} ${styles.round} ${styles.close}`}
        aria-label="Close (Esc)"
        data-tooltip="Close (Esc)"
        onClick={onClose}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      {onPrev && (
        <div className={`${styles.controls} ${styles.side} ${styles.prev}`}>
          <PillButton label="previous case study" name="Previous case study" arrow="left" anchor="start" onClick={onPrev} />
        </div>
      )}
      {onNext && (
        <div className={`${styles.controls} ${styles.side} ${styles.next}`}>
          <PillButton label="next case study" name="Next case study" arrow="right" anchor="end" onClick={onNext} />
        </div>
      )}
    </div>
  );
}

// Settings (master doc Components, §7): state shown by the icon's shape.
// Music comes in Step 8, so the speaker stays in its "off" state for now.
function MusicButton() {
  return (
    <button type="button" className={styles.round} aria-label="Music on" data-tooltip="Music on">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
        <path d="M16 9.5l5 5M21 9.5l-5 5" />
      </svg>
    </button>
  );
}

// The bulb: outline in the light theme (lamp off), filled in the dark theme (lamp on)
function BulbButton() {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      className={styles.round}
      aria-label={dark ? "Light mode" : "Dark mode"}
      data-tooltip="Dark mode"
      data-tooltip-dark="Light mode"
      onClick={toggleTheme}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2v.5h5v-.5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"
          className={dark ? styles.filled : undefined}
        />
        <path d="M9.5 19h5M10.5 21.5h3" />
      </svg>
    </button>
  );
}
