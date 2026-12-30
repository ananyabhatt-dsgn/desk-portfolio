"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { ContentImage } from "./folderContent";
import { CloseButton } from "./ViewControls";
import styles from "./Lightbox.module.css";

// Zoom for case study pictures (8 Dec). A slide or a row of screens opens over everything,
// fitted to the screen. A click on a slide shows it at full size (drag the page to move
// around); a row of screens scrolls sideways on a phone. × , Esc or a click on the dark
// edge closes it and puts focus back on the picture. Esc closes only this, not the page.
export default function Lightbox({
  images,
  caption,
  phones,
  onClose,
}: {
  images: ContentImage[];
  caption: string;
  phones: boolean;
  onClose: () => void;
}) {
  const [full, setFull] = useState(false);
  const [shown, setShown] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const raf = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        // Keep the page's own Esc and arrow keys from firing underneath
        e.stopImmediatePropagation();
        if (e.key === "Escape") onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={box}
      className={styles.box}
      data-shown={shown}
      data-full={full}
      data-phones={phones}
      role="dialog"
      aria-modal="true"
      aria-label={caption || "Enlarged image"}
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.stage} onClick={(e) => e.target === e.currentTarget && onClose()}>
        {phones ? (
          <div
            className={styles.phones}
            style={{ "--row": images.reduce((sum, im) => sum + im.w / im.h, 0), "--gaps": images.length - 1 } as CSSProperties}
            onClick={(e) => e.target === e.currentTarget && onClose()}>
            {images.map((im) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={im.src} src={im.zoom ?? im.src} data-f={im.src} width={im.w} height={im.h} style={{ "--shape": im.w / im.h } as CSSProperties} alt="" />
            ))}
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.wide}
            src={images[0].zoom ?? images[0].src}
            data-f={images[0].src}
            style={images[0].blur ? { background: `url(${images[0].blur}) center / cover` } : undefined}
            width={images[0].w}
            height={images[0].h}
            alt={caption}
            onClick={() => setFull((f) => !f)}
          />
        )}
      </div>
      {caption && <p className={styles.caption}>{caption}</p>}
      <CloseButton className={styles.close} onClick={onClose} />
    </div>,
    document.body,
  );
}
