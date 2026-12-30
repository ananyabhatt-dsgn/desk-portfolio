// The automatic match check (4 Dec, docs/one-room-plan.md, step 7): the look up film must
// start exactly on the desk the site shows and end exactly on the board, by day and at night.
// This takes the site at rest (desk, then board) and the film's first and last frames, crops
// both to the same part of the scene, blurs away fine detail (live buttons, text) and compares
// the light: any patch that differs is flagged, with a side-by-side image (site | film |
// difference) in screenshots/check/. Usage (site running, films finished):
//   node scripts/check-match.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const frames = root + "data/assets-source/render/out/room/";
const out = root + "screenshots/check/";
mkdirSync(out, { recursive: true });
const VW = 1600, VH = 900; // a common laptop shape, inside the films' 21:9 frame
const DESK_R = [-464, -189, 2208, 1178]; // render-room.py: the film's desk end, scene px
const BOARD_R = [-416, -50, 2112, 1127]; // ... and its board end, board px
const LIMIT = 14; // a patch is flagged if its light differs by more than this (0 to 255)

// the part of the scene the window shows, as the site fits it (DeskScene / BoardScene CSS)
const view = (board) => {
  const u = board ? Math.min(VW / 1280, VH / 880) : Math.min(VW / 1472, VH / 920);
  const ox = (VW - 1280 * u) / 2, oy = board ? 0 : (VH - 800 * u) / 2;
  return { x: -ox / u, y: -oy / u, w: VW / u, h: VH / u };
};

async function filmCrop(file, region, v) {
  const m = await sharp(file).metadata();
  const sx = m.width / region[2], sy = m.height / region[3];
  const left = Math.round((v.x - region[0]) * sx), top = Math.round((v.y - region[1]) * sy);
  return sharp(file).extract({ left, top, width: Math.round(v.w * sx), height: Math.round(v.h * sy) }).resize(VW, VH).removeAlpha().png().toBuffer();
}

const soft = (buf) => sharp(buf).removeAlpha().resize(160, 90).blur(2).greyscale().raw().toBuffer();

async function compare(name, siteBuf, filmBuf) {
  if (process.env.KEEP) { await sharp(siteBuf).toFile(out + name + "-site.png"); await sharp(filmBuf).toFile(out + name + "-film.png"); }
  const [a, b] = await Promise.all([soft(siteBuf), soft(filmBuf)]);
  const diff = Buffer.alloc(a.length);
  let worst = 0, flagged = 0, sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    diff[i] = Math.min(255, d * 6);
    sum += d;
    worst = Math.max(worst, d);
    if (d > LIMIT) flagged++;
  }
  const heat = await sharp(diff, { raw: { width: 160, height: 90, channels: 1 } }).resize(VW, VH).toColourspace("srgb").png().toBuffer();
  const W = 640, H = 360;
  const tiles = await Promise.all([siteBuf, filmBuf, heat].map((x) => sharp(x).resize(W, H).png().toBuffer()));
  await sharp({ create: { width: W * 3, height: H, channels: 3, background: "#000" } })
    .composite(tiles.map((input, k) => ({ input, left: k * W, top: 0 })))
    .jpeg({ quality: 82 }).toFile(out + name + ".jpg");
  const share = flagged / a.length;
  const ok = share < 0.01;
  console.log(`${ok ? "OK  " : "DIFF"} ${name}: average ${(sum / a.length).toFixed(1)}, worst ${worst}, ${(share * 100).toFixed(1)}% of the picture over ${LIMIT}`);
  return ok;
}

const b = await chromium.launch({ channel: "chrome" });
let all = true;
for (const night of [false, true]) {
  const t = night ? "-night" : "";
  const up = frames + `look${t}-up/`;
  if (!existsSync(up + "0000.png")) { console.log("no film frames for", `look${t}`); all = false; continue; }
  const last = up + "0029.png";
  const p = await b.newPage({ viewport: { width: VW, height: VH }, colorScheme: night ? "dark" : "light" });
  await p.addInitScript((n) => localStorage.setItem("theme", n ? "dark" : "light"), night);
  await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await p.waitForTimeout(8000);
  const desk = await p.screenshot();
  all = (await compare(`desk${t}`, desk, await filmCrop(up + "0000.png", DESK_R, view(false)))) && all;
  await p.getByRole("button", { name: "About me" }).first().click({ force: true });
  await p.waitForTimeout(5000);
  const board = await p.screenshot();
  all = (await compare(`board${t}`, board, await filmCrop(last, BOARD_R, view(true)))) && all;
  await p.close();
}
await b.close();
console.log(all ? "ALL MATCH" : "SOME VIEWS DIFFER: see screenshots/check/");
