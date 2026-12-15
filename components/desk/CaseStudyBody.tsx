"use client";

import { useCallback, useRef, useState } from "react";
import type { CaseStudy, ContentImage } from "./folderContent";
import Lightbox from "./Lightbox";
import styles from "./CaseStudyBody.module.css";

// One case study's words and pictures (8 Dec, from content/), shared by the full-screen
// reading view and the phone's folder page. Each passes its own type classes, so the
// type scale stays theirs; this adds only what both share: quotes, images, screens.
// The project's own accent (from its deck) as a CSS variable, for the label, quotes,
// turning point and highlights, so the page and its slide pictures read as one piece
export const accentVars = (page: CaseStudy) =>
  (page.accent ? { ["--cs" as string]: page.accent } : {}) as React.CSSProperties;

// ==words== in the text become a highlight in the accent colour
export function rich(text: string) {
  return text.split(/==(.+?)==/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className={styles.hl}>
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

// The meta line ("Semester project · Solo · 2026") as one fact per line: no middle dots in
// copy (decision log, 30 Oct; 15 Dec design review)
export function metaLines(text: string) {
  return text.split(/\s*·\s*/).map((part, i) => (
    <span key={i} className={styles.metaLine}>
      {part}
    </span>
  ));
}

export type BodyClasses = { readonly [key: string]: string }; // small, heading, body, figure

type Zoom = { images: ContentImage[]; caption: string; phones: boolean; from: HTMLElement };

export default function CaseStudyBody({ page, c }: { page: CaseStudy; c: BodyClasses }) {
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const close = useCallback(() => {
    const from = zoomRef.current?.from;
    setZoom(null);
    from?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={styles.body} style={accentVars(page)}>
      {page.lede && <p className={`${c.body} ${styles.lede}`}>{page.lede}</p>}
      {page.meta && <p className={`${c.small} ${styles.meta}`}>{metaLines(page.meta)}</p>}
      {page.blocks.map((b, n) => {
        if (b.kind === "heading")
          return (
            <h2 key={n} className={c.heading}>
              {b.text}
            </h2>
          );
        if (b.kind === "quote")
          return (
            <blockquote key={n} className={styles.quote}>
              {rich(b.text)}
            </blockquote>
          );
        if (b.kind === "part")
          return (
            <div key={n} className={styles.part}>
              <p className={`${c.small} ${styles.turnLabel}`}>My part</p>
              <p className={`${c.body} ${styles.partText}`}>{rich(b.text)}</p>
            </div>
          );
        if (b.kind === "turn")
          return (
            <div key={n} className={styles.turn}>
              <p className={`${c.small} ${styles.turnLabel}`}>Turning point</p>
              <p className={styles.turnText}>{rich(b.text)}</p>
            </div>
          );
        if (b.kind === "p")
          return (
            <p key={n} className={c.body}>
              {rich(b.text)}
            </p>
          );
        if (!("images" in b)) return null;
        return (
          <figure key={n} className={`${c.figure} ${styles.figure} ${b.kind === "phones" ? styles.phones : styles.wide}`}>
            <button
              type="button"
              className={`${styles.row} ${styles.zoom}`}
              style={{ ["--n" as string]: b.images.length }}
              aria-label={`Enlarge: ${b.caption || "image"}`}
              onClick={(e) => setZoom({ images: b.images, caption: b.caption, phones: b.kind === "phones", from: e.currentTarget })}
            >
              {b.images.map((im) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={im.src} src={im.src} width={im.w} height={im.h} alt={b.kind === "image" ? b.caption : ""} loading="lazy" decoding="async" />
              ))}
            </button>
            {b.caption && <figcaption className={`${c.small} ${styles.caption}`}>{b.caption}</figcaption>}
          </figure>
        );
      })}
      {page.deck && (
        // The full original deck, opened in a new tab so it can be read or saved (9 Dec)
        <div className={styles.deck}>
          <p className={`${c.body} ${styles.deckText}`}>This is the short version. The full deck has every slide.</p>
          <a className={styles.deckPill} href={page.deck.src} target="_blank" rel="noopener">
            view full deck
          </a>
          <p className={`${c.small} ${styles.deckSize}`}>PDF, {page.deck.size}</p>
        </div>
      )}
      {zoom && <Lightbox images={zoom.images} caption={zoom.caption} phones={zoom.phones} onClose={close} />}
    </div>
  );
}

// The cover on the folder's preview page: the first screens, side by side
export function CoverRow({ page, className }: { page: CaseStudy; className?: string }) {
  if (!page.cover?.length) return null;
  return (
    <div className={`${styles.row} ${styles.cover} ${className ?? ""}`} style={{ ["--n" as string]: page.cover.length }}>
      {page.cover.map((im) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={im.src} src={im.src} width={im.w} height={im.h} alt="" decoding="async" />
      ))}
    </div>
  );
}
