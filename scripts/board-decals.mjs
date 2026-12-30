// The board's live details for the one room (4 Dec, Ananya: in the look up film "board pins
// and red thread disappear"): the cards' faces (photos, captions, notes), the black pins and
// the red thread are drawn live on the site, so the Blender room only had plain white card
// shapes. This takes them from the live board as one see-through image, board px 0 to 1280
// by 0 to 800, for scripts/render-room.py to lay on the board in the film (lit by the room).
// Usage (site running): node scripts/board-decals.mjs
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const out = root + "data/assets-source/render/room/decals/";
mkdirSync(out, { recursive: true });
const DPR = 2;
const b = await chromium.launch({ channel: "chrome" });
// 1280 x 880 is one screen px a board px (the board fits 1280 x 880), unshifted
const p = await b.newPage({ viewport: { width: 1280, height: 880 }, deviceScaleFactor: DPR, colorScheme: "light" });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(3000);
await p.getByRole("button", { name: "About me" }).first().click({ force: true });
await p.waitForTimeout(4000);
await p.addStyleTag({ content: `
  html, body, main, section { background: transparent !important; }
  * { filter: none !important; box-shadow: none !important; transition: none !important; animation: none !important; }
  body * { visibility: hidden !important; }
  [data-board-scene] [class*=__cluster] *, [data-board-scene] svg[class*=__thread], [data-board-scene] svg[class*=__thread] * { visibility: visible !important; }
  [data-board-scene] [class*=__cluster] img[src*="/render/"], [data-board-scene] [class*=pinShadow] { visibility: hidden !important; }
  [data-board-scene] [class*=__cluster] button { visibility: hidden !important; }
` });
await p.evaluate(() => {
  for (let e = document.querySelector("[data-board-scene]"); e; e = e.parentElement) e.style.setProperty("background", "transparent", "important");
  document.querySelectorAll("[data-board-scene] *").forEach((e) => {
    const cs = getComputedStyle(e);
    if (cs.backgroundImage.includes("/render/")) e.style.setProperty("background-image", "none", "important");
  });
});
await p.waitForTimeout(300);
const r = await p.evaluate(() => {
  const s = document.querySelector("[data-board-scene] svg[class*=__thread]").getBoundingClientRect();
  return { x: s.x, y: s.y, w: s.width, h: s.height };
});
console.log("thread layer", JSON.stringify(r)); // should be 0, 0, 1280, 800
await p.screenshot({ path: out + "board.png", omitBackground: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h } });
writeFileSync(out + "board.json", JSON.stringify({ file: "decals/board.png", x: 0, y: 0, w: 1280, h: 800 }));
await b.close();
