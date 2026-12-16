// A room still graded as film-finish.mjs grades the film's frames (16 Dec), for
// rest-pictures.mjs (FRAME=...). Usage: node scripts/frame-grade.mjs <in.png> <out.png> [1 = night]
import sharp from "sharp";
import { grade } from "./render-grade.mjs";
const [, , src, dst, night] = process.argv;
await grade(sharp(src).removeAlpha(), false, night !== "1").png().toFile(dst);
console.log("graded", dst);
