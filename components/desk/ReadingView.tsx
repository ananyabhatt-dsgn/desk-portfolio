"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CaseStudySummary } from "./folderContent";
import CaseStudyBody, { accentVars } from "./CaseStudyBody";
import cs from "./CaseStudyBody.module.css";
import PillButton from "./PillButton";
import { CloseButton, Settings } from "./ViewControls";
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
  page,
  closing,
  previewRect,
  onClose,
  onPrev,
  onNext,
}: {
  label: string;
  title: string;
  page: CaseStudySummary;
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
    // the settled sheet has no clip, and a browser cannot shrink from none: put the full-size
    // one back first, then let it close down to the preview
    const s = sheet.current;
    if (s) {
      s.style.transition = "none";
      s.style.clipPath = "inset(0 0 0 0)";
      void getComputedStyle(s).clipPath;
      s.style.transition = s.style.clipPath = "";
    }
    setState("closing");
  }, [closing]);

  // A new case study starts at the top
  useEffect(() => {
    if (title === firstTitle.current && !swapped) return;
    setSwapped(true);
    scroller.current?.scrollTo({ top: 0 });
  }, [title, swapped]);

  // Once the sheet has grown it no longer needs its clip: a clip on a sheet this tall asks for
  // more picture memory than some browsers give, and parts of the page went missing (30 Dec)
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (state !== "open") return setSettled(false);
    const t = setTimeout(() => setSettled(true), 700);
    return () => clearTimeout(t);
  }, [state]);

  // The scroll bar shows only while the page is moving
  const onScroll = () => {
    setScrolling(true);
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => setScrolling(false), 700);
  };

  return (
    <div className={styles.reading} data-state={state} data-settled={(settled && state === "open") || undefined}>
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
            <p className={`${styles.small} ${cs.kicker}`} style={accentVars(page)}>
              {label}
            </p>
            <h1 className={styles.title}>{title}</h1>
            <CaseStudyBody page={page} c={styles} />
          </div>
        </article>
      </div>

      <Settings className={styles.controls} />
      <CloseButton className={styles.controls} onClick={onClose} />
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
