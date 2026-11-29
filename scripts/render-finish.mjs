// Rendered-images test (29 Nov): turns Blender's renders (assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "assets-source/render/out/";
const out = root + "public/render/";

const LIFT = 1.04; // the renders a touch brighter, all by the same amount, closer to the site's daylight
// Ananya, 29 Nov: "more vibrant, it looks faded": richer colour and a little more contrast
const SAT = 1.15; // 1.38 until the exposure fix (30 Nov), which made it garish
// contrast on the colour only, never on the see-through edges and shadows
const grade = (img, alpha = true) => img.modulate({ brightness: LIFT, saturation: SAT }).linear(alpha ? [1.08, 1.08, 1.08, 1] : 1.08, alpha ? [-10, -10, -10, 0] : -10);
// Day (30 Nov, Ananya: "daytime when the entire room is lit and bright rather than
// yellowish", after the Oryzo reference): clean daylight, a touch brighter, the warm cast of
// the render's sun taken out (less red, a little more blue)
const DAY_WB = [0.95, 1.0, 1.06];
const day = (img, alpha = true) =>
  grade(img, alpha).modulate({ brightness: 1.07 }).linear(alpha ? [...DAY_WB, 1] : DAY_WB, alpha ? [0, 0, 0, 0] : [0, 0, 0]);
await day(sharp(src + "bg.png").removeAlpha(), false).webp({ quality: 86 }).toFile(out + "bg.webp");
await day(sharp(src + "lamp.png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");

// ---------- the day light (30 Nov, second pass after the Oryzo reference) ----------
// Bright, evenly lit daylight. Leaf shadows only as a soft, faint hint: heavily blurred,
// gathered toward the top right and the edges where the window is, and fading to almost
// nothing over the folder stack so nothing competes with the folders and the stamp. The
// room only dims very slightly toward the far corners. One multiply layer (light.webp).
const { data, info } = await sharp(src + "light.png").greyscale().blur(9).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let max = 0;
for (const v of data) max = Math.max(max, v);
const far = await sharp(src + "light.png").greyscale().flop().resize(Math.round(W * 1.7), Math.round(H * 1.7))
  .extract({ left: Math.round(W * 0.35), top: Math.round(H * 0.2), width: W, height: H }).blur(20).raw().toBuffer();
const PX = 1.5; // image px per scene px; the images cover scene x -400 to 1680, y 0 to 1100
const smooth = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const light = Buffer.alloc(W * H * 3);
const LEAF = [0.72, 0.72, 0.75]; // the deepest a leaf shadow gets: soft and diffuse, neutral
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = x / PX - 400, sy = y / PX;
    // leaves gather toward the window (top right) and thin out across the room
    const toWindow = Math.hypot((1500 - sx) / 1500, (sy + 100) / 1000);
    let leafy = 1 - smooth(0.5, 1.55, toWindow);
    // and stay clear of the folder stack (scene x 300 to 890, y 270 to 760), softly
    const inStack = smooth(-60, 60, Math.min(sx - 300, 890 - sx, sy - 270, 760 - sy));
    leafy *= 1 - 0.72 * inStack;
    const near = data[y * W + x] / max, farLit = far[y * W + x] / max;
    const shade = 1 - Math.min(near, 0.45 + 0.55 * farLit); // 0 in sun, 1 under a leaf
    // the room: only a very slight dimming toward the far corners
    const corner = 1 - 0.05 * smooth(0.55, 1.3, Math.hypot((sx - 700) / 1100, (sy - 450) / 700));
    const o = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) light[o + c] = Math.round(255 * corner * (1 - (1 - LEAF[c]) * shade * leafy));
  }
}
await sharp(light, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(out + "light.webp");
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case"];
for (let i = 0; i < 4; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (const f of objects) {
  await day(sharp(src + f + ".png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
for (const f of ["bg", "lamp", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  const img = f === "bg" ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}
