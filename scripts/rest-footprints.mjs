// Where each desk object really changes when touched (16 Dec, Ananya: hovering the iPod or the
// sketchbook must not change the folders or the ID card). With the site running, this hovers
// each object (each folder's tab, the ID card, the iPod, the sketchbook), by day and at night,
// on the big screen and the phone, with the film frame (RestFrame) hidden, and keeps the pixels
// that change, grown a little. scripts/rest-pictures.mjs cuts the frame's holes to exactly these
// shapes, so a hover swaps only what moves.
// Writes data/assets-source/render/rest-footprints/<desk|phone>-<object>.png: one grey mask in scene
// px over the film's desk frame (white = changes).
// Usage (site running on :3000): node scripts/rest-footprints.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const out = root + "data/assets-source/render/rest-footprints/";
mkdirSync(out, { recursive: true });
const FRAME = { desk: [-464, -189, 2208, 1178], phone: [-130, 0, 650, 990] };
const HIDE = "[class*=DeskScene-module__][class*=__rest]{display:none!important} [class*=Tooltips]{display:none!important}";
const TOUCH = {
  folders: ['[data-folder-button="0"]', '[data-folder-button="1"]', '[data-folder-button="2"]'],
  idcard: ['[aria-label="Open ID card"]'],
  ipod: ['[data-edit="ipod"] button'],
  sketchbook: ['[aria-label="Sketchbook"]'],
};
const PARK = { desk: [1590, 890], phone: [385, 840] }; // empty desk, where the pointer rests between hovers
const LIMIT = 24; // a pixel counts as changed past this (sum of R, G, B differences)

const b = await chromium.launch({ channel: "chrome" });
for (const [kind, vw, vh] of [["desk", 1600, 900], ["phone", 390, 844]]) {
  const [fx, fy, fw, fh] = FRAME[kind];
  const masks = {};
  for (const theme of ["light", "dark"]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    await p.addInitScript((t) => { localStorage.setItem("theme", t); sessionStorage.setItem("desk-settled", "1"); }, theme);
    await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await p.waitForTimeout(4000);
    await p.addStyleTag({ content: HIDE });
    await p.mouse.move(...PARK[kind]);
    await p.waitForTimeout(600);
    // scene px to screen px, as the desk lays them out
    const [u, ox, oy] = await p.evaluate(() => {
      const d = document.createElement("div");
      d.style.cssText = "position:absolute;width:calc(1000 * var(--u));left:var(--ox);top:var(--oy)";
      document.querySelector("main").appendChild(d);
      const r = d.getBoundingClientRect();
      d.remove();
      return [r.width / 1000, r.left, r.top];
    });
    const shot = async () => sharp(await p.screenshot()).removeAlpha().raw().toBuffer();
    const rest = await shot();
    for (const [name, sels] of Object.entries(TOUCH)) {
      masks[name] ??= new Uint8Array(fw * fh);
      for (const sel of sels) {
        const el = p.locator(sel).first();
        if (!(await el.count()) || !(await el.isVisible())) continue;
        const bb = await el.boundingBox();
        await p.mouse.move(bb.x + bb.width / 2, bb.y + Math.min(bb.height / 2, 12));
        await p.waitForTimeout(1200);
        const now = await shot();
        for (let i = 0; i < vw * vh; i++) {
          const d = Math.abs(now[3 * i] - rest[3 * i]) + Math.abs(now[3 * i + 1] - rest[3 * i + 1]) + Math.abs(now[3 * i + 2] - rest[3 * i + 2]);
          if (d <= LIMIT) continue;
          const sx = Math.round(((i % vw) - ox) / u - fx), sy = Math.round((Math.floor(i / vw) - oy) / u - fy);
          // one screen px may cover more than one scene px (the phone): fill them all
          const k = Math.ceil(1 / u);
          for (let yy = 0; yy < k; yy++) for (let xx = 0; xx < k; xx++) {
            const X = sx + xx, Y = sy + yy;
            if (X >= 0 && Y >= 0 && X < fw && Y < fh) masks[name][Y * fw + X] = 255;
          }
        }
        await p.mouse.move(...PARK[kind]);
        await p.waitForTimeout(900);
      }
    }
    await p.close();
  }
  for (const [name, m] of Object.entries(masks)) {
    if (!m.some(Boolean)) continue;
    // grown by 10 scene px, so the hole holds the whole moving edge and its shadow's soft rim
    await sharp(Buffer.from(m), { raw: { width: fw, height: fh, channels: 1 } })
      .blur(6).threshold(8).png().toFile(`${out}${kind}-${name}.png`);
    console.log(kind, name, m.reduce((a, v) => a + (v ? 1 : 0), 0), "px change");
  }
}
await b.close();
