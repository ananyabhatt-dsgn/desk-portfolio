// Makes the small copies of the desk and board pictures (see variants.mjs) and writes
// lib/images.generated.json (which copies exist) and app/images.generated.css (the textures).
// Runs by itself before `npm run dev` and `npm run build`; only new or changed pictures take time.
import { readdirSync, writeFileSync } from "node:fs";
import { pool, variants } from "./variants.mjs";

const root = new URL("../", import.meta.url).pathname;
// not used by any page
const SKIP = /^(light|sun)\.webp$|sticker|highlighter|board-cloth/;
const CROP = /^board-(board|cards|desk)/;
const jobs = [];
for (const dir of ["render", "assets", "textures"])
  for (const f of readdirSync(`${root}public/${dir}`))
    if (/\.(webp|jpe?g)$/.test(f) && !SKIP.test(f)) jobs.push({ dir, f, key: `${dir}/${f}` });

const out = {};
await pool(jobs, 3, async ({ dir, f, key }) => {
  const src = `${root}public/${key}`;
  const { default: sharp } = await import("sharp");
  const { width } = await sharp(src).metadata();
  // full size for sharp (retina) screens, and smaller steps for ordinary ones and phones
  const widths = dir === "textures" ? [Math.min(width, 1600)] : width > 700 ? [width / 2, width * 0.72, width] : [width];
  const v = await variants(src, key.replace(/\.\w+$/, ""), widths, { crop: CROP.test(f), quality: dir === "textures" ? 55 : 62 });
  out[key] = v.crop ? [v.hash, v.sizes, v.crop] : [v.hash, v.sizes];
});
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(`${root}lib/images.generated.json`, JSON.stringify(sorted) + "\n");

const plain = []; // for browsers that cannot choose between two kinds of picture
const css = Object.entries(sorted)
  .filter(([k]) => k.startsWith("textures/"))
  .map(([k, [hash, sizes]]) => {
    const name = k.replace(/\.\w+$/, "");
    plain.push(`  --tex-${name.slice(9)}: url("/${k}");`);
    return `    --tex-${name.slice(9)}: image-set(url("/o/${name}.${hash}.${sizes.at(-1)}.avif") type("image/avif"), url("/${k}") type("image/webp"));`;
  });
writeFileSync(`${root}app/images.generated.css`, `/* Made by scripts/optimise-images.mjs */\n:root {\n${plain.join("\n")}\n}\n@supports (background: image-set(url("a.avif") type("image/avif"))) {\n  :root {\n${css.join("\n")}\n  }\n}\n`);
console.log(`pictures: ${jobs.length} desk and board pictures ready`);
