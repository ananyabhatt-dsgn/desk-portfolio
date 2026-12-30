// Saves the desk's photo cut-outs as WebP for the site (speed check, 16 Nov): about a
// tenth of the PNG size, same look, transparent edges kept. Sources stay as PNG in
// data/assets-source/ (the sticker-edged ones come from scripts/sticker-edge.py).
// Usage: npm run make:webp
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const FILES = {
  "data/assets-source/cutouts/earphones.png": "public/assets/earphones.webp",
  "data/assets-source/cutouts/highlighter-yellow.png": "public/assets/highlighter-yellow.webp",
  "data/assets-source/cutouts/highlighter-orange.png": "public/assets/highlighter-orange.webp",
  "data/assets-source/cutouts/highlighter-pink.png": "public/assets/highlighter-pink.webp",
  "data/assets-source/stickers/ipod-sticker.png": "public/assets/ipod-sticker.webp",
  "data/assets-source/stickers/lamp-desk-sticker.png": "public/assets/lamp-desk-sticker.webp",
  "data/assets-source/stickers/lamp-board-on-sticker.png": "public/assets/lamp-board-on-sticker.webp",
  "data/assets-source/stickers/lamp-board-off-sticker.png": "public/assets/lamp-board-off-sticker.webp",
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, out] of Object.entries(FILES)) {
  const data = "data:image/png;base64," + readFileSync(root + src).toString("base64");
  const url = await page.evaluate(async (d) => {
    const img = new Image();
    img.src = d;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.9);
  }, data);
  writeFileSync(root + out, Buffer.from(url.split(",")[1], "base64"));
  console.log(out);
}
await browser.close();
