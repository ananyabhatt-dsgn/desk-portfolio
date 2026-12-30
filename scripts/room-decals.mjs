// The printed details of the desk, for the one room (3 Dec): the ID card's face, each
// folder's tab label and the papers peeking out of it, and the name stamp on the Projects
// folder are drawn live on the site, so the Blender room has none of them and the look-up
// film showed an empty card case and bare folders. This takes each from the live desk as a
// see-through image, with where it lies (desk px) and how high (Blender units), for
// scripts/render-room.py to lay in the room. Usage (site running): node scripts/room-decals.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const PHONE = process.env.PHONE === "1";
const dir = PHONE ? "decals-phone" : "decals";
const out = root + `data/assets-source/render/room/${dir}/`;
mkdirSync(out, { recursive: true });
// 1472 x 920 is one screen px a desk px, the desk shifted by (96, 60); twice as sharp.
// The phone: 390 x 750 is one screen px a phone px, unshifted; phone px are PK desk px.
const OX = PHONE ? 0 : 96, OY = PHONE ? 0 : 60, DPR = PHONE ? 3 : 2;
const PK = PHONE ? 19.4 / 14.4 : 1;
// Heights in the room (scripts/render-objects-test.py): each folder's back panel top and
// cover top, and the card inside its sleeve (between sleeve-back and sleeve-front)
// Each folder's height in the room, as render-objects-test.py stacks them (FOLDER_STEP, 16 Dec)
const STEP = Number(process.env.FOLDER_STEP || 0.12);
const BACK_Z = { Projects: 2 * STEP + 0.008, Resume: STEP + 0.008, "Explorations": 0.008 };
const COVER_Z = { Projects: 2 * STEP + 0.034, Resume: STEP + 0.034, "Explorations": 0.034 };

const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: PHONE ? { width: 390, height: 750 } : { width: 1472, height: 920 }, deviceScaleFactor: DPR, colorScheme: "light", isMobile: PHONE, hasTouch: PHONE });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
await p.addStyleTag({ content: `
  html, body { background: transparent !important; }
  * { filter: none !important; box-shadow: none !important; transition: none !important; animation: none !important; }
  .decal-off, .decal-off * { visibility: hidden !important; }
  .decal-on { visibility: visible !important; }
  .decal-on .decal-render { visibility: hidden !important; }
` });
// the rendered pictures (and the paper grain) are in the room already; the printed parts are not
await p.evaluate(() => {
  document.querySelectorAll("img, image").forEach((e) => {
    const s = e.getAttribute("src") || e.getAttribute("href") || "";
    if (s.includes("/render/") || s.includes("/textures/")) e.classList.add("decal-render");
  });
  // what lies under the desk scene (the page's own background) must not show either
  for (let e = document.querySelector("main"); e; e = e.parentElement) e.style.setProperty("background", "transparent", "important");
});

// groups: [name, z, function in the page that marks what to show]
const folders = await p.evaluate(() =>
  [...document.querySelectorAll("[class*=FolderStack-module][class*=__folder]")].map((f) =>
    [...f.querySelectorAll("text")].some((t) => t.textContent === "Projects") ? "Projects"
      : [...f.querySelectorAll("text")].some((t) => t.textContent === "Resume") ? "Resume" : "Explorations"));
const groups = [["card", 0.025, { card: true }]];
folders.forEach((name, n) => {
  groups.push([`folder-${name}-inside`, BACK_Z[name] + 0.003, { folder: n, cover: false }]);
  groups.push([`folder-${name}-cover`, COVER_Z[name] + 0.002, { folder: n, cover: true }]);
});

const list = [];
for (const [name, z, what] of groups) {
  await p.evaluate((what) => {
    document.querySelectorAll(".decal-on").forEach((e) => e.classList.remove("decal-on"));
    document.querySelectorAll(".decal-off").forEach((e) => e.classList.remove("decal-off"));
    document.body.classList.add("decal-off");
    document.querySelectorAll("[class*=__about], [class*=PillButton]").forEach((e) => e.classList.add("decal-off"));
    const mark = (e) => { e.classList.add("decal-on"); e.querySelectorAll("*").forEach((c) => c.classList.add("decal-on")); };
    if (what.card) {
      mark(document.querySelector("[class*=IdBadgeDesk-module][class*=__badge]"));
    } else {
      const f = document.querySelectorAll("[class*=FolderStack-module][class*=__folder]")[what.folder];
      if (what.cover) mark(f.querySelector("[class*=__cover]"));
      else {
        mark(f);
        const c = f.querySelector("[class*=__cover]");
        [c, ...c.querySelectorAll("*")].forEach((e) => { e.classList.remove("decal-on"); e.classList.add("decal-off"); });
      }
    }
  }, what);
  await p.waitForTimeout(200);
  const png = await p.screenshot({ omitBackground: true });
  const img = sharp(png);
  const { data, info } = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  if (x1 < 0) { console.log(name, "nothing"); continue; }
  x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(info.width - 1, x1 + 4); y1 = Math.min(info.height - 1, y1 + 4);
  await sharp(png).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toFile(out + name + ".png");
  const d = { name, file: `${dir}/${name}.png`, x: (x0 / DPR - OX) * PK, y: (y0 / DPR - OY) * PK, w: ((x1 - x0 + 1) / DPR) * PK, h: ((y1 - y0 + 1) / DPR) * PK, z };
  list.push(d);
  console.log(JSON.stringify(d));
}
writeFileSync(out + "decals.json", JSON.stringify(list, null, 1));
await b.close();
