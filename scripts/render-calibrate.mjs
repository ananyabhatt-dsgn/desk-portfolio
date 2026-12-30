// Rendered-images test (30 Nov): makes a rendered folder show its true colour.
// Reads the calibration renders (data/assets-source/render/out/folder-*-cal.png, rendered at the
// folders' own colours), puts them through the same grade the site's images get
// (render-finish.mjs), compares the paper in the middle of each flap with the folder's
// colour token, and saves the per-channel gain the next render applies to every folder
// (data/assets-source/render/calibration.json). Run it twice if the first match is not close.
// Usage: node scripts/render-calibrate.mjs
import sharp from "sharp";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const out = root + "data/assets-source/render/out/";
const calFile = root + "data/assets-source/render/calibration.json";
const tokens = readFileSync(root + "app/tokens.css", "utf8");
const token = (n) => tokens.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`))[1];
const FOLDERS = ["folder-projects", "folder-resume", "folder-half-baked"]; // three folders since 1 Dec

const lin = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const hexLin = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
import { grade as siteGrade } from "./render-grade.mjs";
const grade = (img) => siteGrade(img); // the exact grade the site's folder images get

// one gain per folder: each paper colour shifts its own way under the light and the grade
const old = existsSync(calFile) ? JSON.parse(readFileSync(calFile, "utf8")) : {};
const gains = { ...old };
for (let i = 0; i < FOLDERS.length; i++) {
  const f = out + `folder-${i}-cover-cal.png`;
  if (!existsSync(f)) continue;
  const { data, info } = await grade(sharp(f)).raw().toBuffer({ resolveWithObject: true });
  // a patch every flap covers (the lowest ends at y 384): folder x 200 to 400, y 200 to 290
  const sum = [0, 0, 0];
  let n = 0;
  for (let y = (200 + 182) * 2; y < (290 + 182) * 2; y += 2)
    for (let x = (200 + 40) * 2; x < (400 + 40) * 2; x += 2) {
      const o = (y * info.width + x) * info.channels;
      for (let c = 0; c < 3; c++) sum[c] += lin(data[o + c]);
      n++;
    }
  const got = sum.map((s) => s / n);
  const want = hexLin(token(FOLDERS[i]));
  const prev = old[i] ?? [1, 1, 1];
  gains[i] = want.map((w, c) => +(prev[c] * (w / got[c])).toFixed(4));
  console.log(FOLDERS[i], "wanted", want.map((v) => v.toFixed(3)), "got", got.map((v) => v.toFixed(3)));
}
writeFileSync(calFile, JSON.stringify(gains));
console.log("gains", JSON.stringify(gains));
