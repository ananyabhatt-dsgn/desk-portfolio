// Every desk picture from the one room (16 Dec, change 34). Turns render-room.py MODE=set's
// shots (data/assets-source/render/out/room/set<TAG>/) into the site's own pictures, same names and
// sizes as before, graded as the film's frames:
//   bg        the desk under everything
//   lamp      the lamp alone
//   <pic>     each object alone, laid into the site's own picture box (set.json: the box's
//             corners in the shot); the sliding things (kind "add") carry their own shadow, taken
//             as how much darker the room is with them than without (graded first, so it lands
//             on the graded bg exactly)
//   open      rest-open[-night].webp: the whole desk with a folder open (desktop)
// The phone's ipod and ID card pictures get "-phone" (they used the big screen's before).
// Usage: TAG="" | -night | -phone | -phone-night  node scripts/room-set.mjs [out-dir]
import sharp from "sharp";
import { existsSync, readFileSync } from "node:fs";
import { grade } from "./render-grade.mjs";

const root = new URL("../", import.meta.url).pathname;
const TAG = process.env.TAG ?? "";
const NIGHT = TAG.includes("night"), PHONE = TAG.includes("phone");
const SUN = !NIGHT;
const src = `${root}data/assets-source/render/out/room/set${TAG}/`;
const out = process.argv[2] ?? `${root}public/render/`;
const info = JSON.parse(readFileSync(src + "set.json", "utf8"));
const NT = NIGHT ? "-night" : "";
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);

const raw = async (img) => img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// output px (u, v) -> box fraction -> source px p0 + s (p1 - p0) + t (p2 - p0), premultiplied
function warp(data, W, H, [p0, p1, p2], OW, OH) {
  const out4 = Buffer.alloc(OW * OH * 4);
  const ax = (p1[0] - p0[0]) / OW, ay = (p1[1] - p0[1]) / OW, bx = (p2[0] - p0[0]) / OH, by = (p2[1] - p0[1]) / OH;
  for (let v = 0; v < OH; v++) {
    for (let u = 0; u < OW; u++) {
      const x = p0[0] + (u + 0.5) * ax + (v + 0.5) * bx - 0.5, y = p0[1] + (u + 0.5) * ay + (v + 0.5) * by - 0.5;
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      let r = 0, g = 0, b = 0, a = 0;
      for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
        const sx = x0 + dx, sy = y0 + dy;
        if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
        const k = (sy * W + sx) * 4, al = data[k + 3] / 255;
        r += data[k] * al * w; g += data[k + 1] * al * w; b += data[k + 2] * al * w; a += al * w;
      }
      const o = (v * OW + u) * 4;
      if (a > 0.002) {
        out4[o] = Math.round(r / a); out4[o + 1] = Math.round(g / a); out4[o + 2] = Math.round(b / a);
        out4[o + 3] = Math.round(Math.min(1, a) * 255);
      }
    }
  }
  return out4;
}

const lum = (d, k) => 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2];

async function piece(tag, p, bare = tag + "-bare") {
  // the object alone, graded as a see-through render
  const P = await raw(grade(sharp(src + tag + ".png"), true, SUN));
  const { width: W, height: H } = P.info, d = P.data;
  if (p.kind === "add") {
    // its shadow: how much darker the room is with it (both graded as the frame is)
    const A = await raw(grade(sharp(src + tag + "-add.png").removeAlpha(), false, SUN));
    const R = await raw(grade(sharp(src + bare + ".png").removeAlpha(), false, SUN));
    for (let i = 0; i < W * H; i++) {
      const k = i * 4, ao = d[k + 3] / 255;
      const lb = lum(R.data, k), la = lum(A.data, k);
      let as = lb > 1 ? Math.max(0, Math.min(1, 1 - la / lb)) : 0;
      if (as < 0.012) as = 0; // render noise, not shadow
      // the object over its shadow (black, as A = R x (1 - shadow))
      const a = ao + as * (1 - ao);
      if (a <= 0) continue;
      for (let c = 0; c < 3; c++) d[k + c] = Math.round((d[k + c] * ao) / a);
      d[k + 3] = Math.round(a * 255);
    }
  }
  const [OW, OH] = p.size;
  return sharp(warp(d, W, H, p.corners, OW, OH), { raw: { width: OW, height: OH, channels: 4 } });
}

const want = (n) => !ONLY.length || ONLY.includes(n);
if (want("bg")) {
  // straight down over the whole area; inside the film's frame, the film camera's own bare desk
  // (its sheen as seen in the frame), so the pieces under the frame match it (16 Dec)
  let bg = grade(sharp(src + "bg.png").removeAlpha(), false, SUN);
  if (existsSync(src + "frame-bare.png")) {
    const { area, scale } = info.bg, [fx, fy, fw, fh] = info.frame;
    const fb = await sharp(src + "frame-bare.png").metadata();
    const k = (scale * fw) / fb.width;
    const W = Math.round(fb.width * k), H = Math.round(fb.height * k);
    let left = Math.round((fx - area[0]) * scale), top = Math.round((fy - area[1]) * scale);
    const bgm = await sharp(src + "bg.png").metadata();
    let img = sharp(await grade(sharp(src + "frame-bare.png").removeAlpha(), false, SUN).resize(W, H).png().toBuffer());
    // keep only the part that lies on bg
    const cx = Math.max(0, -left), cy = Math.max(0, -top);
    const cw = Math.min(W - cx, bgm.width - Math.max(0, left)), ch = Math.min(H - cy, bgm.height - Math.max(0, top));
    img = await img.extract({ left: cx, top: cy, width: cw, height: ch }).png().toBuffer();
    bg = sharp(await bg.png().toBuffer()).composite([{ input: img, left: Math.max(0, left), top: Math.max(0, top) }]);
    console.log("bg: film camera inside", [Math.max(0, left), Math.max(0, top), cw, ch].join(","));
  }
  await bg.webp({ quality: 86 }).toFile(`${out}bg${PHONE ? "-phone" : ""}${NT}.webp`);
  console.log("bg");
}
if (want("lamp")) {
  // the lamp with its shadow (against bg, the bare room), already in the site's own area
  const m = await sharp(src + "lamp.png").metadata();
  const img = await piece("lamp", { kind: "add", size: [m.width, m.height], corners: [[0, 0], [m.width, 0], [0, m.height]] }, "bg");
  await img.webp({ quality: 88, alphaQuality: 90 }).toFile(`${out}lamp${PHONE ? "-phone" : ""}${NT}.webp`);
  console.log("lamp");
}
for (const [tag, p] of Object.entries(info.pics)) {
  if (!want(tag)) continue;
  if (!existsSync(src + tag + ".png")) { console.log("MISSING", tag); process.exitCode = 1; continue; }
  const file = `${tag}${PHONE ? "-phone" : ""}${NT}.webp`;
  await (await piece(tag, p)).webp({ quality: 88, alphaQuality: 90 }).toFile(out + file);
  console.log(tag, "->", file);
}
if (!PHONE && want("open") && existsSync(src + "open.png")) {
  await grade(sharp(src + "open.png").removeAlpha(), false, SUN).webp({ quality: 88 }).toFile(`${out}rest-open${NT}.webp`);
  console.log("open");
}
