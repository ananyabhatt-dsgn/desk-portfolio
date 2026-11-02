// Bakes two see-through textures for the notice board scene (master doc items 18 and 19):
//   chalk-dust.webp: faint chalk haze, eraser swipes and dust specks in the paper colour,
//                    laid over the green board in either theme
//   wall-weave.webp: the cubicle wall's fine woven fabric, laid over the wall colour
// Both tile seamlessly. Usage: npm run bake:board
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Baked at 2x for sharp screens; the soft chalk dust is fine at 1x and much lighter

const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
const token = (name) => tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4));
const [ir, ig, ib] = rgb(token("ink-fixed"));
const [pr, pg, pb] = rgb(token("paper-fixed"));

// colour + alpha taken from the noise's red channel: alpha = k * R + c
const tint = (r, g, b, k, c) => `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${k} 0 0 0 ${c}`;
const layer = (id, freq, octaves, seed, matrix) => `
  <filter id="${id}" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>
    <feColorMatrix type="matrix" values="${matrix}"/>
  </filter>`;
const texture = (size, layers, SCALE = 2) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size * SCALE}" height="${size * SCALE}" viewBox="0 0 ${size} ${size}">
  <defs>${layers.map((l) => layer(...l)).join("")}</defs>
  ${layers.map(([id]) => `<rect width="${size}" height="${size}" filter="url(#${id})"/>`).join("")}
</svg>`;

const outputs = {
  "chalk-dust.webp": texture(512, [
    ["haze", "0.006", 3, 3, tint(pr, pg, pb, 0.2, -0.05)],
    ["swipes", "0.004 0.02", 2, 11, tint(pr, pg, pb, 0.26, -0.1)],
    ["dust", "0.75", 2, 17, tint(pr, pg, pb, 1.5, -0.98)],
    ["shade", "0.02", 2, 23, tint(ir, ig, ib, 0.22, -0.08)],
  ], 1),
  "wall-weave.webp": texture(128, [
    ["warp", "0.03 0.9", 2, 4, tint(ir, ig, ib, 0.5, -0.18)],
    ["weft", "0.9 0.03", 2, 8, tint(pr, pg, pb, 0.55, -0.2)],
    ["slub", "0.08", 2, 12, tint(ir, ig, ib, 0.3, -0.1)],
  ]),
};

mkdirSync(new URL("../public/textures/", import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, svg] of Object.entries(outputs)) {
  const dataUrl = await page.evaluate(async (svgText) => {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext("2d").drawImage(img, 0, 0);
    return canvas.toDataURL("image/webp", 0.7);
  }, svg);
  writeFileSync(new URL(`../public/textures/${file}`, import.meta.url), Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`public/textures/${file}`);
}
await browser.close();
