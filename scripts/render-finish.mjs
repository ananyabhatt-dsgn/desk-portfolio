// Rendered-images test (29 Nov): turns Blender's renders (assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "assets-source/render/out/";
const out = root + "public/render/";

const LIFT = 1.0; // the renders a touch brighter, all by the same amount, closer to the site's daylight
// Ananya, 29 Nov: "more vibrant, it looks faded": richer colour and a little more contrast
const SAT = 1.15; // 1.38 until the exposure fix (30 Nov), which made it garish
// contrast on the colour only, never on the see-through edges and shadows
const grade = (img, alpha = true) => img.modulate({ brightness: LIFT, saturation: SAT }).linear(alpha ? [1.08, 1.08, 1.08, 1] : 1.08, alpha ? [-10, -10, -10, 0] : -10);
await grade(sharp(src + "bg.png").removeAlpha(), false).webp({ quality: 86 }).toFile(out + "bg.webp");
await grade(sharp(src + "lamp.png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");

const { data, info } = await sharp(src + "light.png").greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let max = 0;
for (const v of data) max = Math.max(max, v);
const rgb = Buffer.alloc(W * H * 3);
const SHADE = [0.68, 0.66, 0.67]; // lighter since the real leaf shapes (30 Nov): dappled, not stained // the darkest a leaf shadow gets, per channel (warm grey)
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const lit = data[y * W + x] / max; // 1 in sun, 0 in leaf shadow
    // the patch: strongest toward the top right, gone by the middle of the desk
    const dx = (W - x) / W, dy = y / H;
    const d = Math.hypot(dx * 1.1, dy * 1.4);
    const patch = Math.max(0, Math.min(1, (1.0 - d) / 0.55)) ** 1.3;
    const shadow = (1 - lit) * patch;
    const o = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) rgb[o + c] = Math.round(255 * (1 - (1 - SHADE[c]) * shadow));
  }
}
await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80 }).toFile(out + "light.webp");
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case"];
for (let i = 0; i < 4; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (const f of objects) {
  await grade(sharp(src + f + ".png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}
