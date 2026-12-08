import { cssVar, PH, PW, STICKERS, stickerSrc } from "./geometry";
import styles from "./OpenSketchbook.module.css";

// The front cover (8 Dec, chosen): matte black, no label, Ananya's four "made by a human"
// stickers in layout C. The sticker pictures are other artists' designs: credit or
// permission is needed before the site goes live (docs/sketchbook-brief.md).
export default function Cover() {
  return (
    <div className={styles.cover}>
      {STICKERS.map((s) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={s.name}
          className={styles.sticker}
          src={stickerSrc(s.name)}
          alt=""
          draggable={false}
          style={{
            left: `calc(${s.x - s.w / 2} * var(--u))`,
            top: `calc(${s.y - s.w / 2} * var(--u))`,
            width: `calc(${s.w} * var(--u))`,
            transform: `rotate(${s.r}deg)`,
          }}
        />
      ))}
    </div>
  );
}

// The same cover as a picture, for the canvas that draws it turning over
export async function coverPicture(): Promise<HTMLCanvasElement> {
  const k = 2; // canvas px per page px
  const c = document.createElement("canvas");
  c.width = PW * k;
  c.height = PH * k;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = cssVar("--sb-cover");
  ctx.fillRect(0, 0, c.width, c.height);
  const imgs = await Promise.all(
    STICKERS.map(
      (s) =>
        new Promise<HTMLImageElement | null>((done) => {
          const img = new Image();
          img.onload = () => done(img);
          img.onerror = () => done(null);
          img.src = stickerSrc(s.name);
        }),
    ),
  );
  STICKERS.forEach((s, i) => {
    const img = imgs[i];
    if (!img) return;
    ctx.save();
    ctx.translate(s.x * k, s.y * k);
    ctx.rotate((s.r * Math.PI) / 180);
    ctx.drawImage(img, (-s.w / 2) * k, (-s.w / 2) * k, s.w * k, s.w * k);
    ctx.restore();
  });
  return c;
}
