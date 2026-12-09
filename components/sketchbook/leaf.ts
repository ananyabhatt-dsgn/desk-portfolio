import { BOX, CURL, GAP, HINGE, PH, PW, SHIFT } from "./geometry";

// One page (or the cover) turning over the spiral, drawn live on a canvas (8 Dec: the turn
// is code, never a rendered film, so a new artwork needs no new render). It is seen from
// straight above, as everything on the desk is.
//
// 9 Dec (Ananya: "looks too robotic, curl the page a bit more like it's turning in reality"):
// the page is now a mesh of small patches, not upright strips, so it can bend differently
// along its height, as paper does:
// - first the bottom corner lifts and curls ahead of the page, as when you pick it up there;
// - the bend runs on a slant (the corner leads), and is tighter towards the free edge;
// - past halfway the free edge falls behind and lands last, settling like paper on air.
// The cover is a board, so it stays flat. Each patch is shaded by how it faces the light at
// the top right, and the lifted page casts a soft shadow down and to the left.

export type LeafLook = {
  front: CanvasImageSource | null; // the face that lies up on the right (an artwork, the cover)
  back: string; // the face that lies up on the left: a plain colour
  stiff: boolean; // the cover board doesn't bend
};

export type Colours = { paper: string; shade: string; light: string; edge: string };

const LIGHT = { x: 0.45, y: -0.2, z: 1 }; // the light: up and to the right (y runs down the page)
const LN = Math.hypot(LIGHT.x, LIGHT.y, LIGHT.z);
const FLAT = LIGHT.z / LN;
const COLS = 36; // patches across the page
const ROWS = 12; // and down it

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

type P3 = { x: number; y: number; z: number };
type P2 = { x: number; y: number };

// How far the free edge runs ahead of (+) or behind (-) the spine, in radians, at turn
// progress q (0 at the start of this turn, 1 at its end), and how much of that is the
// corner leading (0..1)
function curlAt(q: number) {
  const lead = CURL * 2.1 * Math.sin(Math.PI * clamp01(q / 0.5));
  const trail = CURL * 1.2 * Math.sin(Math.PI * clamp01((q - 0.2) / 0.8)) ** 1.5;
  return { phi: lead - trail, leadShare: lead + trail > 0.001 ? lead / (lead + trail) : 0 };
}

// The page's surface at progress p (0 lying right, 1 lying left), turning in direction dir
// (1: right to left, -1: back). rows[j][i]: row j down the page, column i out from the spine.
function mesh(p: number, stiff: boolean, dir: 1 | -1): P3[][] {
  const theta = Math.PI * p;
  const q = dir > 0 ? p : 1 - p;
  const { phi, leadShare } = stiff ? { phi: 0, leadShare: 0 } : curlAt(q);
  const ahead = phi * dir; // ahead of the spine means more turned, the way it is going
  const gamma = 1.1 + 1.1 * leadShare; // a lifted corner curls tighter at its tip
  const tilt = 0.08 + 0.5 * leadShare; // the bend line slants: the bottom corner leads
  const s0 = GAP / 2; // the page's spine edge, out from the spiral's centre
  const cols = stiff ? 2 : COLS;
  const top = -SHIFT * p; // the page moves up the spiral as it turns
  const du = PW / cols;
  const rows: P3[][] = [];
  for (let j = 0; j <= ROWS; j++) {
    const v = (j / ROWS) * PH;
    const down = v / PH; // 0 at the top, 1 at the bottom
    const weight = Math.min(1, 0.5 + 0.5 * down * (0.4 + 0.6 * leadShare) + 0.3 * (1 - leadShare));
    const u0 = PW * tilt * (1 - down); // where the bend starts on this row
    let x = s0 * Math.cos(theta);
    let z = s0 * Math.sin(theta);
    const row: P3[] = [{ x, y: top + v, z }];
    for (let i = 0; i < cols; i++) {
      const um = (i + 0.5) * du;
      const s = clamp01((um - u0) / Math.max(1, PW - u0));
      const a = theta + ahead * weight * s ** gamma;
      x += Math.cos(a) * du;
      z += Math.sin(a) * du;
      row.push({ x, y: top + v, z: Math.max(0, z) });
    }
    rows.push(row);
  }
  return rows;
}

// The page's footprint seen from above, in page px from the right page's top-left corner
export function leafRect(p: number, stiff: boolean, dir: 1 | -1 = 1) {
  let lo = Infinity;
  let hi = -Infinity;
  for (const row of mesh(p, stiff, dir))
    for (const q of row) {
      lo = Math.min(lo, q.x);
      hi = Math.max(hi, q.x);
    }
  return { x: HINGE + lo, w: hi - lo, y: -SHIFT * p, h: PH };
}

