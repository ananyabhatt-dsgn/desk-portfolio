// Bakes a see-through paper fibre texture for the folders (master doc §6, visual skin).
// It holds only fibres, specks and faint mottling in ink and paper tones, so it sits
// over any folder colour in either theme. Tiles seamlessly.
// Usage: npm run bake:paper  ->  public/textures/paper-fibre.webp
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const SIZE = 256; // tile in scene px
const SCALE = 2; // baked at 2x for sharp screens

const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
const token = (name) => tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4));
const [ir, ig, ib] = rgb(token("ink-fixed"));
const [pr, pg, pb] = rgb(token("paper-bright"));

// colour + alpha taken from the noise's red channel: alpha = k * R + c
const tint = (r, g, b, k, c) => `0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${k} 0 0 0 ${c}`;

const layer = (id, freq, octaves, seed, matrix) => `
  <filter id="${id}" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="${seed}" stitchTiles="stitch"/>
    <feColorMatrix type="matrix" values="${matrix}"/>
  </filter>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE * SCALE}" height="${SIZE * SCALE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    ${layer("mottle", "0.012", 3, 2, tint(ir, ig, ib, 0.32, -0.12))}
    ${layer("grain", "0.65", 2, 7, tint(ir, ig, ib, 0.5, -0.22))}
    ${layer("fibreH", "0.06 0.7", 2, 5, tint(ir, ig, ib, 1.1, -0.69))}
    ${layer("fibreV", "0.7 0.06", 2, 9, tint(pr, pg, pb, 1.4, -0.88))}
    ${layer("specks", "0.9", 1, 21, tint(ir, ig, ib, 1.6, -1.08))}
  </defs>
  ${["mottle", "grain", "fibreH", "fibreV", "specks"]
    .map((id) => `<rect width="${SIZE}" height="${SIZE}" filter="url(#${id})"/>`)
    .join("")}
</svg>`;

mkdirSync(new URL("../public/textures/", import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
const dataUrl = await page.evaluate(async (svgText) => {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext("2d").drawImage(img, 0, 0);
  return canvas.toDataURL("image/webp", 0.8);
}, svg);
writeFileSync(new URL("../public/textures/paper-fibre.webp", import.meta.url), Buffer.from(dataUrl.split(",")[1], "base64"));
console.log("public/textures/paper-fibre.webp");
await browser.close();
