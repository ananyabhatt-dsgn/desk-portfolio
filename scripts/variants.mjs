// Small, modern copies of the site's pictures (30 Dec, optimisation). Each picture gets AVIF
// copies at a few widths in public/o/, and the browser picks the one that fits its screen
// (lib/img.ts). The file name carries a fingerprint of the original, so browsers can keep a
// copy for a year: a changed picture gets a new name. Already-made copies are never remade.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const RECIPE = "1"; // raise to remake everything after a change to the settings below
export const made = new Set(); // every file in public/o/ still in use (relative to public/o)

// src: the original. name: where the copies go, e.g. "render/rest". widths: the sizes wanted
// (never larger than the original). crop: cut away the empty (see-through) edges first.
export async function variants(src, name, widths, { quality = 62, crop = false } = {}) {
  const bytes = readFileSync(src);
  const hash = createHash("sha1").update(RECIPE + quality + crop).update(bytes).digest("hex").slice(0, 8);
  const meta = await sharp(bytes).metadata();
  const turned = (meta.orientation ?? 1) >= 5;
  let W = turned ? meta.height : meta.width;
  let H = turned ? meta.width : meta.height;
  let cut = null;
  if (crop) cut = await inkBox(bytes);
  const full = { w: W, h: H };
  if (cut) [W, H] = [cut.width, cut.height];
  const sizes = [...new Set(widths.map((w) => Math.min(Math.round(w * (cut ? W / full.w : 1)), W)))].sort((a, b) => a - b);
  const base = (w, ext) => `${name}.${hash}.${w}.${ext}`;
  const make = async (w, ext) => {
    const rel = base(w, ext);
    const dest = `${root}public/o/${rel}`;
    made.add(rel);
    if (existsSync(dest)) return;
    mkdirSync(dirname(dest), { recursive: true });
    let img = sharp(bytes).rotate();
    if (cut) img = img.extract(cut);
    img = img.resize({ width: w });
    await (ext === "avif" ? img.avif({ quality, effort: 4 }) : img.webp({ quality: 86 })).toFile(dest);
  };
  for (const w of sizes) await make(w, "avif");
  // a cropped picture sits in a smaller box, so older browsers need a cropped copy as well
  if (cut) await make(sizes.at(-1), "webp");
  return { hash, sizes, w: W, h: H, alpha: !!meta.hasAlpha, crop: cut && [cut.left / full.w, cut.top / full.h, cut.width / full.w, cut.height / full.h].map((n) => +n.toFixed(6)) };
}

// The box around everything that isn't fully see-through
async function inkBox(bytes) {
  const { data, info } = await sharp(bytes).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [info.width, info.height, 0, 0];
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[y * info.width + x] > 0) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < x0) return null;
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

// A tiny blurred stand-in, small enough to travel inside the page itself
export const blur = async (src) =>
  `data:image/webp;base64,${(await sharp(src).rotate().resize({ width: 20 }).webp({ quality: 35 }).toBuffer()).toString("base64")}`;

// Run fn over a list, a few at a time
export async function pool(list, n, fn) {
  const queue = [...list];
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) await fn(queue.shift()); }));
}
