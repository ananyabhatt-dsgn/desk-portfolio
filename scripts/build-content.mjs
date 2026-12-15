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
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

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
  // Sharp zoom (9 Dec): sources come from Figma at 2x (slides) or 3x (screens). A source wider
  // than the page picture also gets a second, larger file, loaded only when the picture is zoomed.
  if (meta.width > width) {
    const zname = name.replace(/\.webp$/, "@2x.webp");
    const zdest = `${root}public${pub}/${zname}`;
    if (!fresh(zdest)) {
      await sharp(src).resize({ width: Math.min(meta.width, width * 2), withoutEnlargement: true }).webp({ quality: 88 }).toFile(zdest);
    }
    out.zoom = `${pub}/${zname}`;
  }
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
      if (chunk.startsWith("## ")) page.blocks.push({ kind: "heading", text: chunk.slice(3).trim() });
      else if (chunk.startsWith("!! ")) page.blocks.push({ kind: "part", text: chunk.slice(3).replace(/\s*\n\s*/g, " ").trim() });
      else if (chunk.startsWith(">> ")) page.blocks.push({ kind: "turn", text: chunk.slice(3).replace(/\s*\n\s*/g, " ").trim() });
      else if (chunk.startsWith("> ")) page.blocks.push({ kind: "quote", text: chunk.slice(2).trim() });
      else if (img) {
        const files = img[2].trim().split(/\s+/);
        const images = await Promise.all(files.map((f) => image(dir, f, pub)));
        page.blocks.push({ kind: files.length > 1 ? "phones" : "image", caption: img[1].trim(), images });
      } else page.blocks.push({ kind: "p", text: chunk.replace(/\s*\n\s*/g, " ") });
    }
    out[key].push(page);
  }
}

// The notice board (15 Dec): content/board/board.md holds the groups and the pieces pinned in
// each, in Ananya's words; content/board/photos holds the photos. Places are kept in the one
// layout file (lib/layout.json, board section) under the same ids; a piece that has no place
// yet is given a starting one there, next to its group, to be arranged with the board editor.
// No chalk titles (dropped 15 Dec): a group is only a cluster of photos, maybe a note.
// See board.md's own notes for how it reads.
const BOARD_KINDS = { polaroid: "polaroid", note: "index", sticky: "sticky", a6: "a6" };
async function boardPhoto(file) {
  const dir = `${root}content/board/photos`;
  let src = `${dir}/${file}`;
  if (!existsSync(src)) throw new Error(`board.md names a photo that isn't in content/board/photos: ${file}`);
  const name = file.replace(/\.(png|jpe?g|heic)$/i, ".webp");
  const dest = `${root}public/content/board/${name}`;
  if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs) return `/content/board/${name}`;
  // Photos straight from an iPhone (HEIC): turned into a JPEG first by the Mac's own sips
  if (/\.heic$/i.test(file)) {
    const tmp = `${root}.next/board-${file.replace(/\.heic$/i, ".jpg")}`;
    mkdirSync(`${root}.next`, { recursive: true });
    execFileSync("sips", ["-s", "format", "jpeg", src, "--out", tmp], { stdio: "ignore" });
    src = tmp;
  }
  // Big enough to stay sharp in the group zoom (up to 2.4x) on a sharp screen
  await sharp(src).rotate().resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toFile(dest);
  return `/content/board/${name}`;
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
    const m = line.match(/^(polaroid|note|sticky|a6)\s+(\w+):\s*(.*)$/);
    if (!m) throw new Error(`board.md: can't read this line: ${line}`);
    const [, kind, id, rest] = m;
    if (seen.has(id)) throw new Error(`board.md: the id ${id} is used twice`);
    seen.add(id);
    if (!board.stages.length) throw new Error(`board.md: ${id} comes before any group (## g1)`);
    const piece = { id, kind: BOARD_KINDS[kind], stage: board.stages.at(-1).id };
    if (kind === "polaroid" || kind === "a6") {
      const [photo, words = ""] = rest.includes("|") ? rest.split("|").map((s) => s.trim()) : [/\.\w{3,4}$/.test(rest) ? rest : "", /\.\w{3,4}$/.test(rest) ? "" : rest];
      if (photo) piece.photo = await boardPhoto(photo);
      piece.text = words;
    } else piece.text = rest.trim();
    board.pieces.push(piece);
  }
  out.board = board;

  // Starting places for anything new, written into the one layout file
  const layoutFile = `${root}lib/layout.json`;
  const layout = JSON.parse(readFileSync(layoutFile, "utf8"));
  layout.board ??= { pieces: {} };
  const dropped = "titles" in layout.board; // the old chalk title places, no longer used
  delete layout.board.titles;
  const { pieces } = layout.board;
  const tilt = (id) => ([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 9) - 4; // -4 to 4, the same every time
  let added = 0;
  for (const s of board.stages) {
    const placed = board.pieces.filter((q) => q.stage === s.id && pieces[q.id]).map((q) => pieces[q.id]);
    // where the group starts: its first placed piece, or for a new group, right of everything
    let ax, ay;
    if (placed.length) {
      ax = Math.min(...placed.map((q) => q.x));
      ay = Math.min(...placed.map((q) => q.y));
    } else {
      const right = Math.max(-80, ...Object.values(pieces).map((q) => q.x));
      ax = right + 180 > 1010 - 144 ? 116 : right + 180;
      ay = right + 180 > 1010 - 144 ? 440 : 217;
    }
    board.pieces
      .filter((p) => p.stage === s.id && !pieces[p.id])
      .forEach((p, k) => {
        const n = placed.length + k;
        // in rows from the group's start, inside the board's cloth and clear of the lamp
        // (x 78 to 1010, y 68 to 719); when the board is full they stack a little offset
        const x0 = Math.min(ax, 1010 - 144);
        const y0 = Math.min(ay, 719 - 175);
        const cols = Math.max(1, Math.floor((1010 - 144 - x0) / 165) + 1);
        const rows = Math.max(1, Math.floor((719 - 175 - y0) / 200) + 1);
        const slot = n % (cols * rows);
        const round = Math.floor(n / (cols * rows));
        pieces[p.id] = {
          x: x0 + (slot % cols) * 165 + round * 22,
          y: y0 + Math.floor(slot / cols) * 200 + round * 22,
          rotation: tilt(p.id),
          layer: 3 + (n % 2) + round,
        };
        added++;
      });
  }
  if (added || dropped) writeFileSync(layoutFile, JSON.stringify(layout, null, 2) + "\n");
  const gone = Object.keys(pieces).filter((id) => !seen.has(id));
  console.log(`board: ${board.stages.length} groups, ${board.pieces.length} pieces${added ? `, ${added} given a starting place` : ""}${gone.length ? ` (places kept for removed pieces: ${gone.join(", ")})` : ""}`);
}

writeFileSync(`${root}lib/content.generated.json`, JSON.stringify(out, null, 1) + "\n");
console.log(`content: ${out.projects.length} projects, ${out.halfBaked.length} half baked`);
