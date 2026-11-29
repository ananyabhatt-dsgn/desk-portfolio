// Rendered-images test (29 Nov): turns Blender's renders (assets-source/render/out) into
// the site's images (public/render). The leaf light is shaped into one patch, as if a
// tree outside a window at the top right breaks up the sun, strongest there and fading
// toward the middle of the desk, then tinted so leaf shadows are a warm grey.
// Usage: node scripts/render-finish.mjs
import sharp from "sharp";

const root = new URL("../", import.meta.url).pathname;
const src = root + "assets-source/render/out/";
const out = root + "public/render/";

await sharp(src + "bg.png").webp({ quality: 86 }).toFile(out + "bg.webp");
await sharp(src + "lamp.png").webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");

const { data, info } = await sharp(src + "light.png").greyscale().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let max = 0;
for (const v of data) max = Math.max(max, v);
const rgb = Buffer.alloc(W * H * 3);
const SHADE = [0.56, 0.54, 0.55]; // the darkest a leaf shadow gets, per channel (warm grey)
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
for (const f of ["bg", "lamp", "light"]) {
  const m = await sharp(out + f + ".webp").metadata();
  console.log(f, m.width, m.height, (m.size / 1024).toFixed(0) + " KB");
}
