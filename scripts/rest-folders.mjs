// The folder test (16 Dec): the folders' pictures from the room itself (render-room.py
// MODE=pieces), so a touched folder is lit exactly as the desk frame it sits in. Each piece
// (back-i, cover-i) is laid into the site's own folder box (RENDER_BOX in FolderStack.tsx:
// drawing px -40, -182, 672 x 678, at 2 image px a drawing px), using the three box corners
// render-room.py measured through the film's desk camera, then graded as the film's frames.
// Writes public/render/folder-<i>-<back|cover>.webp (day, big screen).
// MATCH=1: until the last render, the desk frame on the site is the old film's, colour-matched
// to the old desk pictures; pieces/match.json is the measured curve from this render to it.
// Usage: [MATCH=1] node scripts/rest-folders.mjs [out-dir]
import sharp from "sharp";
import { existsSync, readFileSync } from "node:fs";
import { grade } from "./render-grade.mjs";

const root = new URL("../", import.meta.url).pathname;
// TAG: "", "-night", "-phone" or "-phone-night" (render-room.py MODE=pieces with NIGHT / PHONE)
const TAG = process.env.TAG ?? "";
const NIGHT = TAG.includes("night"), PHN = TAG.includes("phone") ? "-phone" : "";
const src = `${root}data/assets-source/render/out/room/pieces${TAG}/`;
const out = process.argv[2] ?? `${root}public/render/`;
const info = JSON.parse(readFileSync(src + "pieces.json", "utf8"));
const LUT = process.env.MATCH === "1" && existsSync(src + "match.json") ? JSON.parse(readFileSync(src + "match.json", "utf8")) : null;
export const matched = async (img) => {
  if (!LUT) return img;
  const { data, info: m } = await img.raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) if (i % m.channels < 3) data[i] = LUT[i % m.channels][data[i]];
  return sharp(data, { raw: { width: m.width, height: m.height, channels: m.channels } });
};
const OW = 1344, OH = 1356; // the site's folder pictures, 2 px a drawing px

for (const [name, [p0, p1, p2]] of Object.entries(info.corners).filter(([n]) => !n.endsWith("-lit"))) {
  const { data, info: im } = await sharp(src + name + ".png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // where the piece shows in the frame keep the exact shot; where something covers it (its
  // own flap, the folders above), the "-lit" shot, as it shows when they move away
  if (existsSync(src + name + "-lit.png")) {
    const lit = await sharp(src + name + "-lit.png").ensureAlpha().raw().toBuffer();
    // compared smoothed, so paper grain and noise don't flip the choice pixel by pixel
    const full = await sharp(src + "full.png").removeAlpha().blur(3).raw().toBuffer();
    const mine = await sharp(src + name + ".png").ensureAlpha().flatten({ background: "#000" }).blur(3).raw().toBuffer();
    const n = im.width * im.height, show = Buffer.alloc(n);
    for (let i = 0; i < n; i++) {
      const d = Math.abs(mine[i * 3] - full[i * 3]) + Math.abs(mine[i * 3 + 1] - full[i * 3 + 1]) + Math.abs(mine[i * 3 + 2] - full[i * 3 + 2]);
      show[i] = data[i * 4 + 3] > 250 && d < 18 ? 255 : 0;
    }
    // a little shrunk and softened, so the seam sits inside the shown part
    const soft = await sharp(show, { raw: { width: im.width, height: im.height, channels: 1 } }).median(9).blur(3).linear(1.6, -100).blur(2).raw().toBuffer();
    for (let i = 0; i < n; i++) {
      const k = data[i * 4 + 3] < 250 ? 1 : soft[i] / 255; // the piece's own soft edge stays exact
      for (let c = 0; c < 4; c++) data[i * 4 + c] = Math.round(data[i * 4 + c] * k + lit[i * 4 + c] * (1 - k));
    }
  }
  const out4 = Buffer.alloc(OW * OH * 4);
  // output px (u, v) -> box fraction (u / OW, v / OH) -> source px p0 + s (p1 - p0) + t (p2 - p0)
  const ax = (p1[0] - p0[0]) / OW, ay = (p1[1] - p0[1]) / OW, bx = (p2[0] - p0[0]) / OH, by = (p2[1] - p0[1]) / OH;
  for (let v = 0; v < OH; v++) {
    for (let u = 0; u < OW; u++) {
      const x = p0[0] + (u + 0.5) * ax + (v + 0.5) * bx - 0.5, y = p0[1] + (u + 0.5) * ay + (v + 0.5) * by - 0.5;
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const acc = [0, 0, 0, 0];
      for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
        const sx = x0 + dx, sy = y0 + dy;
        if (sx < 0 || sy < 0 || sx >= im.width || sy >= im.height) continue;
        const k = (sy * im.width + sx) * 4, a = data[k + 3] / 255;
        acc[0] += data[k] * a * w; acc[1] += data[k + 1] * a * w; acc[2] += data[k + 2] * a * w; acc[3] += a * w;
      }
      const o = (v * OW + u) * 4;
      if (acc[3] > 0.002) {
        out4[o] = Math.round(acc[0] / acc[3]); out4[o + 1] = Math.round(acc[1] / acc[3]); out4[o + 2] = Math.round(acc[2] / acc[3]);
        out4[o + 3] = Math.round(acc[3] * 255);
      }
    }
  }
  const [, part, i] = name.match(/^(back|cover)-(\d)$/);
  const img = sharp(out4, { raw: { width: OW, height: OH, channels: 4 } });
  const file = `folder-${i}-${part}${PHN}${NIGHT ? "-night" : ""}.webp`;
  await (await matched(grade(img, true, !NIGHT))).webp({ quality: 88, alphaQuality: 90 }).toFile(out + file);
  console.log("laid", name, "->", file);
}

// the folders' rest patch from the same render (the folder test only: since change 34 every
// patch is cut by rest-pictures.mjs from the room's own frame). PATCH=1
if (process.env.PATCH !== "1") process.exit(0);
const P = `${root}public/render/rest-folders.webp`, OLD = process.env.OLD_PATCH ?? P;
const box = JSON.parse(readFileSync(`${root}lib/rest.json`, "utf8")).desk.folders; // scene px
const [rx, ry] = info.region, k = (await sharp(src + "full.png").metadata()).width / info.region[2];
const PW = Math.round(box[2] * 2), PH = Math.round(box[3] * 2);
const alpha = await sharp(OLD).ensureAlpha().extractChannel(3).resize(PW, PH).raw().toBuffer();
const col = await (await matched(grade(sharp(src + "full.png").removeAlpha()
  .extract({ left: Math.round((box[0] - rx) * k), top: Math.round((box[1] - ry) * k), width: Math.round(box[2] * k), height: Math.round(box[3] * k) })
  .resize(PW, PH), false, true))).removeAlpha().raw().toBuffer();
const patch = Buffer.alloc(PW * PH * 4);
for (let i = 0; i < PW * PH; i++) { patch[i * 4] = col[i * 3]; patch[i * 4 + 1] = col[i * 3 + 1]; patch[i * 4 + 2] = col[i * 3 + 2]; patch[i * 4 + 3] = alpha[i]; }
await sharp(patch, { raw: { width: PW, height: PH, channels: 4 } }).webp({ quality: 90, alphaQuality: 90 }).toFile(P);
console.log("patch", PW, PH);
