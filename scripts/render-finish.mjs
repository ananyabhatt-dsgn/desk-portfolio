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

// The day light now comes from the scene itself (a real window in the render, 30 Nov), so
// no light layers are painted on afterwards. Day and night share one grade (render-grade.mjs).
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case"];
for (let i = 0; i < 4; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (const f of objects) {
  await grade(await withLit(f)).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
for (const f of ["bg", "lamp", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  const img = f === "bg" ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}