// Offscreen layers, reused: the page itself, its shading (multiplied) and its lit side (screened)
// (the light layers are drawn small and stretched, which smooths them: no banding between patches)
const SOFT = 3;
type Layers = { tex: HTMLCanvasElement; mask: HTMLCanvasElement; shade: HTMLCanvasElement; lit: HTMLCanvasElement };
let layers: Layers | null = null;
function getLayers(w: number, h: number) {
  const mk = () => document.createElement("canvas");
  layers ??= { tex: mk(), mask: mk(), shade: mk(), lit: mk() };
  const size = (c: HTMLCanvasElement, cw: number, ch: number) => {
    if (c.width !== cw || c.height !== ch) {
      c.width = cw;
      c.height = ch;
    }
  };
  size(layers.tex, w, h);
  size(layers.mask, w, h);
  size(layers.shade, Math.ceil(w / SOFT), Math.ceil(h / SOFT));
  size(layers.lit, Math.ceil(w / SOFT), Math.ceil(h / SOFT));
  return layers;
}

// A polygon pushed out by `by` canvas px, across and down separately (tall thin patches
// need it sideways too), so neighbouring patches overlap a hair and no seam shows
function grow(pts: P2[], by: number): P2[] {
  const cx = pts.reduce((s, q) => s + q.x, 0) / pts.length;
  const cy = pts.reduce((s, q) => s + q.y, 0) / pts.length;
  return pts.map((q) => ({ x: q.x + Math.sign(q.x - cx) * by, y: q.y + Math.sign(q.y - cy) * by }));
}
function path(c: CanvasRenderingContext2D, pts: P2[]) {
  c.beginPath();
  pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
  c.closePath();
}

