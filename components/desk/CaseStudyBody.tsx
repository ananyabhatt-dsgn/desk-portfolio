"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadPage, type CaseStudyBlock, type CaseStudySummary, type ContentImage } from "./folderContent";
import Lightbox from "./Lightbox";
import styles from "./CaseStudyBody.module.css";

// One case study's words and pictures (8 Dec, from content/), shared by the full-screen
// reading view and the phone's folder page. Each passes its own type classes, so the
// type scale stays theirs; this adds only what both share: quotes, images, screens.
// The project's own accent (from its deck) as a CSS variable, for the label, quotes,
// turning point and highlights, so the page and its slide pictures read as one piece
export const accentVars = (page: CaseStudySummary) =>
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

// The blocks cut into moments: each heading starts a new one, and whatever comes before the
// first heading is the opening (29 Dec rewrite: one moment of the story per section)
function sections(blocks: CaseStudyBlock[]) {
  const out: { b: CaseStudyBlock; n: number }[][] = [[]];
  blocks.forEach((b, n) => {
    if (b.kind === "heading" && out[out.length - 1].length) out.push([]);
    out[out.length - 1].push({ b, n });
  });
  return out.filter((g) => g.length);
}

type Zoom = { images: ContentImage[]; caption: string; phones: boolean; from: HTMLElement };

// Everything a page picture needs: copies for every screen, how wide it is drawn, and a tiny
// blurred stand-in that holds its place until it arrives (30 Dec), so a fast scroll never
// meets an empty box. big: how much of a big screen's width it takes; share: of a phone's.
export const picture = (im: ContentImage, big: number, share = 1) => ({
  src: im.src,
  srcSet: im.set,
  sizes: `(max-width: 767px) ${Math.round(100 * share)}vw, ${Math.ceil(big)}vw`,
  "data-f": im.src,
  width: im.w,
  height: im.h,
  style: im.blur ? { background: `url(${im.blur}) center / cover` } : undefined,
});

