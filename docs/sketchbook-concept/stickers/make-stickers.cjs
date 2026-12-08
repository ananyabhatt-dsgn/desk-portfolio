// Turns each picture in stickers/source into a die-cut sticker PNG:
// the drawing, plus a white vinyl border following its outline, transparent outside.
// Outline = the convex hull of the drawn (inked) pixels, grown by the border width.
const sharp = require('../../../node_modules/sharp/dist/index.cjs');
const path = require('path');
const fs = require('fs');
const SRC = path.join(__dirname, 'source');
const OUT = __dirname;
const SIZE = 600;            // output width and height
const BORDER = 0.035;        // white border, as a share of the sticker's width

function hull(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// distance from a point to a convex polygon (negative inside)
function dist(poly, x, y) {
  let inside = true, best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
    const ex = bx - ax, ey = by - ay, len2 = ex * ex + ey * ey;
    let t = ((x - ax) * ex + (y - ay) * ey) / len2; t = Math.max(0, Math.min(1, t));
    const dx = x - (ax + t * ex), dy = y - (ay + t * ey);
    best = Math.min(best, Math.hypot(dx, dy));
    if (ex * (y - ay) - ey * (x - ax) < 0) inside = false;   // hull is clockwise on screen
  }
  return inside ? -best : best;
}

(async () => {
  for (const f of fs.readdirSync(SRC).filter(f => /\.(jpe?g|png)$/i.test(f))) {
    const img = sharp(path.join(SRC, f)).removeAlpha();
    const { width: W, height: H } = await img.metadata();
    const raw = await img.raw().toBuffer();
    const edge = Math.round(W * 0.055);   // ignore stray marks at the picture's edges (carousel arrows etc.)
    const pts = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * 3, r = raw[i], g = raw[i + 1], b = raw[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const ink = mn < 150 || mx - mn > 70;
      const nearEdge = x < edge || x > W - edge;
      if (ink && !(nearEdge && mx - mn < 70 && mn > 90)) pts.push([x, y]);
    }
    let poly = hull(pts);
    // orientation: make sure "inside" test matches
    let area = 0; for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length]; area += ax * by - bx * ay; }
    if (area < 0) poly = poly.reverse();
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const border = Math.max(w, h) * BORDER;
    const pad = Math.ceil(border + 3);
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
    const CW = Math.ceil(w + 2 * pad), CH = Math.ceil(h + 2 * pad);
    const out = Buffer.alloc(CW * CH * 4);
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
      const sx = x + x0, sy = y + y0, d = dist(poly, sx, sy);
      const o = (y * CW + x) * 4;
      const a = Math.max(0, Math.min(1, border - d + 0.5));
      if (a <= 0) continue;
      let r = 255, g = 255, b = 255;
      if (d < 0 && sx >= 0 && sy >= 0 && sx < W && sy < H) {
        const i = (Math.floor(sy) * W + Math.floor(sx)) * 3;
        r = raw[i]; g = raw[i + 1]; b = raw[i + 2];
        // lift the paper white of the scan to clean vinyl white
        const k = Math.min(1, Math.max(0, (Math.min(r, g, b) - 215) / 30));
        r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k;
      }
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = Math.round(a * 255);
    }
    const name = f.replace(/\.\w+$/, '.png');
    await sharp(out, { raw: { width: CW, height: CH, channels: 4 } })
      .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png().toFile(path.join(OUT, name));
    console.log(name, poly.length, 'hull points', CW + 'x' + CH);
  }
})();
