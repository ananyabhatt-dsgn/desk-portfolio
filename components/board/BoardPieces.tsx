import type { BoardItem } from "@/lib/board-layout";
import styles from "./BoardPieces.module.css";

// The reusable notice board pieces (master doc, Notice board scene components). Each fills
// the box its DeskObject gives it. Words are in the handwriting font (La Belle Aurore).

// How wide a photo is on the board itself: small, so the board fetches small copies (30 Dec)
const ON_BOARD = "(max-width: 767px) 16vh, min(10vw, 15vh)";

// live: in the spread view, where a clip plays (on the board it shows its still)
export function BoardPiece({ item, live = false }: { item: BoardItem; live?: boolean }) {
  if (item.kind === "polaroid") return <Polaroid caption={item.caption} photo={item.photo} set={item.photoSet} video={item.video} live={live} />;
  if (item.kind === "sticky") return <StickyNote text={item.text} />;
  return <PlainSheet text={item.text} image={item.image} set={item.imageSet} lines={item.size === "a6" ? 9 : 4} />;
}

// 144 × 175: paper-bright frame, square photo with an 8px border at top and sides,
// handwritten caption (16px) in the deep bottom border, or none. A clip (15 Dec) shows its
// still with a small play mark on the board, and plays silently on a loop in the spread view.
export function Polaroid({ caption, photo, set, video, live = false }: { caption: string; photo?: string; set?: string; video?: string; live?: boolean }) {
  return (
    <div className={styles.polaroid}>
      <div className={styles.photo}>
        {video && live ? (
          <video src={video} poster={photo} autoPlay muted loop playsInline preload="auto" aria-label={caption || "A short clip"} />
        ) : photo ? (
          <img src={photo} srcSet={set} sizes={live ? "(max-width: 767px) 50vw, 34vw" : ON_BOARD} data-f={photo} alt={caption} decoding="async" />
        ) : (
          <span className={styles.small}>photo TBD</span>
        )}
        {video && !live && <span className={styles.play} aria-hidden="true" />}
      </div>
      {/* a longer caption (over 20 letters) goes smaller, on two lines (15 Dec, Ananya) */}
      <p className={styles.caption} data-long={caption.length > 20 || undefined}>
        {caption}
      </p>
    </div>
  );
}

// 125 × 125: sticky note yellow, handwriting 18px, up to about 20 words. Sticks without a pin.
export function StickyNote({ text }: { text: string }) {
  return (
    <div className={styles.sticky}>
      <p className={styles.hand}>{text}</p>
    </div>
  );
}

// Index card (208 × 125) or A6 sheet (172 × 243) of paper: handwriting on faint rules,
// or a printed image (a painting, a sketch)
export function PlainSheet({ text, image, set, lines }: { text?: string; image?: string; set?: string; lines: number }) {
  if (image) {
    return (
      <div className={styles.sheet}>
        <img src={image} srcSet={set} sizes={ON_BOARD} data-f={image} alt={text ?? ""} className={styles.print} />
      </div>
    );
  }
  return (
    <div className={styles.sheet}>
      {Array.from({ length: lines }, (_, n) => (
        <span key={n} className={styles.rule} style={{ top: `calc(${41 + n * 24} * var(--u))` }} aria-hidden="true" />
      ))}
      <p className={styles.hand}>{text}</p>
    </div>
  );
}
