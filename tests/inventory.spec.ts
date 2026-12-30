import { readFileSync } from "node:fs";
import { CASE_STUDIES, CLIPS, DESK_CONTROLS, DESK_OBJECTS, FOLDERS, PHONE_CONTROLS, PHONE_OBJECTS, PILES } from "./expected";
import { button, expect, folderButton, folderView, lookUp, onPhone, openDesk, openFolder, pile, press, readingView, spotOn, test } from "./helpers";

// Everything that should be on the site is on it, can be reached, and says its name.

const json = (file: string) => JSON.parse(readFileSync(file, "utf8"));
type Block = { kind: string; text?: string; images?: object[] };
const content = json("lib/content.generated.json");
const pages: { slug: string; title: string; hero?: string; blocks: Block[] }[] = [...content.projects, ...content.halfBaked];

test("the desk: every object is drawn, every control is named and in reach", async ({ page }) => {
  await openDesk(page);
  for (const name of onPhone() ? PHONE_OBJECTS : DESK_OBJECTS) {
    const object = page.locator(`div[data-edit="${name}"]`);
    await expect(object, name).toBeVisible();
    const box = (await object.boundingBox())!;
    expect(box.width * box.height, `${name} has a size`).toBeGreaterThan(400);
  }
  for (const name of onPhone() ? PHONE_CONTROLS : DESK_CONTROLS) await spotOn(button(page.locator("main"), name));
  if (onPhone()) for (const name of ["earphones", "specs", "sketchbook"]) await expect(page.locator(`div[data-edit="${name}"]`), `${name} stays off the phone`).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "Ananya Bhatt" })).toBeAttached();
  await expect(page).toHaveTitle("Ananya Bhatt");
  await expect(page.locator('link[rel="stylesheet"][href*="fontshare.com"][href*="supreme"]'), "the body font is asked for").toHaveCount(1);
});

