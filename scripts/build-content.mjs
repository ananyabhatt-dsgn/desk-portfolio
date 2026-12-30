// The case studies and Half baked pages (8 Dec): one folder per page in content/, read here
// and turned into lib/content.generated.json plus web images in public/content/. Runs on its
// own before `npm run dev` and `npm run build`, so adding a page is adding a folder.
//
// content/projects/01-ims/case-study.md   (the number sets the order in the index)
// content/projects/01-ims/images/...      (png or jpg; made into webp here)
//
// case-study.md: "key: value" lines (title, lede, meta, cover, problem, role, outcome),
// then a line "---", then the page:
//   ## Heading
//   A paragraph (blank lines between paragraphs)
//   > A quote, set larger
//   >> The turning point: the problem, redefined (one per case study, set largest)
//   !! My part in a group project, in a box near the top
//   ==words== inside any text: a highlight in the project's accent colour
//   accent: #hex in the header: the project's own colour, from its deck
//   deck: deck.pdf in the header: the full original deck, offered as a download at the end
//   ![Caption](image.png)                     one wide image
//   ![Caption](one.png two.png three.png)     phone screens side by side
//   Export pictures from Figma at 2x (slides) or 3x (phone screens) so they stay sharp when zoomed.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync, copyFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { blur, variants } from "./variants.mjs";

const root = new URL("../", import.meta.url).pathname;
const SECTIONS = { projects: "projects", "half-baked": "halfBaked" };
const out = { projects: [], halfBaked: [] };

async function image(dir, file, pub) {
  const src = `${dir}/images/${file}`;
  if (!existsSync(src)) throw new Error(`missing image ${src}`);
  const name = file.replace(/\.(png|jpe?g)$/i, ".webp");
  const dest = `${root}public${pub}/${name}`;
  const meta = await sharp(src).metadata();
  const width = Math.min(meta.width, 1920);
  const fresh = (f) => existsSync(f) && statSync(f).mtimeMs >= statSync(src).mtimeMs;
  if (!fresh(dest)) {
    await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 86 }).toFile(dest);
  }
  const out = { src: `${pub}/${name}`, w: width, h: Math.round((meta.height * width) / meta.width) };
  // Small copies for every screen, a sharp one for the zoom (9 Dec: loaded only when zoomed), and
  // a tiny blurred stand-in shown until the picture arrives (30 Dec, optimisation)
  const key = `${pub.slice(1)}/${file.replace(/\.\w+$/, "")}`;
  const zoomed = meta.width > width;
  const v = await variants(src, key, [480, 720, 960, 1200, width, ...(zoomed ? [Math.min(meta.width, width * 2)] : [])]);
  const url = (w) => `/o/${key}.${v.hash}.${w}.avif`;
  out.set = v.sizes.filter((w) => w <= width).map((w) => `${url(w)} ${w}w`).join(", ");
  if (zoomed) out.zoom = url(v.sizes.at(-1));
  if (!meta.hasAlpha || (await sharp(src).stats()).isOpaque) out.blur = await blur(src);
  return out;
}

