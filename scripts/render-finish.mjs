// Rendered-images test (29 Nov): turns Blender's renders (assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "assets-source/render/out/";
const out = root + "public/render/";

import { grade } from "./render-grade.mjs";
import { existsSync as has } from "node:fs";
// By day an object comes in two passes: "-lit" (the object in the window light) laid over
// its shadow pass (the object and its shadow on the desk)
const withLit = async (name) => {
  const shadow = src + name + ".png", lit = src + name + "-lit.png";
  if (!has(lit)) return sharp(shadow);
  return sharp(await sharp(shadow).composite([{ input: lit }]).png().toBuffer());
};
await grade(sharp(src + "bg.png").removeAlpha(), false).webp({ quality: 86 }).toFile(out + "bg.webp");
await grade(await withLit("lamp")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");
// The phone desk (3 Dec), when rendered (PHONE=1)
if (has(src + "bg-phone.png")) {
  await grade(sharp(src + "bg-phone.png").removeAlpha(), false).webp({ quality: 84 }).toFile(out + "bg-phone.webp");
  await grade(await withLit("lamp-phone")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp-phone.webp");
}

// The day light now comes from the scene itself (a real window in the render, 30 Nov), so
// no light layers are painted on afterwards. Day and night share one grade (render-grade.mjs).
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case", "badge-sleeve", "specs", "badge-hang-case", "badge-hang-clip", "badge-hang-strap"];
for (let i = 0; i < 3; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (let i = 0; i < 3; i++) if (has(src + `folder-${i}-back-phone.png`)) objects.push(`folder-${i}-back-phone`, `folder-${i}-cover-phone`);
for (const f of objects) {
  await grade(await withLit(f)).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
for (const f of ["bg", "lamp", "bg-phone", "lamp-phone", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  const img = f.startsWith("bg") ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}

// The notice board (30 Nov): its layers by day and at night. The card layer is the light on
// white cards, laid over the live cards (multiply): the cards' own white taken out, no grade.
for (const t of ["", "-night"]) {
  for (const f of ["board-wall", "board-board", "board-desk", "board-lamp"]) {
    const p = src + f + t + ".png";
    if (!has(p)) continue;
    const img = f === "board-wall" ? grade(sharp(p).removeAlpha(), false) : grade(sharp(p));
    await img.webp({ quality: 86, alphaQuality: 90 }).toFile(out + f + t + ".webp");
  }
  const c = src + "board-cards" + t + ".png";
  if (has(c)) {
    await sharp(c).linear([1 / 0.85, 1 / 0.85, 1 / 0.85, 1], [0, 0, 0, 0]).webp({ quality: 84, alphaQuality: 90 }).toFile(out + "board-cards" + t + ".webp");
  }
}

// The open folder's light (3 Dec): the window by day and the lamp at night, falling on
// plain paper where the spread lies open. The site multiplies it over the spread, so it is
// softened here: the darkest shade keeps about 78% of the light by day and 55% at night, so
// the pages stay easy to read.
if (has(src + "spread-lit.png")) {
  await sharp(src + "spread-lit.png").removeAlpha().linear([0.375, 0.375, 0.375], [165.75, 165.75, 165.75]).webp({ quality: 82 }).toFile(out + "spread-light.webp");
}
if (has(src + "spread-night.png")) {
  await sharp(src + "spread-night.png").removeAlpha().linear([0.55, 0.55, 0.55], [114.75, 114.75, 114.75]).webp({ quality: 82 }).toFile(out + "spread-light-night.webp");
}
