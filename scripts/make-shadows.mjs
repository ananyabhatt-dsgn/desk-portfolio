// Soft paper shadows for the sheets inside the desk folders, drawn once as pictures
// (speed check, 16 Nov). The same shadow as guardrails Do 6 (offset -2, 3; 6px soft
// edge), but a live SVG shadow filter on 15 sheets made Safari redraw them on every
// frame of a folder peek. The picture is the shadow at full strength; the site sets its
// strength with --shadow-soft-opacity, so it still deepens at night.
// Sizes are the sheets' scene px; the picture has PAD of soft edge all round.
// Usage: npm run make:shadows
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

export const PAD = 12;
const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
const INK = tokens.match(/--ink-fixed:\s*(#[0-9a-fA-F]{6})/)[1];
const SHEETS = { "sheet-shadow.webp": [541, 419], "polaroid-shadow.webp": [144, 175] };
const SCALE = 2;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, [w, h]] of Object.entries(SHEETS)) {
  const url = await page.evaluate(
    ({ w, h, pad, ink, s }) => {
      const c = document.createElement("canvas");
      c.width = (w + pad * 2) * s;
      c.height = (h + pad * 2) * s;
      const g = c.getContext("2d");
      g.scale(s, s);
      g.filter = "blur(3px)"; // the same softness as stdDeviation 3
      g.fillStyle = ink;
      g.fillRect(pad, pad, w, h);
      return c.toDataURL("image/webp", 0.8);
    },
    { w, h, pad: PAD, ink: INK, s: SCALE },
  );
  writeFileSync(new URL(`../public/textures/${file}`, import.meta.url), Buffer.from(url.split(",")[1], "base64"));
  console.log(`public/textures/${file}`);
}
await browser.close();
