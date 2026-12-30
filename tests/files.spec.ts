import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { CASE_STUDIES, CLIPS, DESK_OBJECTS, DRAWINGS, FILMS, PHONE_OBJECTS, PILES } from "./expected";

// The files the site is made from: nothing missing, nothing too heavy. No browser.

const at = (...p: string[]) => path.join(process.cwd(), ...p);
const json = (file: string) => JSON.parse(readFileSync(at(file), "utf8"));
const walk = (dir: string): string[] => readdirSync(at(dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const missing = (urls: Iterable<string>) => [...new Set(urls)].filter((u) => !existsSync(at("public", decodeURI(u.split("?")[0]))));
const kb = (file: string) => statSync(at(file)).size / 1024;

type Picture = [hash: string, widths: number[], crop?: number[]];
const pictures: Record<string, Picture> = json("lib/images.generated.json");

test.describe("nothing has left the content", () => {
  test("the layout holds every desk object", () => {
    const layout = json("lib/layout.json");
    expect(Object.keys(layout.desk)).toEqual(expect.arrayContaining(DESK_OBJECTS));
    expect(Object.keys(layout.deskPhone)).toEqual(expect.arrayContaining(PHONE_OBJECTS));
  });

  test("every case study and exploration is there, with its pictures", () => {
    const content = json("lib/content.generated.json");
    const slugs = json("lib/slugs.generated.json");
    for (const c of CASE_STUDIES) {
      const pages: { slug: string; title: string; deck?: object; prototype?: string; blocks: { kind: string; images?: object[] }[] }[] = c.folder === "Projects" ? content.projects : content.halfBaked;
      const page = pages.find((p) => p.slug === c.slug)!;
      expect(page, c.slug).toBeTruthy();
      expect(slugs[c.folder], "has a direct link").toContain(c.slug);
      expect(page.title).toBe(c.title);
      expect(page.blocks.flatMap((b) => b.images ?? []).length, `${c.slug}: pictures`).toBeGreaterThanOrEqual(c.pictures);
      expect(Boolean(page.deck), `${c.slug}: full deck`).toBe(c.deck);
      expect(page.blocks.some((b) => b.kind === "prototype") && Boolean(page.prototype), `${c.slug}: prototype`).toBe(c.prototype);
    }
    // one page for every folder in content/, so none is skipped when the content is built
    expect(content.projects.length).toBe(readdirSync(at("content/projects")).filter((d) => existsSync(at("content/projects", d, "case-study.md"))).length);
    expect(content.halfBaked.length).toBe(readdirSync(at("content/half-baked")).filter((d) => existsSync(at("content/half-baked", d, "case-study.md"))).length);
  });

  test("the board holds every pile and piece, each with a place", () => {
    const board: { stages: { id: string }[]; pieces: { id: string; stage: string; video?: string; photo?: string }[] } = json("lib/board.generated.json");
    const places = json("lib/layout.json").board.pieces;
    for (const [id, count] of PILES) {
      expect(board.stages.map((s) => s.id)).toContain(id);
      expect(board.pieces.filter((p) => p.stage === id).length, `pile ${id}`).toBeGreaterThanOrEqual(count);
    }
    expect(board.pieces.filter((p) => p.video).length).toBeGreaterThanOrEqual(CLIPS);
    expect(board.pieces.filter((p) => !places[p.id]).map((p) => p.id), "pieces without a place never show").toEqual([]);
    const written = readFileSync(at("content/board/board.md"), "utf8").split("\n---\n")[1].match(/^(polaroid|video|a6|note|sticky) \w+:/gm)!;
    expect(board.pieces.length, "every piece in board.md is on the board").toBe(written.length);
  });

  test("the sketchbook holds every drawing", () => {
    const folders = readdirSync(at("public/sketchbook/artworks")).filter((d) => !d.startsWith("."));
    expect(folders.length).toBeGreaterThanOrEqual(DRAWINGS);
    for (const d of folders) expect(readdirSync(at("public/sketchbook/artworks", d)), d).toEqual(expect.arrayContaining(["about.txt", expect.stringMatching(/^image\.(webp|jpe?g|png)$/)]));
  });
});

test.describe("every file the site asks for exists", () => {
  test("the small copies of the desk and board pictures", () => {
    expect(Object.keys(pictures).length).toBeGreaterThan(100);
    const urls = Object.entries(pictures).flatMap(([file, [hash, widths, crop]]) => {
      const copy = (w: number, ext: string) => `/o/${file.replace(/\.\w+$/, "")}.${hash}.${w}.${ext}`;
      return [`/${file}`, ...widths.map((w) => copy(w, "avif")), ...(crop ? [copy(widths[widths.length - 1], "webp")] : [])];
    });
    expect(missing(urls)).toEqual([]);
  });

  test("every day picture has its night one", () => {
    // (the paper behind a folder on the phone has one picture for both)
    const names = Object.keys(pictures).filter((n) => n.startsWith("render/"));
    const alone = names.filter((n) => !/-night|page-folder/.test(n) && !names.includes(n.replace(/(\.\w+)$/, "-night$1")));
    expect(alone).toEqual([]);
  });

  test("everything the case studies, the board and the styles point to", () => {
    const urls = ["lib/content.generated.json", "lib/board.generated.json", "app/images.generated.css"].flatMap(
      (f) => readFileSync(at(f), "utf8").match(/\/(o|content|textures|render|assets|files)\/[^\s"')]+\.\w+/g) ?? [],
    );
    expect(urls.length).toBeGreaterThan(200);
    expect(missing(urls)).toEqual([]);
  });
});

test.describe("nothing is too heavy", () => {
  // Biggest on 30 Dec: 544 KB, one Mool Pachaan picture for very sharp screens
  test("no small copy over 600 KB", () => {
    const files = walk("public/o");
    expect(files.length).toBeGreaterThan(300);
    expect(files.filter((f) => kb(f) > 600)).toEqual([]);
  });
  test("no sketchbook drawing over 400 KB", () => {
    expect(walk("public/sketchbook").filter((f) => /\.(webp|jpe?g|png)$/.test(f) && kb(f) > 400)).toEqual([]);
  });
});

test.describe("the films up to the board and back", () => {
  for (const film of FILMS)
    test(`${film} is 59 frames at 60 a second`, () => {
      const { frames, fps } = videoTrack(readFileSync(at("public/film", film)));
      expect(frames).toBe(59);
      expect(fps).toBeCloseTo(60, 1);
      expect(kb(`public/film/${film}`)).toBeLessThan(1200);
    });
});

// An mp4 is boxes in boxes: 4 bytes of length, 4 of name. Finds the picture track, and reads its
// clock (mdhd) and how long each frame shows (stts).
function videoTrack(mp4: Buffer) {
  type Box = { name: string; body: Buffer };
  const boxes = (b: Buffer): Box[] => {
    const out: Box[] = [];
    for (let i = 0; i + 8 <= b.length; ) {
      let size = b.readUInt32BE(i);
      let head = 8;
      if (size === 1) [size, head] = [Number(b.readBigUInt64BE(i + 8)), 16];
      if (size === 0) size = b.length - i;
      if (size < head) throw new Error("not an mp4");
      out.push({ name: b.toString("latin1", i + 4, i + 8), body: b.subarray(i + head, i + size) });
      i += size;
    }
    return out;
  };
  const find = (b: Buffer, ...names: string[]): Buffer => names.reduce((from, n) => boxes(from).find((x) => x.name === n)!.body, b);
  for (const { name, body } of boxes(find(mp4, "moov"))) {
    if (name !== "trak") continue;
    const media = find(body, "mdia");
    if (find(media, "hdlr").toString("latin1", 8, 12) !== "vide") continue;
    const mdhd = find(media, "mdhd");
    const clock = mdhd.readUInt32BE(mdhd[0] === 1 ? 20 : 12);
    const stts = find(media, "minf", "stbl", "stts");
    let frames = 0;
    let ticks = 0;
    for (let k = 0; k < stts.readUInt32BE(4); k++) {
      frames += stts.readUInt32BE(8 + k * 8);
      ticks += stts.readUInt32BE(8 + k * 8) * stts.readUInt32BE(12 + k * 8);
    }
    return { frames, fps: (clock * frames) / ticks };
  }
  throw new Error("no picture track");
}
