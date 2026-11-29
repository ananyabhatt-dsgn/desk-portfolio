// Bakes the procedural wood desk into one image per theme (master doc §1).
// The grain is SVG fractal noise stretched sideways, plus streaks, fine fibre,
// a few knots and faint plank seams. Colours are read from app/tokens.css.
// Usage: npm run bake:wood   ->  public/textures/wood-day.webp, wood-night.webp
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const W = 1280; // one tile in scene px; tiles repeat seamlessly side to side
const PLANK = 256; // plank height in scene px (about 13 cm)
const PLANKS = 4;
const H = PLANK * PLANKS;
const SCALE = 2; // baked at 2x for sharp screens

const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
const token = (name) => {
  const m = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --${name} not found`);
  return m[1];
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function woodSvg({ from, to, streak }, isNight) {
  const [f, t, s] = [rgb(from), rgb(to), rgb(streak)];
  const contrast = 1.25; // route 1 test, 29 Nov: a calmer, illustrated grain (was 2.4)
  const fn = (ch) => {
    const slope = (t[ch] - f[ch]) * contrast;
    const intercept = f[ch] + (t[ch] - f[ch]) * (0.5 - contrast / 2);
    return `type="linear" slope="${slope.toFixed(4)}" intercept="${intercept.toFixed(4)}"`;
  };
  const filters = [];
  const planks = [];
  for (let p = 0; p < PLANKS; p++) {
    const seed = 11 + p * 7;
    filters.push(`
      <filter id="grain${p}" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0023 0.055" numOctaves="5" seed="${seed}" stitchTiles="stitch" result="n"/>
        <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g"/>
        <feComponentTransfer in="g" result="base">
          <feFuncR ${fn(0)}/><feFuncG ${fn(1)}/><feFuncB ${fn(2)}/><feFuncA type="linear" slope="0" intercept="1"/>
        </feComponentTransfer>

        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.21" numOctaves="2" seed="${seed + 3}" stitchTiles="stitch" result="sn"/>
        <feColorMatrix in="sn" type="matrix" values="0 0 0 0 ${s[0]}  0 0 0 0 ${s[1]}  0 0 0 0 ${s[2]}  5.5 0 0 0 -3.15" result="streaks"/>
        <feComposite in="streaks" in2="base" operator="over" result="withStreaks"/>

        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.75" numOctaves="2" seed="${seed + 5}" stitchTiles="stitch" result="fn"/>
        <feColorMatrix in="fn" type="matrix" values="0 0 0 0 ${s[0]}  0 0 0 0 ${s[1]}  0 0 0 0 ${s[2]}  ${isNight ? 0.9 : 0.7} 0 0 0 -0.3" result="fibre"/>
        <feComposite in="fibre" in2="withStreaks" operator="over"/>
      </filter>`);
    planks.push(`<rect x="0" y="${p * PLANK}" width="${W}" height="${PLANK}" filter="url(#grain${p})"/>`);
  }

  // A few small knots: rings pulled along the grain by the same kind of noise
  const knots = [
    [430, 50, 22, 7],
    [1188, 470, 18, 6],
    [560, 860, 30, 10],
  ]
    .map(
      ([cx, cy, rx, ry]) => `
      <g filter="url(#wobble)" opacity="${isNight ? 0.3 : 0.22}">
        ${[1, 1.6, 2.3, 3.1, 4]
          .map(
            (k, i) =>
              `<ellipse cx="${cx}" cy="${cy}" rx="${rx * k}" ry="${ry * k * (1 - i * 0.06)}" fill="none" stroke="${streak}" stroke-width="${i === 0 ? 2 : 0.8}"/>`
          )
          .join("")}
        <ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.7}" ry="${ry * 0.6}" fill="${streak}"/>
      </g>`
    )
    .join("");

  // Faint seams between planks, including the tile edges so tiles join cleanly
  const seams = Array.from({ length: PLANKS + 1 }, (_, i) => i * PLANK)
    .map((y) => `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="${streak}" stroke-width="1.4" opacity="0.5"/>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * SCALE}" height="${H * SCALE}" viewBox="0 0 ${W} ${H}">
    <defs>
      ${filters.join("")}
      <filter id="wobble" x="-50%" y="-50%" width="200%" height="200%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="2" seed="4" result="w"/>
        <feDisplacementMap in="SourceGraphic" in2="w" scale="10" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
    ${planks.join("")}
    ${knots}
    ${seams}
  </svg>`;
}

const themes = {
  day: { from: token("wood-day-from"), to: token("wood-day-to"), streak: token("wood-day-streak") },
  night: { from: token("wood-night-from"), to: token("wood-night-to"), streak: token("wood-night-streak") },
};

mkdirSync(new URL("../public/textures/", import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, colours] of Object.entries(themes)) {
  const svg = woodSvg(colours, name === "night");
  const dataUrl = await page.evaluate(async (svgText) => {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext("2d").drawImage(img, 0, 0);
    return canvas.toDataURL("image/webp", 0.82);
  }, svg);
  const out = new URL(`../public/textures/wood-${name}.webp`, import.meta.url);
  writeFileSync(out, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`public/textures/wood-${name}.webp`);
}
await browser.close();
