// Cuts the three desk highlighters (yellow, orange, pink) out of Ananya's pastel
// highlighter photo (data/source-photos/highlighters-pastel.jpg, 29 Nov) and lays each one
// flat with its cap to the right, as the desk expects. Nothing on the pens is retouched:
// the printed word and mark stay (her choice, 29 Nov).
// Each pen is laid flat along its long axis and cut on a clean rounded outline fitted to
// its body. The clear cap stays partly see-through: where the photo shows the white cloth
// through it, the desk will show through instead.
// Usage: node scripts/cut-highlighters.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const SRC = root + "data/source-photos/highlighters-pastel.jpg";
const OUT = root + "data/assets-source/cutouts/";
mkdirSync(OUT, { recursive: true });

const { data, info } = await sharp(SRC).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = info;

const hsv = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  let h = 0;
  if (d) {
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, mx ? d / mx : 0, mx];
};
// Bilinear sample of the photo
const sample = (x, y) => {
  x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(H - 1.001, Math.max(0, y));
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, out = [0, 0, 0];
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const i = ((y0 + dy) * W + x0 + dx) * C;
    for (let k = 0; k < 3; k++) out[k] += data[i + k] * w;
  }
  return out;
};

// Where each pen lies in the photo (rough box) and which hues are its plastic
const PENS = {
  yellow: { box: [195, 185, 345, 525], hue: (h) => h >= 38 && h <= 68 },
  orange: { box: [322, 170, 428, 510], hue: (h) => h >= 12 && h < 38 },
  pink: { box: [500, 330, 685, 675], hue: (h) => h >= 325 || h <= 14 },
};
const PAD = 10; // px of room around each pen
const SCALE = 1.5; // output px per photo px (soft upscale, so the desk's 244px fits it at 2× screens better)

