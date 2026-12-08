import { BOX, CURL, GAP, HINGE, PH, PW, SHIFT } from "./geometry";

// One page (or the cover) turning over the spiral, drawn live on a canvas (8 Dec: the turn
// is code, never a rendered film, so a new artwork needs no new render). It is seen from
// straight above, as everything on the desk is: a page turning about the spiral is a strip
// of paper whose angle grows from 0 (lying on the right) to π (lying on the left). Paper
// bends as it goes: its free edge lags behind by up to CURL radians at mid turn, the same
// curve as the Blender model. The cover is a board, so it stays flat. Each thin slice of
// the page is shaded by how it faces the one light at the top right, and the lifted page
// casts a soft shadow down and to the left.

export type LeafLook = {
  front: CanvasImageSource | null; // the face that lies up on the right (an artwork, the cover)
  back: string; // the face that lies up on the left: a plain colour
  stiff: boolean; // the cover board doesn't bend
};

export type Colours = { paper: string; shade: string; light: string; edge: string };

const LIGHT = { x: 0.45, z: 1 }; // the light: up and to the right
const LN = Math.hypot(LIGHT.x, LIGHT.z);
const FLAT = LIGHT.z / LN;
const STRIPS = 56;

const smooth = (t: number) => t * t * (3 - 2 * t);

// Where a page's slices are at turn progress p (0 lying right, 1 lying left)
function shape(p: number, stiff: boolean) {
  const theta = Math.PI * p;
  const bend = stiff ? 0 : CURL * Math.sin(Math.PI * smooth(p));
  const k = bend / PW;
  const s0 = GAP / 2; // the page's spine edge, out from the spiral's centre
  const pts: { x: number; z: number; a: number }[] = [];
  const n = stiff ? 8 : STRIPS;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * PW;
    const a = theta - k * t;
    const x0 = s0 * Math.cos(theta);
    const z0 = s0 * Math.sin(theta);
    const x = k === 0 ? x0 + t * Math.cos(theta) : x0 + (Math.sin(theta) - Math.sin(theta - k * t)) / k;
    const z = k === 0 ? z0 + t * Math.sin(theta) : z0 + (Math.cos(theta - k * t) - Math.cos(theta)) / k;
    pts.push({ x, z, a });
  }
  return pts;
}

// The page's footprint seen from above, in page px from the right page's top-left corner
export function leafRect(p: number, stiff: boolean) {
  const pts = shape(p, stiff);
  const xs = pts.map((q) => HINGE + q.x);
  return { x: Math.min(...xs), w: Math.max(...xs) - Math.min(...xs), y: -SHIFT * p, h: PH };
}

// Draws the turning page. scale: canvas px per page px.
export function drawLeaf(ctx: CanvasRenderingContext2D, scale: number, p: number, look: LeafLook, c: Colours) {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (p <= 0.0005 || p >= 0.9995) return;
  // page px → canvas px, with x measured from the spiral's centre line
  // (moved by whole canvas px, and slices cut on whole px, so neighbouring slices meet
  // without hairline seams)
  ctx.setTransform(scale, 0, 0, scale, Math.round((HINGE - BOX.x) * scale), Math.round(-BOX.y * scale));
  const snap = (v: number) => Math.round(v * scale) / scale;

  const pts = shape(p, look.stiff);
  const top = -SHIFT * p; // the page moves up the spiral as it turns

  // Its shadow on the pages below: offset down-left by its height, softer the higher it is
  const zMax = Math.max(...pts.map((q) => q.z));
  const zMean = pts.reduce((s, q) => s + q.z, 0) / pts.length;
  if (zMax > 1) {
    ctx.save();
    ctx.filter = `blur(${(4 + zMean * 0.09) * scale}px)`;
    ctx.globalAlpha = Math.min(1, zMax / 60) * (look.stiff ? 0.42 : 0.3);
    ctx.fillStyle = c.shade;
    ctx.beginPath();
    pts.forEach((q, i) => {
      const sx = q.x - q.z * 0.42;
      const sy = top + q.z * 0.1;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x - pts[i].z * 0.42, top + PH + pts[i].z * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // The slices, lowest first, so a page curling over itself hides what it should
  const order = pts.slice(0, -1).map((q, i) => ({ i, z: (q.z + pts[i + 1].z) / 2 }));
  order.sort((a, b) => a.z - b.z);
  const img = look.front;
  const iw = img ? (img as HTMLImageElement).naturalWidth || (img as HTMLCanvasElement).width : 0;
  const ih = img ? (img as HTMLImageElement).naturalHeight || (img as HTMLCanvasElement).height : 0;
  const n = pts.length - 1;
  for (const { i } of order) {
    const q0 = pts[i];
    const q1 = pts[i + 1];
    const a = (q0.a + q1.a) / 2;
    const up = Math.cos(a) >= 0; // the front faces up
    const x = snap(Math.min(q0.x, q1.x));
    const w = snap(Math.max(q0.x, q1.x)) - x;
    if (w <= 0) continue;
    if (up && img && iw) {
      const sx = (i / n) * iw;
      ctx.drawImage(img, sx, 0, iw / n, ih, x, snap(top), w, snap(PH));
    } else {
      ctx.fillStyle = up ? c.paper : look.back;
      ctx.fillRect(x, snap(top), w, snap(PH));
    }
    // the light on this slice, against how a flat page is lit
    const nx = up ? -Math.sin(a) : Math.sin(a);
    const nz = up ? Math.cos(a) : -Math.cos(a);
    const lit = (nx * LIGHT.x + nz * LIGHT.z) / LN / FLAT;
    if (lit < 1) {
      ctx.globalAlpha = Math.min(0.62, (1 - lit) * 0.55);
      ctx.fillStyle = c.shade;
    } else {
      ctx.globalAlpha = Math.min(0.35, (lit - 1) * 0.9);
      ctx.fillStyle = c.light;
    }
    ctx.fillRect(x, snap(top), w, snap(PH));
    ctx.globalAlpha = 1;
  }

  // A hairline along the free edge, so a page seen nearly edge-on still reads
  ctx.strokeStyle = c.edge;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(pts[n].x, top);
  ctx.lineTo(pts[n].x, top + PH);
  ctx.stroke();
}
