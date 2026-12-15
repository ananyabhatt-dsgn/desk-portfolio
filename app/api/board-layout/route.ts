import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// The board editor's "Save" (15 Dec): writes the notice board's places (stage titles and
// pieces) into the one layout file, lib/layout.json, board section. Only while the site runs
// on Ananya's computer (npm run dev); the published site has no such door.
// The dev server may be started from the folder above the project, so find the project.
const layoutFile = () =>
  [process.cwd(), path.join(process.cwd(), "desk-portfolio-starter-pack")]
    .map((dir) => path.join(dir, "lib", "layout.json"))
    .find((file) => existsSync(file));

type Place = { x: number; y: number; rotation: number; layer?: number };
const clean = (rows: Record<string, Place>, withLayer: boolean) =>
  Object.fromEntries(
    Object.entries(rows).map(([id, p]) => [
      id,
      {
        x: Math.round(+p.x),
        y: Math.round(+p.y),
        rotation: Math.max(-5, Math.min(5, Math.round(+p.rotation))),
        ...(withLayer && { layer: Math.round(+(p.layer ?? 3)) }),
      },
    ]),
  );

export async function POST(req: Request) {
  const file = layoutFile();
  if (process.env.NODE_ENV !== "development" || !file) return new Response(null, { status: 404 });
  const body = (await req.json()) as { titles: Record<string, Place>; pieces: Record<string, Place> };
  if (!body?.titles || !body?.pieces) return new Response(null, { status: 400 });
  const layout = JSON.parse(await readFile(file, "utf8"));
  layout.board = { ...layout.board, titles: clean(body.titles, false), pieces: clean(body.pieces, true) };
  await writeFile(file, JSON.stringify(layout, null, 2) + "\n");
  return Response.json({ ok: true });
}
