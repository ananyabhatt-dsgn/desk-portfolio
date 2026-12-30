// Bakes the textures for the notice board scene (master doc items 18 and 19):
//   wall-weave.webp:   the cubicle wall's fabric: a fine, soft speckle laid over the wall
//                      colour, smooth like the wall in Ananya's prototype (2 Nov)
//   frame-wood-h.webp: the board frame's wood (colours from the chalkboard reference photo,
//   frame-wood-v.webp  2 Nov), grain running along the top and bottom (h) or the sides (v)
// They tile seamlessly. The board's surface is Ananya's green cloth photo
// (public/assets/board-cloth.webp, from data/source-photos/board-green-cloth.jpg turned 90° clockwise, 16 Nov).
// Usage: npm run bake:board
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

// Frame wood: grain stretched along the length, streaks and fine fibre, in the
// --frame-wood-* colours. 1024 × 128 scene px, laid along the top and bottom.
const [wf, wt, ws] = ["from", "to", "streak"].map((k) => rgb(token(`frame-wood-${k}`)).map(Number));
const ramp = (ch) => {
  const contrast = 2.2;
  const slope = (wt[ch] - wf[ch]) * contrast;
  const intercept = wf[ch] + (wt[ch] - wf[ch]) * (0.5 - contrast / 2);
  return `type="linear" slope="${slope.toFixed(4)}" intercept="${intercept.toFixed(4)}"`;
};
const frameWood = `<svg xmlns="http://www.w3.org/2000/svg" width="${1024 * 2}" height="${128 * 2}" viewBox="0 0 1024 128">
  <filter id="w" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.05" numOctaves="4" seed="31" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g"/>
    <feComponentTransfer in="g" result="base">
      <feFuncR ${ramp(0)}/><feFuncG ${ramp(1)}/><feFuncB ${ramp(2)}/><feFuncA type="linear" slope="0" intercept="1"/>
    </feComponentTransfer>
    <feTurbulence type="fractalNoise" baseFrequency="0.003 0.16" numOctaves="2" seed="37" stitchTiles="stitch" result="sn"/>
    <feColorMatrix in="sn" type="matrix" values="0 0 0 0 ${ws[0]}  0 0 0 0 ${ws[1]}  0 0 0 0 ${ws[2]}  3.2 0 0 0 -1.9" result="streaks"/>
    <feComposite in="streaks" in2="base" operator="over" result="ws"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.03 0.9" numOctaves="2" seed="41" stitchTiles="stitch" result="fn"/>
    <feColorMatrix in="fn" type="matrix" values="0 0 0 0 ${ws[0]}  0 0 0 0 ${ws[1]}  0 0 0 0 ${ws[2]}  0.45 0 0 0 -0.2" result="fibre"/>
    <feComposite in="fibre" in2="ws" operator="over"/>
  </filter>
  <rect width="1024" height="128" filter="url(#w)"/>
</svg>`;

const outputs = {
  "frame-wood-h.webp": frameWood,
  "frame-wood-v.webp": { svg: frameWood, rotate: true },
  "wall-weave.webp": texture(256, [
    ["speckDark", "0.55", 2, 4, tint(ir, ig, ib, 0.16, -0.06)],
    ["speckLight", "0.6", 2, 8, tint(pr, pg, pb, 0.2, -0.08)],
    ["cloud", "0.012", 2, 12, tint(ir, ig, ib, 0.08, -0.03)],
  ]),
};

mkdirSync(new URL("../public/textures/", import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, out] of Object.entries(outputs)) {
  const { svg, rotate = false } = typeof out === "string" ? { svg: out } : out;
  const dataUrl = await page.evaluate(
    async ([svgText, turn]) => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = turn ? img.height : img.width;
      canvas.height = turn ? img.width : img.height;
      const ctx = canvas.getContext("2d");
      if (turn) {
        ctx.translate(canvas.width, 0);
        ctx.rotate(Math.PI / 2); // grain runs down the sides
      }
      ctx.drawImage(img, 0, 0);
      return canvas.toDataURL("image/webp", 0.8);
    },
    [svg, rotate],
  );
  writeFileSync(new URL(`../public/textures/${file}`, import.meta.url), Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`public/textures/${file}`);
}
await browser.close();
