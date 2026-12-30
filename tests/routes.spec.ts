import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { CASE_STUDIES, DRAWINGS, FILMS } from "./expected";

// What the server answers: the words of each folder and page, how long things are kept, and
// a proper "not found" for anything else. No browser.

const KINDS = ["heading", "p", "quote", "turn", "part", "image", "phones", "stats", "prototype", "compare", "steps", "todo"];

for (const folder of ["Projects", "Explorations"])
  test(`the ${folder} folder's words`, async ({ request }) => {
    const r = await request.get(`/data/folders/${folder.toLowerCase()}`);
    expect(r.status()).toBe(200);
    const pages = await r.json();
    const expected = CASE_STUDIES.filter((c) => c.folder === folder);
    expect(pages.map((p: { slug: string }) => p.slug)).toEqual(expect.arrayContaining(expected.map((c) => c.slug)));
    for (const p of pages) {
      expect(p).toMatchObject({ slug: expect.any(String), title: expect.any(String), problem: expect.any(String), role: expect.any(String), outcome: expect.any(String) });
      expect(p.cover.length).toBeGreaterThan(0);
      expect(p, "only the preview, not the whole page").not.toHaveProperty("blocks");
    }
  });

for (const { slug, pictures } of CASE_STUDIES)
  test(`the words of ${slug}`, async ({ request }) => {
    const r = await request.get(`/data/pages/${slug}`);
    expect(r.status()).toBe(200);
    const blocks: { kind: string; images?: { src: string; w: number; h: number; set?: string; blur?: string }[] }[] = await r.json();
    expect(blocks.length).toBeGreaterThan(5);
    for (const b of blocks) expect(KINDS).toContain(b.kind);
    const images = blocks.flatMap((b) => b.images ?? []);
    expect(images.length).toBeGreaterThanOrEqual(pictures);
    for (const im of images) {
      expect(im.w * im.h, `${im.src}: size, so the page doesn't jump`).toBeGreaterThan(0);
      expect(im.blur, `${im.src}: blurred stand-in`).toMatch(/^data:image/);
      expect(im.set, `${im.src}: small copies`).toContain(".avif");
    }
  });

test("the sketchbook's list of drawings", async ({ request }) => {
  const r = await request.get("/sketchbook/artworks.json");
  const list = await r.json();
  expect(list.length).toBeGreaterThanOrEqual(DRAWINGS);
  for (const a of list) expect((await request.head(a.src)).status(), a.src).toBe(200);
});

for (const url of ["/data/pages/nope", "/data/folders/nope", "/data/folders/resume", "/nope", "/work"])
  test(`${url} is not found`, async ({ request }) => {
    expect((await request.get(url)).status()).toBe(404);
  });

test("the editors' save doors are shut on the live site", async ({ request }) => {
  for (const url of ["/api/board-words", "/api/board-layout", "/api/layout-edits"]) expect((await request.post(url, { data: {} })).status(), url).toBe(404);
});

for (const { slug } of CASE_STUDIES)
  test(`/work/${slug} leads to the desk with that page`, async ({ request }) => {
    const r = await request.get(`/work/${slug}`, { maxRedirects: 0 });
    expect(r.status()).toBe(307);
    expect(r.headers().location).toMatch(new RegExp(`/\\?work=${slug}$`));
  });

test("browsers keep the pictures: a year in /o, a day elsewhere", async ({ request }) => {
  const [name, [hash, widths]] = Object.entries(JSON.parse(readFileSync("lib/images.generated.json", "utf8")))[0] as [string, [string, number[]]];
  const small = await request.head(`/o/${name.replace(/\.\w+$/, "")}.${hash}.${widths[0]}.avif`);
  expect(small.status()).toBe(200);
  expect(small.headers()["content-type"]).toBe("image/avif");
  expect(small.headers()["cache-control"]).toContain("max-age=31536000");
  expect(small.headers()["cache-control"]).toContain("immutable");
  for (const url of ["/render/bg.webp", "/textures/paper-fibre.webp", "/assets/headshot.jpg", `/film/${FILMS[0]}`, "/audio/thousand-miles.m4a", "/content/board/baby.webp"]) {
    const r = await request.head(url);
    expect(r.status(), url).toBe(200);
    expect(r.headers()["cache-control"], url).toContain("max-age=86400");
  }
});

test("the resume and the full decks can be downloaded", async ({ request }) => {
  const decks = CASE_STUDIES.filter((c) => c.deck).map((c) => `/content/projects/${c.slug}/${c.slug}-deck.pdf`);
  for (const url of ["/files/ananya-bhatt-resume.pdf", ...decks]) {
    const r = await request.head(url);
    expect(r.status(), url).toBe(200);
    expect(r.headers()["content-type"], url).toBe("application/pdf");
  }
});
