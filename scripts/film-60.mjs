// The look films at 60 frames a second (30 Dec, Ananya: smoother on the way to the board).
// Every second frame is one of the 30 a second films' (16 Dec, 0000 to 0029); the ones in
// between come from render-room.py (MODE=film ONLY=1,3,5...57, out/room/<name>-60). They get the
// same grade, and at night the same match to the board (film-match.mjs END=board), read back
// from the last frame, where all of it applies. Then make-film.py makes the videos.
// Usage: node scripts/film-60.mjs look | look-night | look-phone | look-phone-night
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import sharp from "sharp";
import { grade } from "./render-grade.mjs";

const room = new URL("../data/assets-source/render/out/room/", import.meta.url).pathname;
const name = process.argv[2];
const night = name.includes("night");
const no = (n) => String(n).padStart(4, "0") + ".png";
const N = 59;
const graded = async (file) => grade(sharp(file).removeAlpha(), false, !night).png().toBuffer();
const raw = (x) => sharp(x).removeAlpha().raw().toBuffer({ resolveWithObject: true });

let luts = null;
if (night) {
  const [a, b] = await Promise.all([raw(await graded(`${room}${name}/${no(29)}`)), raw(`${room}${name}-up/${no(29)}`)]);
  luts = [0, 1, 2].map((c) => {
    const lut = new Float64Array(256).fill(NaN);
    for (let i = c; i < a.data.length; i += 3) lut[a.data[i]] = b.data[i];
    let prev = 0;
    for (let v = 0; v < 256; v++) lut[v] = Number.isNaN(lut[v]) ? Math.min(255, v + prev) : ((prev = lut[v] - v), lut[v]);
    return lut;
  });
}
for (const dir of ["up", "down"]) {
  rmSync(`${room}${name}-60-${dir}`, { recursive: true, force: true });
  mkdirSync(`${room}${name}-60-${dir}`, { recursive: true });
}
for (let f = 0; f < N; f++) {
  const up = `${room}${name}-60-up/${no(f)}`;
  if (f % 2 === 0) copyFileSync(`${room}${name}-up/${no(f / 2)}`, up);
  else {
    const { data, info } = await raw(await graded(`${room}${name}-60/${no(f)}`));
    const w = luts ? 0.5 * (1 - Math.cos((Math.PI * f) / (N - 1))) : 0;
    if (w) for (let i = 0; i < data.length; i++) data[i] = Math.round(data[i] + w * (luts[i % 3][data[i]] - data[i]));
    await sharp(data, { raw: info }).png().toFile(up);
  }
  copyFileSync(up, `${room}${name}-60-down/${no(N - 1 - f)}`);
}
console.log("60 a second:", name);
