// Makes the browser tab icon and the phone home-screen icon (16 Nov, Ananya chose the
// stamped initials): AB in the name stamp's typewriter letters (Special Elite) inside a
// double-ruled box, ink on manila, the Projects folder colour.
// Drawn in a browser so the typewriter font is used, then saved as PNGs:
//   app/icon.png        64 × 64, the browser tab (shown at 16 or 32px)
//   app/apple-icon.png  180 × 180, the home screen (the phone rounds the corners itself)
// Usage: npm run make:icons
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const tokens = readFileSync(new URL("../app/tokens.css", import.meta.url), "utf8");
const token = (name) => tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const INK = token("ink-fixed");
const MANILA = token("folder-projects");

// 32-unit drawing; rounded corners only on the tab icon
const icon = (rounded) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect x="${rounded ? 1 : 0}" y="${rounded ? 1 : 0}" width="${rounded ? 30 : 32}" height="${rounded ? 30 : 32}" rx="${rounded ? 4 : 0}" fill="${MANILA}"/>
  <rect x="3.5" y="5.5" width="25" height="21" fill="none" stroke="${INK}" stroke-width="1.8"/>
  <rect x="5.5" y="7.5" width="21" height="17" fill="none" stroke="${INK}" stroke-width="1"/>
  <text x="16" y="21.5" text-anchor="middle" font-family="Special Elite" font-size="13.5" fill="${INK}" stroke="${INK}" stroke-width=".35">AB</text>
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<link href="https://fonts.googleapis.com/css2?family=Special+Elite&display=block" rel="stylesheet">`);
await page.evaluate(async () => {
  await document.fonts.load('20px "Special Elite"');
  await document.fonts.ready;
});
for (const [file, size, rounded] of [["app/icon.png", 64, true], ["app/apple-icon.png", 180, false]]) {
  const html = `<div id="i" style="width:${size}px;height:${size}px">${icon(rounded).replace("<svg ", `<svg width="${size}" height="${size}" `)}</div>`;
  await page.evaluate((h) => { document.body.style.margin = "0"; document.body.innerHTML = h; }, html);
  await page.locator("#i").screenshot({ path: new URL(`../${file}`, import.meta.url).pathname, omitBackground: true });
  console.log(file);
}
await browser.close();