// A page's blocks, fetched when it is opened (app/data/pages)
function useBlocks(slug: string) {
  const [got, setGot] = useState<{ slug: string; blocks?: CaseStudyBlock[]; failed?: boolean }>({ slug });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setGot({ slug });
    loadPage(slug).then(
      (blocks) => live && setGot({ slug, blocks }),
      () => live && setGot({ slug, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [slug, attempt]);
  return { blocks: got.slug === slug ? got.blocks : undefined, failed: got.failed, retry: () => setAttempt((n) => n + 1) };
}

export default function CaseStudyBody({ page, c }: { page: CaseStudySummary; c: BodyClasses }) {
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const { blocks, failed, retry } = useBlocks(page.slug);
  // Pictures start loading three screens before they are reached, not as they come into view
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!blocks || !body.current) return;
    let root = body.current.parentElement;
    while (root && !/auto|scroll/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    const near = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLImageElement).loading = "eager";
          near.unobserve(e.target);
        }
      },
      { root, rootMargin: "300% 0px" },
    );
    body.current.querySelectorAll("img").forEach((i) => near.observe(i));
    return () => near.disconnect();
  }, [blocks]);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const close = useCallback(() => {
    const from = zoomRef.current?.from;
    setZoom(null);
    from?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={body} className={styles.body} style={accentVars(page)}>
      {page.hero && page.hero !== page.title && <h2 className={`${c.heading} ${styles.hero}`}>{page.hero}</h2>}
      {page.lede && <p className={`${c.body} ${styles.lede}`}>{page.lede}</p>}
      {page.meta && <p className={`${c.small} ${styles.meta}`}>{metaLines(page.meta)}</p>}
      {!blocks && (
        <div className={`${c.body} ${styles.waiting}`} role="status">
          {failed ? (
            <button type="button" className={styles.deckPill} onClick={(e) => {
                // the button goes away, so focus stays with the page it is on
                e.currentTarget.closest<HTMLElement>('[tabindex="-1"], [role="dialog"]')?.focus({ preventScroll: true });
                retry();
              }}>
              try again
            </button>
          ) : (
            "Opening the page"
          )}
        </div>
      )}
      {sections(blocks ?? []).map((group, g) => (
        <section key={g} className={page.hero ? styles.moment : styles.plain}>
      {group.map(({ b, n }) => {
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
        if (b.kind === "prototype")
          return page.prototype ? (
            // The clickable prototype in Figma, in a new tab (29 Dec rewrite)
            <p key={n} className={styles.protoSpot}>
              <a className={styles.deckPill} href={page.prototype} target="_blank" rel="noopener">
                open the prototype
              </a>
            </p>
          ) : null;
        if (b.kind === "compare")
          return (
            <div key={n} className={styles.compare} role="img" aria-label={`${b.before} steps before, ${b.after} taps with ${page.slug}`}>
              {[
                { count: b.before, label: `${b.before} steps`, now: false },
                { count: b.after, label: `${b.after} taps`, now: true },
              ].map((r) => (
                <div key={r.label} className={`${styles.compareRow} ${r.now ? styles.compareNow : ""}`}>
                  <span className={styles.dots} aria-hidden="true">
                    {Array.from({ length: r.count }, (_, k) => (
                      <span key={k} className={styles.dot} />
                    ))}
                  </span>
                  <span className={`${c.body} ${styles.compareLabel}`}>{r.label}</span>
                </div>
              ))}
            </div>
          );
        if (b.kind === "steps")
          // The moments as text, not a picture, so they stay readable at any size (29 Dec)
          return (
            <ol key={n} className={styles.steps}>
              {b.steps.map((st, k) => (
                <li key={st.name} className={`${styles.step} ${st.key ? styles.stepKey : ""}`} style={{ ["--k" as string]: k }}>
                  <span className={styles.stepNum} aria-hidden="true">
                    {k + 1}
                  </span>
                  <span className={`${c.body} ${styles.stepName}`}>{st.name}</span>
                  <span className={`${c.small} ${styles.stepWhen}`}>{st.when}</span>
                </li>
              ))}
            </ol>
          );
        if (b.kind === "stats")
          return (
            <div key={n} className={styles.stats}>
              {b.stats.map((st) => (
                <p key={st.value} className={styles.stat}>
                  <span className={styles.statValue}>{st.value}</span>
                  <span className={`${c.body} ${styles.statLabel}`}>{st.label}</span>
                </p>
              ))}
            </div>
          );
        if (b.kind === "todo")
          return (
            <div key={n} className={`${c.small} ${styles.todo}`}>
              {b.text}
            </div>
          );
        if (!("images" in b)) return null;
        return (
          <figure key={n} className={`${c.figure} ${styles.figure} ${b.kind === "phones" ? styles.phones : styles.wide} ${"narrow" in b && b.narrow ? styles.narrow : ""}`}>
            <button
              type="button"
              className={`${styles.row} ${styles.zoom}`}
              style={{ ["--n" as string]: "stack" in b && b.stack ? 1 : b.images.length }}
              aria-label={`Enlarge: ${b.caption || b.alt || "image"}`}
              onClick={(e) => setZoom({ images: b.images, caption: b.caption, phones: b.kind === "phones", from: e.currentTarget })}
            >
              {b.images.map((im) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={im.src}
                  {...(b.kind === "phones"
                    ? picture(im, b.images.length > 1 ? 20 : 25, 1 / b.images.length)
                    : picture(im, (b.narrow ? 33 : 62.5) / (b.stack ? 1 : b.images.length), b.stack ? 1 : 1 / b.images.length))}
                  alt={b.alt ?? (b.kind === "image" ? b.caption : "")}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </button>
            {b.caption && <figcaption className={`${c.small} ${styles.caption}`}>{b.caption}</figcaption>}
          </figure>
        );
      })}
        </section>
      ))}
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
export function CoverRow({ page, className }: { page: CaseStudySummary; className?: string }) {
  if (!page.cover?.length) return null;
  return (
    <div className={`${styles.row} ${styles.cover} ${className ?? ""}`} style={{ ["--n" as string]: page.cover.length }}>
      {page.cover.map((im) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={im.src} {...picture(im, 36 / page.cover!.length, 1 / page.cover!.length)} alt="" decoding="async" />
      ))}
    </div>
  );
}
