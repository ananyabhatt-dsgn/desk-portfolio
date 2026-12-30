// The look films (3 Dec, change list item 4): grades the room's frames (render-room.py
// MODE=film, data/assets-source/render/out/room/look[-phone][-night]) with the same grade as every
// other render, as the look up and, played backwards, the look down. make-film.py then makes
// them into videos. Usage: node scripts/film-finish.mjs look-night
import sharp from "sharp";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { grade } from "./render-grade.mjs";

const root = new URL("../", import.meta.url).pathname;
const name = process.argv[2];
const src = `${root}data/assets-source/render/out/room/${name}/`;
const frames = readdirSync(src).filter((f) => f.endsWith(".png")).sort();
for (const dir of ["up", "down"]) {
  const out = `${root}data/assets-source/render/out/room/${name}-${dir}/`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const list = dir === "up" ? frames : [...frames].reverse();
  for (let i = 0; i < list.length; i++) {
    await grade(sharp(src + list[i]).removeAlpha(), false, !name.includes("night")).png().toFile(out + String(i).padStart(4, "0") + ".png");
  }
}
console.log("graded", frames.length, "frames of", name);