for (const [folder, key] of Object.entries(SECTIONS)) {
  const base = `${root}content/${folder}`;
  if (!existsSync(base)) continue;
  for (const entry of readdirSync(base).filter((d) => /^\d+-/.test(d)).sort()) {
    const dir = `${base}/${entry}`;
    const slug = entry.replace(/^\d+-/, "");
    const pub = `/content/${folder}/${slug}`;
    mkdirSync(`${root}public${pub}`, { recursive: true });
    const [head, body = ""] = readFileSync(`${dir}/case-study.md`, "utf8").split(/^---$/m);
    const page = { slug };
    for (const line of head.split("\n")) {
      const m = line.match(/^(\w+):\s*(.*)$/);
      if (m) page[m[1]] = m[2].trim();
    }
    if (page.cover) page.cover = await Promise.all(page.cover.split(/\s+/).map((f) => image(dir, f, pub)));
    // deck: the full original deck as a PDF in the page's folder (9 Dec), offered at the end
    if (page.deck) {
      const src = `${dir}/${page.deck}`;
      if (!existsSync(src)) throw new Error(`missing deck ${src}`);
      const dest = `${root}public${pub}/${slug}-deck.pdf`;
      if (!existsSync(dest) || statSync(dest).mtimeMs < statSync(src).mtimeMs) copyFileSync(src, dest);
      const mb = statSync(src).size / 1e6;
      page.deck = { src: `${pub}/${slug}-deck.pdf`, size: `${mb < 1 ? mb.toFixed(1) : Math.round(mb)} MB` };
    }
    page.blocks = [];
    for (const chunk of body.split(/\n\s*\n/).map((c) => c.trim()).filter(Boolean)) {
      const img = chunk.match(/^!\[(.*)\]\((.+)\)$/s);
      const tag = chunk.match(/^\[\[(\w+)\s*(.*)\]\]$/s); // [[prototype]], [[compare 7 3]], [[todo …]] (29 Dec rewrite)
      if (tag && tag[1] === "prototype") page.blocks.push({ kind: "prototype" });
      else if (tag && tag[1] === "compare") {
        const [before, after] = tag[2].trim().split(/\s+/).map(Number);
        page.blocks.push({ kind: "compare", before, after });
      } else if (tag && tag[1] === "steps") {
        // [[steps …]]: one step a line, "name | when", "| key" marks the one that matters most
        const steps = tag[2].trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
        page.blocks.push({ kind: "steps", steps: steps.map(([name, when, key]) => ({ name, when, key: key === "key" })) });
      } else if (tag && tag[1] === "stats") {
        // [[stats …]]: one big number a line, "number | words"
        const stats = tag[2].trim().split("\n").map((l) => l.split("|").map((x) => x.trim()));
        page.blocks.push({ kind: "stats", stats: stats.map(([value, label]) => ({ value, label })) });
      } else if (tag && tag[1] === "todo") page.blocks.push({ kind: "todo", text: tag[2].trim() });
      else if (chunk.startsWith("## ")) page.blocks.push({ kind: "heading", text: chunk.slice(3).trim() });
      else if (chunk.startsWith("!! ")) page.blocks.push({ kind: "part", text: chunk.slice(3).replace(/\s*\n\s*/g, " ").trim() });
      else if (chunk.startsWith(">> ")) page.blocks.push({ kind: "turn", text: chunk.slice(3).replace(/\s*\n\s*/g, " ").trim() });
      else if (chunk.startsWith("> ")) page.blocks.push({ kind: "quote", text: chunk.slice(2).trim() });
      else if (img) {
        // "phone" after a single file shows it as a phone screen, not a wide picture (29 Dec)
        const words = img[2].trim().split(/\s+/);
        const asPhone = words.includes("phone");
        // "stack" puts several pictures one under another; "narrow" keeps a tall photo from filling the page (29 Dec)
        const stack = words.includes("stack");
        const narrow = words.includes("narrow");
        const wide = words.includes("wide"); // several wide pictures side by side, not phone screens
        const files = words.filter((w) => !["phone", "stack", "narrow", "wide"].includes(w));
        const images = await Promise.all(files.map((f) => image(dir, f, pub)));
        // ![alt: words](…) gives the pictures a description for screen readers but no caption under them
        const said = img[1].trim();
        const alt = said.startsWith("alt:") ? said.slice(4).trim() : undefined;
        page.blocks.push({ kind: stack || wide ? "image" : files.length > 1 || asPhone ? "phones" : "image", caption: alt === undefined ? said : "", alt, images, ...(stack && { stack }), ...(narrow && { narrow }) });
      } else page.blocks.push({ kind: "p", text: chunk.replace(/\s*\n\s*/g, " ") });
    }
    out[key].push(page);
  }
}

