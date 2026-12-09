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

writeFileSync(`${root}lib/content.generated.json`, JSON.stringify(out, null, 1) + "\n");
console.log(`content: ${out.projects.length} projects, ${out.halfBaked.length} half baked`);