for (const [name, { box: [x0, y0, x1, y1], hue }] of Object.entries(PENS)) {
  // 1. The pen's long axis, from its coloured pixels
  const pts = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * C; const [h, s] = hsv(data[i], data[i + 1], data[i + 2]);
    if (s > 0.22 && hue(h)) pts.push([x, y]);
  }
  const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length, my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  let sxx = 0, syy = 0, sxy = 0;
  for (const [x, y] of pts) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  let ax = [Math.cos(ang), Math.sin(ang)];
  if (ax[1] > 0) ax = [-ax[0], -ax[1]]; // toward the cap, which is the top end in the photo
  const pr = [-ax[1], ax[0]];
  const us = pts.map(([x, y]) => (x - mx) * ax[0] + (y - my) * ax[1]).sort((a, b) => a - b);
  const q = (a, f) => a[Math.floor(f * (a.length - 1))];
  const u0 = q(us, 0.002) - PAD, u1 = q(us, 0.998) + PAD;
  const vHalf = 70;

  // 2. Lay it flat: columns run along the pen (cap at the right), rows across it
  const L = Math.round((u1 - u0) * SCALE), D = Math.round(vHalf * 2 * SCALE);
  const rgb = new Float32Array(L * D * 3), sat = new Float32Array(L * D), val = new Float32Array(L * D);
  for (let j = 0; j < D; j++) for (let i = 0; i < L; i++) {
    const u = u0 + i / SCALE, v = -vHalf + j / SCALE;
    const p = sample(mx + u * ax[0] + v * pr[0], my + u * ax[1] + v * pr[1]);
    const o = j * L + i; rgb.set(p, o * 3);
    const [h, s, bright] = hsv(...p); sat[o] = hue(h) ? s : 0; val[o] = bright;
  }
  // Each pen's shadow on the cloth takes its tint too, but it is darker than the pen's
  // lit plastic: leave anything clearly darker than the body out of the pen's colour
  const lit = [...val].filter((_, o) => sat[o] > 0.25).sort((p, q) => p - q);
  const bodyVal = lit[Math.floor(lit.length / 2)];
  for (let o = 0; o < sat.length; o++) if (val[o] < bodyVal * 0.86) sat[o] = 0;

  // 3. The outline. The pens are straight-sided, so their long edges are fitted as two
  //    straight lines from the body (where the plastic is solid colour), not traced pixel
  //    by pixel: the cloth around them picks up a tint of each pen and would blur a trace.
  const centreSat = (i) => { let s = 0; for (let j = D / 2 - 8; j < D / 2 + 8; j++) s += sat[Math.round(j) * L + i]; return s / 16; };
  const centre = Array.from({ length: L }, (_, i) => centreSat(i));
  const bodySat = [...centre].sort((a, b) => a - b)[Math.floor(L * 0.6)];
  const thr = bodySat * 0.55;
  const first = centre.findIndex((s) => s > thr);
  let last = L - 1; while (last > 0 && centre[last] < 0.09) last--;
  // Scan from outside in (the printed word sits in the middle of the body, so scanning
  // from the centre would stop at the letters). The cloth takes a faint tint from each
  // pen, so the edge is where the colour is clearly the pen's own.
  const edgeThr = bodySat * 0.7;
  const edge = (i, dir) => {
    for (let k = 0; k < D / 2 - 3; k++) {
      const j = dir < 0 ? k : D - 1 - k;
      if ([0, 1, 2].every((m) => sat[(j - dir * m) * L + i] > edgeThr)) return dir < 0 ? j : j + 1;
    }
    return NaN;
  };
  // The sides are straight and parallel: fit the pen's centre line and take its usual
  // width, from the body columns whose width looks right (outliers are cloth or a neighbour)
  let cols = [];
  for (let i = Math.round(first + (last - first) * 0.08); i < first + (last - first) * 0.66; i++) {
    const t = edge(i, -1), bt = edge(i, 1);
    if (!Number.isNaN(t) && !Number.isNaN(bt)) cols.push([i, t, bt]);
  }
  const widths = cols.map(([, t, bt]) => bt - t).sort((p, q) => p - q);
  const wMed = widths[Math.floor(widths.length / 2)];
  cols = cols.filter(([, t, bt]) => Math.abs(bt - t - wMed) < wMed * 0.06);
  let ca = 0, cb = 0, line = cols.map(([i, t, bt]) => [i, (t + bt) / 2]);
  for (let round = 0; round < 3; round++) {
    const n = line.length, sx = line.reduce((t, p) => t + p[0], 0), sy = line.reduce((t, p) => t + p[1], 0);
    const sxx = line.reduce((t, p) => t + p[0] * p[0], 0), sxy = line.reduce((t, p) => t + p[0] * p[1], 0);
    cb = (n * sxy - sx * sy) / (n * sxx - sx * sx); ca = (sy - cb * sx) / n;
    line = line.filter(([x, y]) => Math.abs(ca + cb * x - y) < 1.5);
  }
  const inset = 1.5 * SCALE; // a hair inside, so no cloth shows at the edge
  const top = (i) => ca + cb * i - wMed / 2 + inset, bot = (i) => ca + cb * i + wMed / 2 - inset;
  const width = bot(first) - top(first);
  const R0 = width * 0.32, R1 = width * 0.2; // corner radii: the pen's foot, the cap's end

  // 4. Alpha: inside the outline, edges anti-aliased; the clear cap evenly see-through
  const capFrom = first + (last - first) * 0.7; // the clear cap is the last ~30% toward the right
  const out = Buffer.alloc(L * D * 4);
  for (let j = 0; j < D; j++) for (let i = 0; i < L; i++) {
    const o = j * L + i, x = i + 0.5, y = j + 0.5;
    const t = top(x), b = bot(x);
    let inside = Math.min(y - t, b - y, x - first, last + 1 - x);
    const R = x < (first + last) / 2 ? R0 : R1;
    const ex = Math.min(x - first, last + 1 - x), ey = Math.min(y - t, b - y);
    if (ex < R && ey < R) inside = Math.min(inside, R - Math.hypot(R - ex, R - ey));
    let a = Math.max(0, Math.min(1, inside + 0.5));
    if (a > 0 && x > capFrom) {
      // Clear plastic: evenly see-through, so the desk shows a little through the cap
      a *= 0.8;
    }
    out[o * 4] = rgb[o * 3]; out[o * 4 + 1] = rgb[o * 3 + 1]; out[o * 4 + 2] = rgb[o * 3 + 2];
    out[o * 4 + 3] = Math.round(a * 255);
  }
  const file = `${OUT}highlighter-${name}.png`;
  await sharp(out, { raw: { width: L, height: D, channels: 4 } }).trim({ threshold: 0 }).png().toFile(file);
  const meta = await sharp(file).metadata();
  console.log(name, `${meta.width} × ${meta.height}`, `tilt ${(ang * 180 / Math.PI).toFixed(1)}°`);
}
