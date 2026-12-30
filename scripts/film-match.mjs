// The films' desk end matched to the desk the site shows (15 Dec, Ananya: nothing may look
// different or weird while the film plays). The room was given a brighter, warmer day light and
// darker night edges on 4 Dec, and the board pictures and the films were rendered in it, but the
// desk pictures never were: so the film started a few tones lighter than the desk and only
// landed right on the board. This measures, colour by colour, how the film's first frame maps
// to the site's desk (scripts/check-match.mjs with KEEP=1 saves both, cropped alike) and eases
// that correction out over the film: all of it on the desk frame, none on the board frame.
// The phone films take the desktop's correction (the same lights).
// Usage (after film-finish.mjs, and KEEP=1 node scripts/check-match.mjs):
//   node scripts/film-match.mjs
import sharp from "sharp";
import { readdirSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const check = root + "screenshots/check/";
const room = root + "data/assets-source/render/out/room/";

async function curves(t, end = "desk") {
  const load = (f) => sharp(check + f).removeAlpha().resize(400, 225).blur(1.5).raw().toBuffer();
  const [site, film] = await Promise.all([load(`${end}${t}-site.png`), load(`${end}${t}-film.png`)]);
  const luts = [];
  for (let c = 0; c < 3; c++) {
    const sum = new Float64Array(256), n = new Float64Array(256);
    for (let i = c; i < film.length; i += 3) { sum[film[i]] += site[i]; n[film[i]]++; }
    // each film value's average site value; gaps filled in a straight line, then kept rising
    // and smoothed, so no tone can swap places with another
    const lut = new Float64Array(256).fill(NaN);
    for (let v = 0; v < 256; v++) if (n[v] >= 20) lut[v] = sum[v] / n[v];
    const known = [...lut.keys()].filter((v) => !Number.isNaN(lut[v]));
    const lo = known[0], hi = known[known.length - 1];
    for (let v = 0; v < 256; v++) {
      if (v < lo) lut[v] = v * (lut[lo] / Math.max(lo, 1));
      else if (v > hi) lut[v] = lut[hi] + (v - hi) * ((255 - lut[hi]) / Math.max(255 - hi, 1));
      else if (Number.isNaN(lut[v])) {
        const a = known.filter((k) => k < v).pop(), b = known.find((k) => k > v);
        lut[v] = lut[a] + ((lut[b] - lut[a]) * (v - a)) / (b - a);
      }
    }
    for (let v = 1; v < 256; v++) lut[v] = Math.max(lut[v], lut[v - 1]);
    const sm = new Float64Array(256);
    for (let v = 0; v < 256; v++) {
      let s = 0, k = 0;
      for (let d = -6; d <= 6; d++) if (v + d >= 0 && v + d < 256) { s += lut[v + d]; k++; }
      sm[v] = Math.min(255, Math.max(0, s / k));
    }
    luts.push(sm);
  }
  return luts;
}

async function apply(folder, luts, reverse, end = "desk") {
  const files = readdirSync(folder).filter((f) => f.endsWith(".png")).sort();
  const last = files.length - 1;
  for (let i = 0; i < files.length; i++) {
    const at = reverse ? last - i : i; // place along the look up: 0 desk, last board
    const w = end === "board" ? 0.5 * (1 - Math.cos((Math.PI * at) / last)) : 0.5 * (1 + Math.cos((Math.PI * at) / last));
    if (w < 0.002) continue;
    const { data, info } = await sharp(folder + files[i]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let p = 0; p < data.length; p += 3)
      for (let c = 0; c < 3; c++) data[p + c] = Math.round(data[p + c] + w * (luts[c][data[p + c]] - data[p + c]));
    await sharp(data, { raw: info }).png().toFile(folder + files[i] + ".tmp.png");
    await sharp(folder + files[i] + ".tmp.png").toFile(folder + files[i]);
  }
  const { rmSync } = await import("node:fs");
  for (const f of readdirSync(folder)) if (f.endsWith(".tmp.png")) rmSync(folder + f);
}

// END=board: the same for the board end (15 Dec: the night board's cards came out a little
// darker in the film than on the site), all of it on the board frame, none on the desk frame
const END = process.env.END || "desk";
// ONLY=day or ONLY=night matches just those films (each film is matched once, after its render)
const only = process.env.ONLY;
for (const t of only === "day" ? [""] : only === "night" ? ["-night"] : ["", "-night"]) {
  const luts = await curves(t, END);
  const show = (v) => luts.map((l) => Math.round(l[v])).join("/");
  console.log(`${END}${t}: 40 -> ${show(40)}, 100 -> ${show(100)}, 180 -> ${show(180)}`);
  for (const phone of ["", "-phone"]) {
    const name = `look${phone}${t}`;
    await apply(`${room}${name}-up/`, luts, false, END);
    await apply(`${room}${name}-down/`, luts, true, END);
    console.log("matched", name);
  }
}
