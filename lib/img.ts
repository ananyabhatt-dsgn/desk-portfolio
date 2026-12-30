import MADE from "./images.generated.json";

// Which copy of a picture to show (30 Dec, optimisation). Every desk and board picture has
// small modern copies at a few widths (scripts/optimise-images.mjs); the browser picks the one
// that fits the screen from `srcSet` and `sizes`. A browser too old for them falls back to the
// original (data-f, handled by the small script in app/layout.tsx).

type Entry = [hash: string, widths: number[], crop?: number[]];
const ALL = MADE as unknown as Record<string, Entry>;
const entry = (path: string) => ALL[path.replace(/^\//, "")];
const stem = (path: string) => path.replace(/^\//, "").replace(/\.\w+$/, "");

// How a view turns its own px into screen size: [px per 1vw, px per 1vh], as its --u does
export const VIEW = {
  desk: [14.72, 9.2],
  deskPhone: [3.9, 7.5],
  open: [12.8, 8], // open folder, ID card, sketchbook
  board: [12.8, 8.8],
  boardPhone: [Infinity, 8],
} as const;
export type View = keyof typeof VIEW;

export function sizesFor(px: number, view: View) {
  const [w, h] = VIEW[view];
  const tall = `${+(px / h).toFixed(1)}vh`;
  return w === Infinity ? tall : `min(${+(px / w).toFixed(1)}vw, ${tall})`;
}

// Everything an <img> needs. px: how wide it is drawn, in its view's own px.
export function img(path: string, px: number, view: View) {
  const e = entry(path);
  if (!e) return { src: path };
  const [hash, widths, crop] = e;
  const url = (w: number, ext = "avif") => `/o/${stem(path)}.${hash}.${w}.${ext}`;
  const original = crop ? url(widths[widths.length - 1], "webp") : path;
  return {
    src: original,
    srcSet: widths.map((w) => `${url(w)} ${w}w`).join(", "),
    sizes: sizesFor(px, view),
    "data-f": original,
  };
}

// One address, for drawings (SVG) that can't choose: the full size copy
export function href(path: string) {
  const e = entry(path);
  return e ? `/o/${stem(path)}.${e[0]}.${e[1][e[1].length - 1]}.avif` : path;
}

// Pictures that were mostly empty are saved cropped: where the cropped one goes in the box the
// whole one filled
export function cropped(path: string, [x, y, w, h]: readonly number[]): [number, number, number, number] {
  const c = entry(path)?.[2];
  return c ? [x + c[0] * w, y + c[1] * h, c[2] * w, c[3] * h] : [x, y, w, h];
}

// Fetch and unpack a picture ahead of time, so it shows at once when its turn comes
const warmed = new Map<string, Promise<void>>();
export function warm(attrs: { src?: string; srcSet?: string; sizes?: string }): Promise<void> {
  const key = attrs.srcSet || attrs.src || "";
  if (!key || typeof window === "undefined") return Promise.resolve();
  let p = warmed.get(key);
  if (!p) {
    const i = new Image();
    if (attrs.sizes) i.sizes = attrs.sizes;
    if (attrs.srcSet) i.srcset = attrs.srcSet;
    else i.src = attrs.src!;
    p = i.decode().then(() => {}, () => void warmed.delete(key));
    warmed.set(key, p);
  }
  return p;
}
export const warmHref = (path: string) => warm({ src: href(path) });
