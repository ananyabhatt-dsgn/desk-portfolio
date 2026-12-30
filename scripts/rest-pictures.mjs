// The desk at rest is the film's own landing frame (16 Dec, Ananya: "the entire photo should be
// exact except the viewing angles, nothing should be changing"). Until then the resting desk was
// a collage of separately lit renders, so the picture shifted as the film handed over. Now:
//   rest[-phone][-night].webp   the film's desk frame, with soft holes where an object changes
//   rest-<obj>[-phone][-night].webp   that frame's patch over each hole
// The site lays the frame over the whole desk; the separate pieces stay underneath and a patch
// fades away only while its object is hovered, focused or moving (DeskScene, .rest*), so the
// desk you land on and the film's last frame are one picture, by day and at night.
// Input: the graded film frame 0 (render-room.py MODE=film, film-finish.mjs), or a sharper
// still of the same camera (render-room.py MODE=preview FRAMES=0 PCT=...): FRAME=<png>.
// Writes lib/rest.json (where each patch sits, in scene px) for the site.
// Usage: node scripts/rest-pictures.mjs
import sharp from "sharp";
import { writeFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const room = root + "data/assets-source/render/out/room/";
// the film's desk frame, in the scene's own px (render-room.py DESK_R; the phone's in phone px)
const FRAME = { desk: [-464, -189, 2208, 1178], phone: [-130, 0, 650, 990] };
// Each hole is cut to the shape that really changes when its object is touched (16 Dec, Ananya:
// hovering the iPod must not change the folders), measured by scripts/rest-footprints.mjs from
// the running site, with the gaps inside filled so an object swaps as a whole
const FOOT = root + "data/assets-source/render/rest-footprints/";
const MOVERS = { desk: ["folders", "idcard", "ipod", "sketchbook"], phone: ["folders", "idcard", "ipod"] };
const FEATHER = { desk: 12, phone: 8 }; // scene px of soft edge

// a 0/1 mask blurred (sigma in px), as 0..1
async function blur(mask, W, H, sigma) {
  const buf = Buffer.from(mask.map((v) => v * 255));
  const b = await sharp(buf, { raw: { width: W, height: H, channels: 1 } }).blur(Math.max(0.3, sigma)).extractChannel(0).raw().toBuffer();
  return Float32Array.from(b, (v) => v / 255);
}
// the footprint at the frame's size, filled out to its outline (the convex hull: every object
// here is a card, a book, a player or a stack, so an object swaps as one whole piece)
async function footprint(kind, name, W, H, s) {
  const raw = await sharp(`${FOOT}${kind}-${name}.png`).resize(W, H).extractChannel(0).raw().toBuffer();
  const pts = [];
  for (let y = 0; y < H; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < W; x++) if (raw[y * W + x] > 127) { if (a < 0) a = x; b = x; }
    if (a >= 0) pts.push([a, y], [b + 1, y], [a, y + 1], [b + 1, y + 1]);
  }
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = [...lo.slice(0, -1), ...hi.slice(0, -1)];
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const yc = y + 0.5;
    let x0 = Infinity, x1 = -Infinity;
    for (let k = 0; k < hull.length; k++) {
      const [ax, ay] = hull[k], [bx, by] = hull[(k + 1) % hull.length];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) { const x = ax + ((yc - ay) / (by - ay)) * (bx - ax); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    }
    for (let x = Math.max(0, Math.ceil(x0 - 0.5)); x < Math.min(W, x1 - 0.5); x++) out[y * W + x] = 1;
  }
  void s;
  return out;
}

const out = { desk: {}, phone: {} };
for (const phone of [false, true]) {
  const kind = phone ? "phone" : "desk";
  for (const night of [false, true]) {
    const tag = (phone ? "-phone" : "") + (night ? "-night" : "");
    const src = process.env[`FRAME${tag.replace(/-/g, "_").toUpperCase()}`] || `${room}look${tag}-up/0000.png`;
    if (!existsSync(src)) { console.log("missing", src); continue; }
    const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const [fx, fy, fw, fh] = FRAME[kind];
    const W = info.width, H = info.height, s = W / fw; // image px a scene px
    // each mover's hole: 1 over its filled footprint, easing to 0 over FEATHER outside it
    const holes = {};
    for (const name of MOVERS[kind]) {
      const fill = await footprint(kind, name, W, H, s);
      const soft = await blur(fill, W, H, (FEATHER[kind] * s) / 2);
      const m = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) { const v = fill[i] ? 1 : Math.min(1, 2 * soft[i]); m[i] = v < 0.03 ? 0 : v; }
      holes[name] = { m };
    }
    // the frame: see-through where any hole is
    const base = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      let h = 0;
      for (const { m } of Object.values(holes)) h = Math.max(h, m[i]);
      base[4 * i] = data[3 * i]; base[4 * i + 1] = data[3 * i + 1]; base[4 * i + 2] = data[3 * i + 2];
      base[4 * i + 3] = Math.round(255 * (1 - h));
    }
    await sharp(base, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${root}public/render/rest${tag}.webp`);
    // each patch: solid over its whole hole (so frame + patch is the frame exactly), softening
    // only beyond it, where the frame underneath is solid anyway
    for (const [name, { m }] of Object.entries(holes)) {
      const solid = Uint8Array.from(m, (v) => (v > 0 ? 1 : 0));
      const grow = await blur(solid, W, H, (FEATHER[kind] * s) / 2);
      const alpha = Float32Array.from(solid, (v, i) => (v ? 1 : Math.min(1, 2 * grow[i]) < 0.03 ? 0 : Math.min(1, 2 * grow[i])));
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < W * H; i++) if (alpha[i] > 0) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      x1++; y1++;
      const w = x1 - x0, h = y1 - y0;
      const patch = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y + y0) * W + (x + x0), o = 4 * (y * w + x);
        patch[o] = data[3 * i]; patch[o + 1] = data[3 * i + 1]; patch[o + 2] = data[3 * i + 2];
        patch[o + 3] = Math.round(255 * alpha[i]);
      }
      await sharp(patch, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${root}public/render/rest-${name}${tag}.webp`);
      if (!night) out[kind][name] = [fx + x0 / s, fy + y0 / s, w / s, h / s].map((v) => +v.toFixed(2));
    }
    out[kind].frame = FRAME[kind];
    console.log("rest" + tag, W + "x" + H, Object.keys(holes).join(" "));
  }
}
writeFileSync(root + "lib/rest.json", JSON.stringify(out, null, 1) + "\n");
