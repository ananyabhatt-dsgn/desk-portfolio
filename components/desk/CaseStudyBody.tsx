import type { CaseStudy } from "./folderContent";
import styles from "./CaseStudyBody.module.css";

// One case study's words and pictures (8 Dec, from content/), shared by the full-screen
// reading view and the phone's folder page. Each passes its own type classes, so the
// type scale stays theirs; this adds only what both share: quotes, images, screens.
export type BodyClasses = { readonly [key: string]: string }; // small, heading, body, figure

export default function CaseStudyBody({ page, c }: { page: CaseStudy; c: BodyClasses }) {
  return (
    <>
      {page.lede && <p className={`${c.body} ${styles.lede}`}>{page.lede}</p>}
      {page.meta && <p className={`${c.small} ${styles.meta}`}>{page.meta}</p>}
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
              {b.text}
            </blockquote>
          );
        if (b.kind === "p")
          return (
            <p key={n} className={c.body}>
              {b.text}
            </p>
          );
        if (!("images" in b)) return null;
        return (
          <figure key={n} className={`${c.figure} ${styles.figure} ${b.kind === "phones" ? styles.phones : styles.wide}`}>
            <div className={styles.row} style={{ ["--n" as string]: b.images.length }}>
              {b.images.map((im) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={im.src} src={im.src} width={im.w} height={im.h} alt={b.kind === "image" ? b.caption : ""} loading="lazy" decoding="async" />
              ))}
            </div>
            {b.caption && <figcaption className={`${c.small} ${styles.caption}`}>{b.caption}</figcaption>}
          </figure>
        );
      })}
    </>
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