// The notice board (15 Dec): content/board/board.md holds the piles and the pieces in each, in
// Ananya's words; content/board/photos holds the photos and clips. Places are kept in the one
// layout file (lib/layout.json, board section) under the same ids; a piece that has no place
// yet is tucked under its pile there, to be arranged with the board editor.
// Piles, not titles (15 Dec): the pieces of a pile overlap on the board, the first on top and
// the only one pinned (a note gets its own pin), and spread over the screen when clicked.
// See board.md's own notes for how it reads.
const BOARD_KINDS = { polaroid: "polaroid", note: "index", sticky: "sticky", a6: "a6", video: "polaroid" };
const BLENDER = "/Applications/Blender.app/Contents/MacOS/Blender";
const fresh = (dest, src) => existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs;
// A photo is cut to the polaroid's square around what matters in it (15 Dec, Ananya: "the
// hero element of the picture"): "photo.jpg @ 40 25" centres the square 40% across and 25%
// down; a third number, "@ 40 25 80", makes the square 80% of the photo's short side (closer
// in). Without one, sharp picks the busiest part (faces, mostly).
const boardMade = new Set();
async function boardPhoto(spec) {
  const [file, focus] = spec.split("@").map((t) => t.trim());
  const dir = `${root}content/board/photos`;
  let src = `${dir}/${file}`;
  if (!existsSync(src)) throw new Error(`board.md names a photo that isn't in content/board/photos: ${file}`);
  const f = focus ? focus.split(/[\s,]+/).map(Number) : null;
  if (f && (f.length < 2 || f.some((n) => !Number.isFinite(n)))) throw new Error(`board.md: can't read the focus "@ ${focus}" for ${file}`);
  const name = file.replace(/\.(png|jpe?g|heic)$/i, "") + (f ? `-${f.join("-")}` : "") + ".webp";
  const dest = `${root}public/content/board/${name}`;
  boardMade.add(name);
  if (fresh(dest, src)) return `/content/board/${name}`;
  // Photos straight from an iPhone (HEIC): turned into a JPEG first by the Mac's own sips
  if (/\.heic$/i.test(file)) {
    const tmp = `${root}.next/board-${file.replace(/\.heic$/i, ".jpg")}`;
    mkdirSync(`${root}.next`, { recursive: true });
    execFileSync("sips", ["-s", "format", "jpeg", src, "--out", tmp], { stdio: "ignore" });
    src = tmp;
  }
  // Square, big enough to stay sharp in the spread view on a sharp screen
  const upright = await sharp(src).rotate().toBuffer();
  const { width: W, height: H } = await sharp(upright).metadata();
  let img = sharp(upright);
  if (f) {
    const side = Math.round(Math.min(W, H) * Math.min(1, (f[2] ?? 100) / 100));
    const left = Math.round(Math.max(0, Math.min(W - side, (f[0] / 100) * W - side / 2)));
    const top = Math.round(Math.max(0, Math.min(H - side, (f[1] / 100) * H - side / 2)));
    img = img.extract({ left, top, width: side, height: side }).resize(900, 900, { withoutEnlargement: true });
  } else img = img.resize(900, 900, { fit: "cover", position: sharp.strategy.attention, withoutEnlargement: true });
  await img.webp({ quality: 84 }).toFile(dest);
  return `/content/board/${name}`;
}
// A clip: made square and small, without sound, by Blender (scripts/board-video.py), with a
// still for the board. Only when the clip is new or changed (it takes a little while).
async function boardVideo(file) {
  const src = `${root}content/board/photos/${file}`;
  if (!existsSync(src)) throw new Error(`board.md names a clip that isn't in content/board/photos: ${file}`);
  const base = file.replace(/\.(mp4|mov|m4v)$/i, "");
  const clip = `${root}public/content/board/${base}.mp4`;
  const still = `${root}public/content/board/${base}.webp`;
  // Without Blender (the online build), the clip and still already made and saved are used.
  const made = existsSync(clip) && existsSync(still);
  if ((!fresh(clip, src) || !fresh(still, src)) && !(made && !existsSync(BLENDER))) {
    if (!existsSync(BLENDER)) throw new Error(`board.md: the clip ${file} needs Blender to be made small`);
    const png = `${root}.next/board-${base}.png`;
    mkdirSync(`${root}.next`, { recursive: true });
    execFileSync(BLENDER, ["-b", "--factory-startup", "-P", `${root}scripts/board-video.py`, "--", src, clip, png, "720"], { stdio: "ignore" });
    await sharp(png).resize(720).webp({ quality: 84 }).toFile(still);
  }
  boardMade.add(`${base}.mp4`).add(`${base}.webp`);
  return { video: `/content/board/${base}.mp4`, photo: `/content/board/${base}.webp` };
}
const boardFile = `${root}content/board/board.md`;
if (existsSync(boardFile)) {
  mkdirSync(`${root}public/content/board`, { recursive: true });
  const body = readFileSync(boardFile, "utf8").split(/^---$/m).slice(1).join("---");
  const board = { stages: [], pieces: [] };
  const seen = new Set();
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const stage = line.match(/^##\s*(\w+)\b/);
    if (stage) {
      board.stages.push({ id: stage[1] });
      continue;
    }
    const m = line.match(/^(polaroid|note|sticky|a6|video)\s+(\w+):\s*(.*)$/);
    if (!m) throw new Error(`board.md: can't read this line: ${line}`);
    const [, kind, id, rest] = m;
    if (seen.has(id)) throw new Error(`board.md: the id ${id} is used twice`);
    seen.add(id);
    if (!board.stages.length) throw new Error(`board.md: ${id} comes before any pile (## baby)`);
    const pile = board.stages.at(-1).id;
    const first = !board.pieces.some((q) => q.stage === pile);
    const piece = { id, kind: BOARD_KINDS[kind], stage: pile, pin: first || kind === "note" };
    if (kind === "polaroid" || kind === "a6" || kind === "video") {
      const [file, words = ""] = rest.includes("|") ? rest.split("|").map((t) => t.trim()) : [/\.\w{3,4}$/.test(rest) ? rest : "", /\.\w{3,4}$/.test(rest) ? "" : rest];
      if (file && kind === "video") Object.assign(piece, await boardVideo(file));
      else if (file) piece.photo = await boardPhoto(file);
      if (piece.photo) {
        const key = piece.photo.slice(1).replace(/\.\w+$/, "");
        const v = await variants(`${root}public${piece.photo}`, key, [270, 480, 900], { quality: 58 });
        piece.photoSet = v.sizes.map((w) => `/o/${key}.${v.hash}.${w}.avif ${w}w`).join(", ");
      }
      piece.text = words;
    } else piece.text = rest.trim();
    board.pieces.push(piece);
  }
  out.board = board;
  // Clear away pictures made for an earlier crop or a photo no longer on the board
  for (const old of readdirSync(`${root}public/content/board`)) if (!boardMade.has(old)) unlinkSync(`${root}public/content/board/${old}`);

  // Starting places for anything new, written into the one layout file
  const layoutFile = `${root}lib/layout.json`;
  const layout = JSON.parse(readFileSync(layoutFile, "utf8"));
  layout.board ??= { pieces: {} };
  const dropped = "titles" in layout.board; // the old chalk title places, no longer used
  delete layout.board.titles;
  const { pieces } = layout.board;
  const SIZE = { polaroid: [144, 175], index: [208, 125], sticky: [125, 125], a6: [172, 243] };
  const hash = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const tilt = (id) => (hash(id) % 9) - 4; // -4 to 4, the same every time
  let added = 0;
  board.stages.forEach((s, i) => {
    const members = board.pieces.filter((p) => p.stage === s.id);
    // Where the pile sits: its top piece's place, or for a new pile a spot in four columns
    // and two rows over the board's cloth (x 78 to 1010, y 68 to 719, clear of the lamp),
    // in story order, a little off the grid so it doesn't look ruled
    const top = members.find((p) => pieces[p.id]);
    let cx, cy;
    if (top) {
      const [w, h] = SIZE[top.kind];
      cx = pieces[top.id].x + w / 2;
      cy = pieces[top.id].y + h / 2;
    } else {
      const col = i % 4, row = Math.floor(i / 4) % 2, round = Math.floor(i / 8);
      cx = 196 + col * 232 + ((hash(s.id) % 31) - 15) + round * 40;
      cy = 222 + row * 318 + ((hash(s.id + "y") % 25) - 12) + round * 30;
    }
    const n = members.length;
    members.forEach((p, k) => {
      if (pieces[p.id]) return;
      const [w, h] = SIZE[p.kind];
      // Tucked under the top one, fanned a little around it (a note sticks out further)
      const a = (k * 137.5 * Math.PI) / 180;
      const r = k === 0 ? 0 : p.kind === "index" ? 84 : 22 + (k % 3) * 12;
      pieces[p.id] = {
        x: Math.round(cx + r * Math.cos(a) - w / 2),
        y: Math.round(cy + r * Math.sin(a) * 0.8 - h / 2),
        rotation: k === 0 ? Math.sign(tilt(p.id)) * 2 || -2 : tilt(p.id) || 3,
        layer: p.kind === "index" ? 3 + n - 1 : 3 + n - k, // a note just under the top one
      };
      added++;
    });
  });
  if (added || dropped) writeFileSync(layoutFile, JSON.stringify(layout, null, 2) + "\n");
  const gone = Object.keys(pieces).filter((id) => !seen.has(id));
  console.log(`board: ${board.stages.length} piles, ${board.pieces.length} pieces${added ? `, ${added} given a starting place` : ""}${gone.length ? ` (places kept for removed pieces: ${gone.join(", ")})` : ""}`);
}

// Three files (30 Dec, optimisation): the pages stay on the server (app/data serves them on
// demand), the board travels with the board's own code, and the desk itself only needs the
// short names for direct links.
const { board: boardOut, ...pages } = out;
const save = (file, data) => writeFileSync(`${root}lib/${file}`, JSON.stringify(data, null, 1) + "\n");
save("content.generated.json", pages);
save("board.generated.json", boardOut ?? { stages: [], pieces: [] });
save("slugs.generated.json", { Projects: out.projects.map((p) => p.slug), Explorations: out.halfBaked.map((p) => p.slug) });
console.log(`content: ${out.projects.length} projects, ${out.halfBaked.length} half baked`);
