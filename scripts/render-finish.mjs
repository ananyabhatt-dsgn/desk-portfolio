// Rendered-images test (29 Nov): turns Blender's renders (data/assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "data/assets-source/render/out/";
const out = root + "public/render/";

import { grade } from "./render-grade.mjs";
import { existsSync as has } from "node:fs";
// By day an object comes in two passes: "-lit" (the object in the window light) laid over
// its shadow pass (the object and its shadow on the desk)
const withLit = async (name) => {
  const lit = src + name + "-lit.png";
  const shadow = await ownShadow(name);
  if (!has(lit)) return sharp(shadow);
  return sharp(await sharp(shadow).composite([{ input: lit }]).png().toBuffer());
};
// The shadow pass is rendered with the window in place (4 Dec), so it holds the window's
// shadow as well as the object's. "-win" is the window's alone: dividing the light that is
// left by it keeps only what the object itself takes away, in sun or in shade.
async function ownShadow(name) {
  const file = src + name + ".png", win = src + name + "-win.png";
  if (!has(win)) return sharp(file).png().toBuffer();
  const a = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = await sharp(win).ensureAlpha().extractChannel(3).raw().toBuffer();
  const px = a.data;
  for (let i = 0; i < w.length; i++) {
    const left = 1 - px[i * 4 + 3] / 255, winLeft = Math.max(1 - w[i] / 255, 0.02);
    px[i * 4 + 3] = Math.round(255 * (1 - Math.min(1, left / winLeft)));
  }
  return sharp(px, { raw: a.info }).png().toBuffer();
}
await grade(sharp(src + "bg.png").removeAlpha(), false, true).webp({ quality: 86 }).toFile(out + "bg.webp");
await grade(await withLit("lamp"), true, true).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");
// The phone desk (3 Dec), when rendered (PHONE=1)
if (has(src + "bg-phone.png")) {
  await grade(sharp(src + "bg-phone.png").removeAlpha(), false, true).webp({ quality: 84 }).toFile(out + "bg-phone.webp");
  await grade(await withLit("lamp-phone"), true, true).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp-phone.webp");
}

// The day light now comes from the scene itself (a real window in the render, 30 Nov), so
// no light layers are painted on afterwards. Day and night share one grade (render-grade.mjs).
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case", "badge-sleeve", "specs", "badge-hang-case", "badge-hang-clip", "badge-hang-strap", "sketchbook"];
for (let i = 0; i < 3; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (let i = 0; i < 3; i++) if (has(src + `folder-${i}-back-phone.png`)) objects.push(`folder-${i}-back-phone`, `folder-${i}-cover-phone`);
// The open folders' own paper (3 Dec, change list item 7), where the spread lies open
for (let i = 0; i < 3; i++) if (has(src + `spread-folder-${i}.png`)) objects.push(`spread-folder-${i}`);
// ... and on the phone, where the open folder fills the screen (one page for both themes)
for (let i = 0; i < 3; i++) if (has(src + `page-folder-${i}-phone.png`)) objects.push(`page-folder-${i}-phone`);
// ... and where they land when a folder opens (4 Dec, choice A: rendered again there)
for (const f of [...objects]) if (has(src + f + "-away.png")) objects.push(f + "-away");
for (const f of objects) {
  await grade(await withLit(f), true, !f.startsWith("page-")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
// The open folder at night: the spread reaches well past the lamp's pool, so the paper is
// softened the way the pages' light is (spread-light-night, below: the darkest keeps 55%),
// or the open folder goes much darker than it is on the desk. Its light is the plain paper's
// (spread-night.png), brightest = 1; the paper is lifted by (0.45 + 0.55 light) / light.
const softNight = async (file) => {
  const light = await sharp(src + "spread-night.png").removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
  const paper = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let top = 1;
  for (const v of light.data) top = Math.max(top, v);
  const px = paper.data;
  for (let i = 0; i < light.data.length; i++) {
    const l = Math.max(light.data[i] / top, 0.08);
    const k = (0.45 + 0.55 * l) / l;
    for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.min(255, px[i * 3 + c] * k);
  }
  return sharp(px, { raw: paper.info }).png();
};
for (const f of ["bg", "lamp", "bg-phone", "lamp-phone", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  if (f.startsWith("spread-folder")) {
    await grade(sharp(await (await softNight(night)).toBuffer()), false).webp({ quality: 88 }).toFile(out + f + "-night.webp");
    continue;
  }
  const img = f.startsWith("bg") ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}

// The notice board (30 Nov): its layers by day and at night. The card layer is the light on
// white cards, laid over the live cards (multiply): the cards' own white taken out, no grade.
for (const t of ["", "-night", "-phone", "-phone-night"]) { // the phone's own board view since 3 Dec
  for (const f of ["board-wall", "board-board", "board-desk", "board-lamp"]) {
    const p = src + f + t + ".png";
    if (!has(p)) continue;
    const sunny = !t.includes("night"); // the day board in the same warm sun (4 Dec)
    const img = f === "board-wall" ? grade(sharp(p).removeAlpha(), false, sunny) : grade(sharp(p), true, sunny);
    await img.webp({ quality: 86, alphaQuality: 90 }).toFile(out + f + t + ".webp");
  }
  const c = src + "board-cards" + t + ".png";
  if (has(c)) {
    await sharp(c).linear([1 / 0.85, 1 / 0.85, 1 / 0.85, 1], [0, 0, 0, 0]).webp({ quality: 84, alphaQuality: 90 }).toFile(out + "board-cards" + t + ".webp");
  }
}

// The open folder's light (3 Dec): the window by day and the lamp at night, falling on
// plain paper where the spread lies open. The site multiplies it over the spread, so it is
// softened here: the darkest shade keeps about 78% of the light by day and 86% at night, so
// the pages stay easy to read (night raised from 55%, 15 Dec design review: the paper went
// muddy khaki away from the lamp; guardrails Do 11 keep paper light in the dark theme).
if (has(src + "spread-lit.png")) {
  await sharp(src + "spread-lit.png").removeAlpha().linear([0.375, 0.375, 0.375], [165.75, 165.75, 165.75]).webp({ quality: 82 }).toFile(out + "spread-light.webp");
}
if (has(src + "spread-night.png")) {
  await sharp(src + "spread-night.png").removeAlpha().linear([0.14, 0.14, 0.14], [219.3, 219.3, 219.3]).webp({ quality: 82 }).toFile(out + "spread-light-night.webp");
}
