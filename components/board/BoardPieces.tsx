import type { BoardItem } from "@/lib/board-layout";
import styles from "./BoardPieces.module.css";

// The reusable notice board pieces (master doc, Notice board scene components). Each fills
// the box its DeskObject gives it. Words are in the handwriting font (La Belle Aurore).

export function BoardPiece({ item }: { item: BoardItem }) {
  if (item.kind === "polaroid") return <Polaroid caption={item.caption} photo={item.photo} />;
  if (item.kind === "sticky") return <StickyNote text={item.text} />;
  return <PlainSheet text={item.text} image={item.image} lines={item.size === "a6" ? 9 : 4} />;
}

// 144 × 175: paper-bright frame, square photo with an 8px border at top and sides,
// handwritten caption (16px) in the deep bottom border
export function Polaroid({ caption, photo }: { caption: string; photo?: string }) {
  return (
    <div className={styles.polaroid}>
      <div className={styles.photo}>
        {photo ? <img src={photo} alt={caption} /> : <span className={styles.small}>photo TBD</span>}
      </div>
      <p className={styles.caption}>{caption}</p>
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
export function PlainSheet({ text, image, lines }: { text?: string; image?: string; lines: number }) {
  if (image) {
    return (
      <div className={styles.sheet}>
        <img src={image} alt={text ?? ""} className={styles.print} />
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
