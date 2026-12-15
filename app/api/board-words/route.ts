import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

// The board's words editor (16 Dec, Ananya: "click that stack and it would spread out, and I
// could choose the title text for each photo or remove them"). Open the site with ?words=1,
// look up and click a pile: each photo's caption can be typed over, a photo can be taken off
// the board, and a note left for Claude. "Save" writes captions and removals into
// content/board/board.md, notes into content/board/notes-for-claude.md, and rebuilds the
// board's content. Only while the site runs on Ananya's computer (npm run dev); the
// published site has no such door.
const project = () =>
  [process.cwd(), path.join(process.cwd(), "desk-portfolio-starter-pack")].find((dir) => existsSync(path.join(dir, "content", "board", "board.md")));

type Body = { captions?: Record<string, string>; remove?: string[]; notes?: Record<string, string> };
const oneLine = (s: string) => String(s).replace(/[|\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

export async function POST(req: Request) {
  const dir = project();
  if (process.env.NODE_ENV !== "development" || !dir) return new Response(null, { status: 404 });
  const body = (await req.json()) as Body;
  const captions = body.captions ?? {};
  const remove = new Set(body.remove ?? []);
  const notes = body.notes ?? {};
  const file = path.join(dir, "content", "board", "board.md");
  const text = await readFile(file, "utf8");
  const cut = text.indexOf("\n---\n");
  const head = text.slice(0, cut + 5);
  const files: Record<string, string> = {};
  // Each piece line: kind id: file [@ focus] | caption
  let lines = text
    .slice(cut + 5)
    .split("\n")
    .flatMap((line) => {
      const m = line.match(/^(polaroid|video|a6|note|sticky)\s+(\w+):\s*(.*)$/);
      if (!m) return [line];
      const [, kind, id, rest] = m;
      const file = rest.includes("|") ? rest.slice(0, rest.indexOf("|")).trim() : rest.trim();
      files[id] = file;
      if (remove.has(id)) return [];
      if (id in captions && (kind === "polaroid" || kind === "video" || kind === "a6")) return [`${kind} ${id}: ${file} | ${oneLine(captions[id])}`.trimEnd()];
      return [line];
    });
  // a pile left with no pieces goes too
  lines = lines.filter((line, i) => {
    if (!/^##\s/.test(line)) return true;
    const next = lines.slice(i + 1).find((l) => l.trim());
    return Boolean(next && !/^##\s/.test(next));
  });
  await writeFile(file, head + lines.join("\n").replace(/\n{3,}/g, "\n\n"));

  // Notes for Claude, kept with the date and the photo they're about
  const said = Object.entries(notes).filter(([, n]) => oneLine(n));
  if (said.length) {
    const notesFile = path.join(dir, "content", "board", "notes-for-claude.md");
    if (!existsSync(notesFile)) await writeFile(notesFile, "Ananya's notes on board photos, left in the words editor (?words=1). Claude reads these and acts on them.\n\n");
    const day = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    await appendFile(notesFile, said.map(([id, n]) => `- ${day}, ${id} (${files[id] ?? "?"}): ${String(n).replace(/\s+/g, " ").trim()}\n`).join(""));
  }

  // Places of removed pieces leave the layout file too
  if (remove.size) {
    const layoutFile = path.join(dir, "lib", "layout.json");
    const layout = JSON.parse(await readFile(layoutFile, "utf8"));
    for (const id of remove) delete layout.board?.pieces?.[id];
    await writeFile(layoutFile, JSON.stringify(layout, null, 2) + "\n");
  }

  await promisify(execFile)(process.execPath, [path.join(dir, "scripts", "build-content.mjs")], { cwd: dir });
  return Response.json({ ok: true });
}
