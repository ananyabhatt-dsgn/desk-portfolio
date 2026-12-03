import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";

// The layout editor's "Save for Claude" (3 Dec): writes Ananya's moves to
// docs/layout-edits.json so they can be applied to the layout and the renders. Only while
// the site runs on her computer (npm run dev); the published site has no such door.
// The dev server may be started from the folder above the project, so find the project's docs.
const docs = () =>
  [process.cwd(), path.join(process.cwd(), "desk-portfolio-starter-pack")]
    .map((dir) => path.join(dir, "docs"))
    .find((dir) => existsSync(path.join(dir, "master-doc.md")));

export async function POST(req: Request) {
  const dir = docs();
  if (process.env.NODE_ENV !== "development" || !dir) return new Response(null, { status: 404 });
  const body = await req.json();
  const text = JSON.stringify({ saved: new Date().toISOString(), ...body }, null, 2) + "\n";
  await writeFile(path.join(dir, "layout-edits.json"), text);
  return Response.json({ ok: true });
}
