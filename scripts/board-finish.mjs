// The notice board's layers only, exactly as render-finish.mjs makes them (16 Dec, the final
// render: render-finish.mjs would also remake the desk pictures from the old separate renders).
// Usage (after render-room.py MODE=board): node scripts/board-finish.mjs
import sharp from "sharp";
import { grade } from "./render-grade.mjs";
import { existsSync as has } from "node:fs";
const root = new URL("../", import.meta.url).pathname;
const src = root + "data/assets-source/render/out/", out = root + "public/render/";
for (const t of ["", "-night", "-phone", "-phone-night"]) {
  for (const f of ["board-wall", "board-board", "board-desk", "board-lamp"]) {
    const p = src + f + t + ".png";
    if (!has(p)) continue;
    const sunny = !t.includes("night");
    const img = f === "board-wall" ? grade(sharp(p).removeAlpha(), false, sunny) : grade(sharp(p), true, sunny);
    await img.webp({ quality: 86, alphaQuality: 90 }).toFile(out + f + t + ".webp");
  }
  const c = src + "board-cards" + t + ".png";
  if (has(c)) await sharp(c).linear([1 / 0.85, 1 / 0.85, 1 / 0.85, 1], [0, 0, 0, 0]).webp({ quality: 84, alphaQuality: 90 }).toFile(out + "board-cards" + t + ".webp");
  console.log("board", t || "day");
}
