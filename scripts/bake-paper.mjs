// Bakes the folders' paper texture from a photo (16 Nov, Ananya chose option A, the
// speckled card photo by kiwihug on Unsplash). The photo's own colour and lighting are
// removed (high-pass): darker-than-average detail is drawn in ink, lighter detail in paper,
// both see-through, so the one tile sits over every folder colour in either theme. Made
// seamless by mixing with a half-offset copy toward the edges. 256 scene px, worked at 512px
// and saved at 384px.
// Usage: npm run bake:paper  ->  public/textures/paper-fibre.webp
// (Replaces the code-made fibre texture of 1 Nov, which is in git history.)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const src = "data/source-photos/kiwihug-qv05FvdE26k-unsplash.jpg";
const out = "public/textures/paper-fibre.webp";
const [crop, dark, light, blurR] = [1100, 0.09, 0.06, 6]; // source px per tile, ink and paper strength, blur radius
const b = await chromium.launch();
const p = await b.newPage();
const data = "data:image/jpeg;base64," + readFileSync(src).toString("base64");
const url = await p.evaluate(async ({ data, crop, dark, light, blurR }) => {
  const img = new Image(); img.src = data; await img.decode();
  const N = 512, C = +crop;
  const c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(img, (img.width - C) / 2, (img.height - C) / 2, C, C, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data;
  let L = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) L[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
  // seamless: mix with a half-offset copy, weighted toward the copy near the edges
  const T = new Float32Array(N * N), h = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const wx = Math.sin((Math.PI * x) / N), wy = Math.sin((Math.PI * y) / N), w = (wx * wy) ** 0.6;
    const o = L[((y + h) % N) * N + ((x + h) % N)];
    T[y * N + x] = w * L[y * N + x] + (1 - w) * o;
  }
  // high-pass with a wrap-around box blur (two passes)
  const R = +blurR;
  const blur = (A) => {
    const H = new Float32Array(N * N), V = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = -R; k <= R; k++) s += A[y * N + ((x + k + N) % N)]; H[y * N + x] = s / (2 * R + 1); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = -R; k <= R; k++) s += H[((y + k + N) % N) * N + x]; V[y * N + x] = s / (2 * R + 1); }
    return V;
  };
  const B = blur(blur(T));
  let sd = 0; const D = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { D[i] = T[i] - B[i]; sd += D[i] * D[i]; }
  sd = Math.sqrt(sd / (N * N)) || 1;
  const o = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const d = D[i] / sd;
    if (d < 0) { o.data.set([0x2a, 0x26, 0x22, Math.min(255, -d * +dark * 255)], i * 4); }
    else { o.data.set([0xfb, 0xf8, 0xf2, Math.min(255, d * +light * 255)], i * 4); }
  }
  g.putImageData(o, 0, 0);
  // Saved at 384px with the see-through steps rounded to 16 levels: a third of the file
  // size of the full 512px tile, with no visible difference (speed check, 16 Nov)
  const small = document.createElement("canvas");
  small.width = small.height = 384;
  const sg = small.getContext("2d");
  sg.imageSmoothingQuality = "high";
  sg.drawImage(c, 0, 0, 384, 384);
  const px2 = sg.getImageData(0, 0, 384, 384);
  for (let k = 3; k < px2.data.length; k += 4) px2.data[k] = Math.min(255, Math.round(px2.data[k] / 16) * 16);
  sg.putImageData(px2, 0, 0);
  return small.toDataURL("image/webp", 0.85);
}, { data, crop, dark, light, blurR });
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
await b.close();
console.log(out);
