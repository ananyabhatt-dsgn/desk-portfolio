// The desk at rest is the film's own landing frame (16 Dec, Ananya: "the entire photo should be
// exact except the viewing angles, nothing should be changing"). Until then the resting desk was
// a collage of separately lit renders, so the picture shifted as the film handed over. Now:
//   rest[-phone][-night].webp   the film's desk frame, with soft holes where an object can move
//   rest-<obj>[-phone][-night].webp   that frame's patch over each hole
// The site lays the frame over the whole desk; the separate pieces stay underneath and a patch
// fades away only while its object is hovered, focused or moving (DeskScene, .rest*), so the
// desk you land on and the film's last frame are one picture, by day and at night.
// Input: the graded film frame 0 (render-room.py MODE=film, film-finish.mjs), or a sharper
// still of the same camera (render-room.py MODE=preview FRAMES=0 PCT=...): FRAME=<png>.
// Writes lib/rest.json (where each patch sits, in scene px) for the site.
// Usage: node scripts/rest-pictures.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const L = JSON.parse(readFileSync(root + "lib/layout.json", "utf8"));
const room = root + "assets-source/render/out/room/";
// the film's desk frame, in the scene's own px (render-room.py DESK_R; the phone's in phone px)
const FRAME = { desk: [-464, -189, 2208, 1178], phone: [-130, 0, 650, 990] };
// what moves when touched, and how far round it its picture may change (scene px): the folder
// peeks up out of the stack, the ID card shows its back, the iPod and sketchbook lift
const MOVERS = {
  // [top, right, bottom, left] in the object's own frame. The folder tabs stand up to 180 px
  // above the stack's box, and a peeking folder rises about 30 more (measured 16 Dec)
  desk: { folders: [245, 30, 60, 65], idcard: [80, 100, 80, 80], ipod: [60, 60, 60, 60], sketchbook: [70, 70, 90, 50] },
  phone: { folders: [150, 40, 40, 40], idcard: [60, 60, 60, 60], ipod: [50, 50, 50, 50] },
};
const FEATHER = { desk: 24, phone: 16 }; // scene px of soft edge

const out = { desk: {}, phone: {} };
for (const phone of [false, true]) {
  const kind = phone ? "phone" : "desk";
  const places = phone ? L.deskPhone : L.desk;
  for (const night of [false, true]) {
    const tag = (phone ? "-phone" : "") + (night ? "-night" : "");
    const src = process.env[`FRAME${tag.replace(/-/g, "_").toUpperCase()}`] || `${room}look${tag}-up/0000.png`;
    if (!existsSync(src)) { console.log("missing", src); continue; }
    const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const [fx, fy, fw, fh] = FRAME[kind];
    const W = info.width, H = info.height, s = W / fw; // image px a scene px
    // each mover's hole: 1 inside its box grown by its margins, easing to 0 over FEATHER
    const holes = {};
    for (const [name, [mt, mr, mb, ml]] of Object.entries(MOVERS[kind])) {
      const p = places[name];
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2, a = (-p.rotation * Math.PI) / 180;
      const F = FEATHER[kind];
      const m = new Float32Array(W * H);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const sx = fx + (x + 0.5) / s - cx, sy = fy + (y + 0.5) / s - cy;
        const u = sx * Math.cos(a) - sy * Math.sin(a), v = sx * Math.sin(a) + sy * Math.cos(a); // in the object's own frame
        const ox = Math.max(-p.w / 2 - ml - u, u - p.w / 2 - mr, 0), oy = Math.max(-p.h / 2 - mt - v, v - p.h / 2 - mb, 0);
        const d = Math.hypot(ox, oy);
        m[y * W + x] = d <= 0 ? 1 : Math.max(0, 1 - d / F); // soft-edged in the frame
        if (d < 2 * F) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      }
      holes[name] = { m, box: [x0, y0, x1 + 1, y1 + 1] };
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
    for (const [name, { m, box }] of Object.entries(holes)) {
      const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0;
      const F = FEATHER[kind] * s;
      const patch = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y + y0) * W + (x + x0), o = 4 * (y * w + x);
        // distance outside the hole's soft edge, from the hole mask: m > 0 inside the soft hole
        let al = m[i] > 0 ? 1 : 0;
        if (!al) {
          // grow by the feather: the nearest hole pixel within F, sampled on a coarse ring
          let best = Infinity;
          for (let r = 1; r <= F; r += 1) {
            for (let t = 0; t < 16; t++) {
              const xx = Math.round(x + x0 + r * Math.cos((t * Math.PI) / 8)), yy = Math.round(y + y0 + r * Math.sin((t * Math.PI) / 8));
              if (xx >= 0 && yy >= 0 && xx < W && yy < H && m[yy * W + xx] > 0) { best = r; break; }
            }
            if (best < Infinity) break;
          }
          al = best < Infinity ? 1 - best / F : 0;
        }
        patch[o] = data[3 * i]; patch[o + 1] = data[3 * i + 1]; patch[o + 2] = data[3 * i + 2];
        patch[o + 3] = Math.round(255 * al);
      }
      await sharp(patch, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${root}public/render/rest-${name}${tag}.webp`);
      if (!night) out[kind][name] = [fx + x0 / s, fy + y0 / s, w / s, h / s].map((v) => +v.toFixed(2));
    }
    out[kind].frame = FRAME[kind];
    console.log("rest" + tag, W + "x" + H, Object.keys(holes).join(" "));
  }
}
writeFileSync(root + "lib/rest.json", JSON.stringify(out, null, 1) + "\n");