for (const colorScheme of ["light", "dark"] as const)
  test.describe(colorScheme, () => {
    test.use({ colorScheme });
    test(`the desk's pictures are all in (${colorScheme})`, async ({ page }) => {
      await openDesk(page);
      const light = colorScheme === "dark" ? "night" : "day";
      const seen = () =>
        page.evaluate((light) => {
          const shown = [...document.querySelectorAll<HTMLImageElement>(`img.render-${light}`)].filter((i) => i.checkVisibility());
          return {
            pictures: shown.map((i) => i.currentSrc.replace(/^.*\/render\//, "").replace(/\..*$/, "")).sort(),
            empty: shown.filter((i) => !i.complete || !i.naturalWidth).length,
            drawn: [...document.querySelectorAll<SVGImageElement>(`image.render-${light}`)].filter((i) => i.checkVisibility()).map((i) => i.href.baseVal.replace(/^.*\/render\//, "").replace(/\..*$/, "")),
            otherLight: [...document.querySelectorAll(`.render-${light === "day" ? "night" : "day"}`)].filter((i) => i.checkVisibility()).length,
          };
        }, light);
      await expect.poll(async () => (await seen()).empty).toBe(0);
      const { pictures, drawn, otherLight } = await seen();
      const tail = `${onPhone() ? "-phone" : ""}${light === "night" ? "-night" : ""}`;
      const patches = onPhone() ? ["folders", "idcard", "ipod"] : ["folders", "idcard", "ipod", "sketchbook"];
      for (const name of ["bg", "lamp", "ipod", "rest", ...patches.map((p) => `rest-${p}`)]) expect(pictures).toContain(name + tail);
      if (!onPhone()) for (const name of ["earphones", "specs", "sketchbook"]) expect(pictures).toContain(name + tail);
      for (const name of [...[0, 1, 2].flatMap((i) => [`folder-${i}-back`, `folder-${i}-cover`]), "badge-strap", "badge-case", "badge-sleeve"]) expect(drawn).toContain(name + tail);
      expect(otherLight, "pictures of the other light showing").toBe(0);
    });
  });

for (const folder of ["Projects", "Explorations"])
  test(`the ${folder} folder lists every page`, async ({ page }) => {
    await openDesk(page);
    const view = await openFolder(page, folder);
    if (onPhone()) await press(button(view, new RegExp(`^${folder} index`)));
    const items = view.locator("ol li button");
    const own: { title: string }[] = folder === "Projects" ? content.projects : content.halfBaked;
    await expect(items).toHaveCount(own.length);
    for (const { title } of own) await expect(items.filter({ hasText: title })).toHaveCount(1);
    for (const c of CASE_STUDIES.filter((c) => c.folder === folder)) await expect(items.filter({ hasText: c.title })).toBeVisible();
    if (folder === "Explorations") await expect(view.getByText("Ideas outside my main field, made for fun.")).toBeAttached();
  });

test("the Resume folder: resume, download, contact", async ({ page, context, browserName }) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openDesk(page);
  const view = await openFolder(page, "Resume");
  for (const heading of ["About", "Experience", "Projects", "Education", "Skills", "Tools"]) await expect(view.getByRole("heading", { name: heading, exact: true }).first()).toBeAttached();
  await expect(view.getByRole("link", { name: "download pdf" })).toHaveAttribute("href", "/files/ananya-bhatt-resume.pdf");
  await expect(view.getByRole("link", { name: /^LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/ananya-bhatt-dsgn/");
  await expect(view.getByRole("link", { name: /^Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/ananyabhatt90/");
  const email = button(view, "Copy email: ananyabhatt2000@gmail.com");
  await email.scrollIntoViewIfNeeded();
  await press(email);
  await expect(view.getByRole("status").filter({ hasText: "Copied!" })).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("ananyabhatt2000@gmail.com");
});

for (const { slug, folder, title, pictures, prototype, deck } of CASE_STUDIES)
  test(`${slug}: every part of the page is there`, async ({ page }) => {
    await openDesk(page, `/?work=${slug}`);
    const view = readingView(page, folder, title);
    const zooms = view.getByRole("button", { name: /^Enlarge: ./ });
    const { blocks, hero } = pages.find((p) => p.slug === slug)!;
    const count = (...kinds: string[]) => blocks.filter((b) => kinds.includes(b.kind)).length;
    await expect(zooms).toHaveCount(count("image", "phones"));
    await expect(zooms.locator("img")).toHaveCount(blocks.flatMap((b) => b.images ?? []).length);
    expect(await zooms.locator("img").count()).toBeGreaterThanOrEqual(pictures);
    for (const b of blocks.filter((b) => b.kind === "heading")) await expect(view.getByRole("heading", { level: 2, name: b.text!, exact: true })).toBeAttached();
    await expect(view.getByRole("heading", { level: 2 })).toHaveCount(count("heading") + (hero && hero !== title ? 1 : 0));
    await expect(view.getByText("Turning point", { exact: true })).toHaveCount(count("turn"));
    await expect(view.getByRole("link", { name: "open the prototype" })).toHaveCount(prototype ? count("prototype") : 0);
    if (prototype) await expect(view.getByRole("link", { name: "open the prototype" }).first()).toHaveAttribute("href", /^https:\/\/www\.figma\.com\//);
    await expect(view.getByRole("link", { name: "view full deck" })).toHaveCount(deck ? 1 : 0);
    for (const name of onPhone() ? ["Close folder", "Music on", "Dark mode"] : ["Close (Esc)", "Music on", "Dark mode"]) await spotOn(button(page, name).last()); // the folder's own are underneath
  });

test("the board: every pile and piece, the lamp and the way back", async ({ page }) => {
  await openDesk(page);
  await lookUp(page);
  const board: { pieces: { id: string; video?: string }[] } = json("lib/board.generated.json");
  const scene = page.getByRole("region", { name: "Notice board" });
  const piles = scene.getByRole("button", { name: /^Spread out pile \d+ of \d+$/ });
  expect(await piles.count()).toBeGreaterThanOrEqual(PILES.length);
  await expect(scene.locator("[data-hit][data-tooltip='Spread out']")).toHaveCount(board.pieces.length);
  for (const name of ["Turn lamp on", "Back to my desk", "Music on"]) await expect(button(scene, name)).toBeVisible();
  // each pile spreads into all its pieces; the arrows walk through them in order
  await press(pile(page, 0));
  let clips = 0;
  for (const [i, [id, count]] of PILES.entries()) {
    const view = page.getByRole("dialog", { name: `Notice board, pile ${i + 1} of ${PILES.length}` });
    await expect(view, id).toBeVisible();
    expect(await view.locator("img, video").count(), `pieces in ${id}`).toBeGreaterThanOrEqual(count);
    clips += await view.locator("video").count();
    await expect.poll(() => view.locator("img").evaluateAll((all) => all.filter((i) => !(i as HTMLImageElement).complete || !(i as HTMLImageElement).naturalWidth).length), { message: `photos of ${id} not in` }).toBe(0);
    const next = button(page, "Next pile on the board");
    if (i < PILES.length - 1) await press(next);
    else await expect(next).toHaveCount(0);
  }
  expect(clips).toBeGreaterThanOrEqual(CLIPS);
});

test("folders are named for screen readers and the keyboard, in order", async ({ page }) => {
  await openDesk(page);
  await expect(page.locator("[data-folder-button]")).toHaveCount(FOLDERS.length);
  for (const [i, name] of FOLDERS.entries()) await expect(page.locator(`[data-folder-button="${i}"]`)).toHaveAccessibleName(name);
  await folderButton(page, "Projects").focus();
  await page.keyboard.press("Enter");
  await expect(folderView(page, "Projects")).toBeVisible();
});
