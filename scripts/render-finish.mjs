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
await grade(sharp(src + "bg.png").removeAlpha(), false).webp({ quality: 86 }).toFile(out + "bg.webp");
await grade(sharp(src + "lamp.png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + "lamp.webp");

// ---------- the day light (30 Nov, Ananya: "doesn't look naturally sunlit") ----------
// Real sun through a window: one broad, warm sunbeam crossing the desk from the top right,
// crisp leaf shadows inside it about as deep as real ones, and softer, cooler shade outside
// it, where only the room's light reaches. Two images, laid over the whole desk:
//   light.webp  multiply: leaf shadows inside the beam, a gentle shade outside it
//   sun.webp    soft-light: a warm lift where the sun actually lands
// Leaves come in two layers: the rendered ones (near, crisper) and the same pattern larger
// and softer (branches further from the window).
// the near leaves softened a little: real leaf shadows have soft edges
const { data, info } = await sharp(src + "light.png").greyscale().blur(2.2).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
let max = 0;
for (const v of data) max = Math.max(max, v);
const far = await sharp(src + "light.png").greyscale().flop().resize(Math.round(W * 1.7), Math.round(H * 1.7))
  .extract({ left: Math.round(W * 0.35), top: Math.round(H * 0.2), width: W, height: H }).blur(9).raw().toBuffer();
const PX = 1.5; // image px per scene px; the images cover scene x -400 to 1680, y 0 to 1100
const smooth = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// the sunbeam: a broad band from the top right down toward the bottom left
const A = [1560, -120], B = [260, 980]; // its centre line, scene px
const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
const nx = -(B[1] - A[1]) / len, ny = (B[0] - A[0]) / len;
const HALF = 470, SOFT = 230; // half-width and soft edge, scene px
const light = Buffer.alloc(W * H * 3), sun = Buffer.alloc(W * H * 3);
const LEAF = [0.68, 0.67, 0.72]; // inside a leaf shadow: sky light only, a touch cool (real, but not competing)
const OUT = [0.84, 0.84, 0.88]; // outside the beam: room shade, a touch cool
const WARM = [255, 190, 120];
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = x / PX - 400, sy = y / PX;
    const d = Math.abs((sx - A[0]) * nx + (sy - A[1]) * ny);
    // along the beam it also fades toward its far end
    const along = ((sx - A[0]) * -ny + (sy - A[1]) * nx) / len;
    const beam = smooth(HALF + SOFT, HALF - SOFT, d) * (1 - 0.45 * smooth(0.55, 1.05, along));
    const near = data[y * W + x] / max, farLit = far[y * W + x] / max;
    const lit = Math.min(near, 0.55 + 0.45 * farLit); // 1 in sun, 0 under a leaf
    const sunAmt = beam * lit;
    const o = (y * W + x) * 3;
    for (let c = 0; c < 3; c++) {
      // in the beam: sun or leaf shadow; out of it: room shade
      const v = sunAmt * 1 + beam * (1 - lit) * LEAF[c] + (1 - beam) * OUT[c];
      light[o + c] = Math.round(255 * Math.min(1, v));
      // soft-light: mid grey changes nothing; warmer and lighter where the sun lands, so the
      // colours warm up without the darks going hazy
      sun[o + c] = Math.round(128 + (WARM[c] - 128) * sunAmt * 0.75);
    }
  }
}
await sharp(light, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(out + "light.webp");
await sharp(sun, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(out + "sun.webp");
// Part 2: the objects, each on its own see-through image
const objects = ["ipod", "earphones", "badge-strap", "badge-case"];
for (let i = 0; i < 4; i++) objects.push(`folder-${i}-back`, `folder-${i}-cover`);
for (const f of objects) {
  await grade(sharp(src + f + ".png")).webp({ quality: 88, alphaQuality: 90 }).toFile(out + f + ".webp");
}

// Night renders (30 Nov): the same pictures with the lamp on, when they exist
import { existsSync } from "node:fs";
for (const f of ["bg", "lamp", ...objects]) {
  const night = src + f + "-night.png";
  if (!existsSync(night)) continue;
  const img = f === "bg" ? grade(sharp(night).removeAlpha(), false) : grade(sharp(night));
  await img.webp({ quality: f === "bg" ? 86 : 88, alphaQuality: 90 }).toFile(out + f + "-night.webp");
}