// One patch of the picture, mapped from the image onto the bent page (by three of its
// corners: a patch is small enough that the fourth lands where it should)
function texQuad(c: CanvasRenderingContext2D, img: CanvasImageSource, s: [number, number][], quad: P2[]) {
  const [s0, s1, s2] = s;
  const [d0, d1, d2] = [quad[0], quad[1], quad[3]];
  const det = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (Math.abs(det) < 1e-6) return;
  const a = ((d1.x - d0.x) * (s2[1] - s0[1]) - (d2.x - d0.x) * (s1[1] - s0[1])) / det;
  const b = ((d1.y - d0.y) * (s2[1] - s0[1]) - (d2.y - d0.y) * (s1[1] - s0[1])) / det;
  const cc = ((d2.x - d0.x) * (s1[0] - s0[0]) - (d1.x - d0.x) * (s2[0] - s0[0])) / det;
  const dd = ((d2.y - d0.y) * (s1[0] - s0[0]) - (d1.y - d0.y) * (s2[0] - s0[0])) / det;
  const e = d0.x - a * s0[0] - cc * s0[1];
  const f = d0.y - b * s0[0] - dd * s0[1];
  c.save();
  path(c, grow(quad, 0.6));
  c.clip();
  c.setTransform(a, b, cc, dd, e, f);
  // just the piece of the picture under this triangle, with room for the overlap
  const iw = (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width;
  const ih = (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height;
  const sx = Math.max(0, Math.floor(Math.min(s0[0], s2[0])) - 4);
  const sy = Math.max(0, Math.floor(Math.min(s0[1], s1[1])) - 4);
  const sw = Math.min(iw, Math.ceil(Math.max(s1[0], s0[0] + (s1[0] - s0[0]))) + 4) - sx;
  const sh = Math.min(ih, Math.ceil(Math.max(s2[1], s0[1] + (s2[1] - s0[1]))) + 4) - sy;
  c.drawImage(img, sx, sy, sw, sh, sx, sy, sw, sh);
  c.restore();
}

// Draws the turning page. scale: canvas px per page px. dir: which way it is turning.
export function drawLeaf(ctx: CanvasRenderingContext2D, scale: number, p: number, look: LeafLook, c: Colours, dir: 1 | -1 = 1) {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (p <= 0.0005 || p >= 0.9995) return;

  const m = mesh(p, look.stiff, dir);
  const nr = m.length - 1;
  const nc = m[0].length - 1;
  const ox = (HINGE - BOX.x) * scale; // page px (x from the spiral's centre line) → canvas px
  const oy = -BOX.y * scale;
  const toC = (q: P3): P2 => ({ x: ox + q.x * scale, y: oy + q.y * scale });

  // Its shadow on the pages below: the outline, offset down-left by its height
  let zMax = 0;
  let zSum = 0;
  let count = 0;
  for (const row of m)
    for (const q of row) {
      zMax = Math.max(zMax, q.z);
      zSum += q.z;
      count++;
    }
  if (zMax > 1) {
    const outline: P3[] = [
      ...m[0],
      ...m.slice(1).map((r) => r[nc]),
      ...[...m[nr]].reverse().slice(1),
      ...m.slice(1, nr).reverse().map((r) => r[0]),
    ];
    ctx.save();
    ctx.filter = `blur(${(4 + (zSum / count) * 0.09) * scale}px)`;
    ctx.globalAlpha = Math.min(1, zMax / 60) * (look.stiff ? 0.42 : 0.3);
    ctx.fillStyle = c.shade;
    path(ctx, outline.map((q) => ({ x: ox + (q.x - q.z * 0.42) * scale, y: oy + (q.y + q.z * 0.1) * scale })));
    ctx.fill();
    ctx.restore();
  }

  const L = getLayers(width, height);
  const tex = L.tex.getContext("2d")!;
  const shd = L.shade.getContext("2d")!;
  const lit = L.lit.getContext("2d")!;
  for (const g of [tex, shd, lit]) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  }
  const small = (pts: P2[]) => pts.map((q) => ({ x: q.x / SOFT, y: q.y / SOFT }));

  // The patches, lowest first, so a page curling over itself hides what it should
  const quads: { i: number; j: number; z: number }[] = [];
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < nc; i++) quads.push({ i, j, z: (m[j][i].z + m[j][i + 1].z + m[j + 1][i].z + m[j + 1][i + 1].z) / 4 });
  quads.sort((a, b) => a.z - b.z);

  const img = look.front;
  const iw = img ? (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width : 0;
  const ih = img ? (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height : 0;
  const src = (i: number, j: number): [number, number] => [(i / nc) * iw, (j / nr) * ih];

  for (const { i, j } of quads) {
    const a = m[j][i];
    const b = m[j][i + 1];
    const d = m[j + 1][i];
    // which way this patch faces (+z: the front, facing up)
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = d.x - a.x, vy = d.y - a.y, vz = d.z - a.z;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    const up = nz >= 0;
    const sgn = up ? 1 / len : -1 / len;
    nx *= sgn;
    ny *= sgn;
    nz *= sgn;
    const quad = [toC(a), toC(b), toC(m[j + 1][i + 1]), toC(d)];
    if (up && img && iw) {
      texQuad(tex, img, [src(i, j), src(i + 1, j), src(i, j + 1)], quad);
    } else {
      tex.fillStyle = up ? c.paper : look.back;
      path(tex, grow(quad, 0.6));
      tex.fill();
    }
    // the light on this patch, against how a flat page is lit; each layer is painted solid,
    // so where patches overlap the shading never doubles into a line
    const l = (nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z) / LN / FLAT;
    const g = grow(small(quad), 0.5);
    shd.globalAlpha = 1;
    shd.fillStyle = "#fff";
    path(shd, g);
    shd.fill();
    lit.globalAlpha = 1;
    lit.fillStyle = "#000";
    path(lit, g);
    lit.fill();
    if (l < 1) {
      shd.globalAlpha = Math.min(0.62, (1 - l) * 0.55);
      shd.fillStyle = c.shade;
      path(shd, g);
      shd.fill();
    } else if (l > 1) {
      lit.globalAlpha = Math.min(0.35, (l - 1) * 0.9);
      lit.fillStyle = c.light;
      path(lit, g);
      lit.fill();
    }
  }

  // Light and shade over the paper (stretched back up, smooth), only where the paper is
  const mask = L.mask.getContext("2d")!;
  mask.globalCompositeOperation = "copy";
  mask.drawImage(L.tex, 0, 0);
  tex.globalAlpha = 1;
  tex.imageSmoothingEnabled = true;
  tex.imageSmoothingQuality = "high";
  tex.globalCompositeOperation = "multiply";
  tex.drawImage(L.shade, 0, 0, L.shade.width * SOFT, L.shade.height * SOFT);
  tex.globalCompositeOperation = "screen";
  tex.drawImage(L.lit, 0, 0, L.lit.width * SOFT, L.lit.height * SOFT);
  tex.globalCompositeOperation = "destination-in";
  tex.drawImage(L.mask, 0, 0);
  tex.globalCompositeOperation = "source-over";

  // A hairline along the free edge, so a page seen nearly edge-on still reads
  tex.strokeStyle = c.edge;
  tex.lineWidth = 0.7 * scale;
  tex.beginPath();
  m.forEach((row, j) => {
    const q = toC(row[nc]);
    if (j) tex.lineTo(q.x, q.y);
    else tex.moveTo(q.x, q.y);
  });
  tex.stroke();

  ctx.drawImage(L.tex, 0, 0);
}
