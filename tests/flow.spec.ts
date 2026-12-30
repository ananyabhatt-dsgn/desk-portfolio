import { readFileSync } from "node:fs";
import { CASE_STUDIES, DRAWINGS, FOLDERS, PILES } from "./expected";
import { atRest, button, choosePage, closeFolder, expect, folderButton, folderView, landed, lookUp, onPhone, openDesk, openFolder, pile, press, readPage, readingView, spotOn, test, theme, workInAddress } from "./helpers";

// Walking through the site as a visitor would, with a mouse or a finger, and the keyboard.

const CARD = /^ID card: Ananya Bhatt/;

test("first visit: the desk settles in, then everything can be reached", async ({ page }) => {
  await openDesk(page, "/", { firstVisit: true });
  await expect(page.locator("[data-cue]"), "about me opens once by itself").toHaveCount(1);
  await expect(page.locator("[data-cue]"), "and closes").toHaveCount(0);
  const note = page.getByRole("status").filter({ hasText: "This desk is best explored on a laptop or desktop." });
  if (onPhone()) {
    await expect(note).toBeVisible();
    await press(button(page, "Close note"));
    await expect(note).toHaveCount(0); // hidden from screen readers too
    await page.reload();
    await landed(page);
    await page.waitForTimeout(2000); // it would come back after 1.4s
    await expect(note).toHaveCount(0);
  } else await expect(note).toHaveCount(0);
  await openFolder(page, "Projects");
});

test("the lamp turns night on and off, and is remembered", async ({ page }) => {
  await openDesk(page);
  expect(await theme(page)).toBe("light");
  await press(button(page.locator("main"), "Turn lamp on"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(button(page.locator("main"), "Turn lamp off")).toBeVisible();
  await page.reload();
  expect(await theme(page), "after a reload").toBe("dark");
  await landed(page);
  await press(button(page.locator("main"), "Turn lamp off"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  expect(await theme(page), "after another reload").toBe("light");
});

test("the player plays and pauses", async ({ page }) => {
  await openDesk(page);
  await press(button(page.locator("main"), "Play music"));
  await expect(button(page.locator("main"), "Pause music")).toBeVisible();
  await press(button(page.locator("main"), "Pause music"));
  await expect(button(page.locator("main"), "Play music")).toBeVisible();
});

for (const [i, folder] of FOLDERS.entries())
  test(`the ${folder} folder opens and closes, by its button and by Esc`, async ({ page }) => {
    await openDesk(page);
    await openFolder(page, folder);
    await closeFolder(page, folder);
    await expect(page.locator(`[data-folder-button="${i}"]`), "the keyboard is back on the folder").toBeFocused();
    await openFolder(page, folder);
    await page.keyboard.press("Escape");
    await expect(folderView(page, folder)).toHaveCount(0);
    await expect(page.locator(`[data-folder-button="${i}"]`)).toBeFocused();
    await spotOn(button(page.locator("main"), "Turn lamp on")); // the desk is back in reach
  });

test("a click on the desk closes the folder", async ({ page }) => {
  test.skip(onPhone(), "the folder fills the phone's screen");
  await openDesk(page);
  await openFolder(page, "Projects");
  await page.mouse.click(1270, 400);
  await expect(folderView(page, "Projects")).toHaveCount(0);
});

for (const { slug, folder, title } of CASE_STUDIES) {
  test(`${slug} opens from its folder, and closes back to it`, async ({ page }) => {
    await openDesk(page);
    await openFolder(page, folder);
    const view = await readPage(page, folder, title);
    await expect(view.getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached();
    await expect.poll(() => workInAddress(page), "the address can be shared").toBe(slug);
    if (!onPhone()) {
      await press(button(page, "Close (Esc)"));
      await expect(view).toHaveCount(0);
      await expect(button(page, `Read the case study: ${title}`)).toBeFocused();
      expect(workInAddress(page)).toBeNull();
    }
    await closeFolder(page, folder);
    await expect.poll(() => workInAddress(page)).toBeNull();
  });

  test(`/work/${slug} opens it straight away, and the browser's back leaves it`, async ({ page }) => {
    await openDesk(page);
    await page.goto(`/work/${slug}`);
    const view = readingView(page, folder, title);
    await expect(view.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(view.getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached();
    expect(workInAddress(page)).toBe(slug);
    await page.goBack();
    await landed(page);
    expect(new URL(page.url()).search).toBe("");
    await expect(view).toHaveCount(0);
  });
}

test("an unknown case study link opens the plain desk", async ({ page }) => {
  await openDesk(page, "/work/nope");
  await page.waitForTimeout(1000);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await spotOn(folderButton(page, "Projects"));
});

test("next and previous walk through the case studies", async ({ page }) => {
  await openDesk(page);
  await openFolder(page, "Projects");
  const own = CASE_STUDIES.filter((c) => c.folder === "Projects");
  await readPage(page, "Projects", own[0].title);
  await expect(button(page, "Previous case study")).toHaveCount(0);
  const step = async (name: string, to: (typeof own)[number]) => {
    const go = button(page, name);
    await go.scrollIntoViewIfNeeded();
    await press(go);
    const view = readingView(page, "Projects", to.title);
    await expect(view.getByRole("heading", { level: 1, name: to.title, exact: true })).toBeInViewport(); // from the top
    await expect.poll(() => workInAddress(page)).toBe(to.slug);
    await expect(view.getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached();
  };
  for (const c of own.slice(1)) await step("Next case study", c);
  await expect(button(page, "Next case study")).toHaveCount(0);
  await step("Previous case study", own[own.length - 2]);
});

test("a picture enlarges; Esc closes only the picture", async ({ page }) => {
  await openDesk(page);
  const { folder, title } = CASE_STUDIES[1];
  await openFolder(page, folder);
  const view = await readPage(page, folder, title);
  const zooms = view.getByRole("button", { name: /^Enlarge: / });
  const kinds = [zooms.first(), zooms.last()];
  for (const zoom of kinds) {
    await zoom.scrollIntoViewIfNeeded();
    await press(zoom);
    const name = (await zoom.getAttribute("aria-label"))!.replace("Enlarge: ", "");
    const box = page.locator('[role="dialog"][data-shown="true"]');
    await expect(box).toBeVisible();
    expect(name.length).toBeGreaterThan(0);
    await expect.poll(() => box.locator("img").evaluateAll((all) => all.length > 0 && all.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(view, "the page is still open").toBeVisible();
    await expect(zoom, "the keyboard is back on the picture").toBeFocused();
    await press(zoom);
    await press(box.getByRole("button", { name: "Close (Esc)" }));
    await expect(box).toHaveCount(0);
  }
});

test("Esc goes back one step at a time", async ({ page }) => {
  test.skip(onPhone(), "on the phone the page is the folder: one step");
  await openDesk(page);
  const { folder, title } = CASE_STUDIES[0];
  await openFolder(page, folder);
  const view = await readPage(page, folder, title);
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);
  await expect(folderView(page, folder)).toBeVisible();
  await expect(button(page, `Read the case study: ${title}`)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(folderView(page, folder)).toHaveCount(0);
  await expect(folderButton(page, folder)).toBeFocused();
});

test("choosing in the index changes the page on top", async ({ page }) => {
  await openDesk(page);
  await openFolder(page, "Projects");
  for (const c of CASE_STUDIES.filter((c) => c.folder === "Projects").reverse()) await choosePage(page, "Projects", c.title);
});

test("the ID card opens, turns over and closes", async ({ page }) => {
  await openDesk(page);
  const open = button(page, "Open ID card");
  await press(open);
  const card = page.getByRole("dialog", { name: CARD });
  await expect(card).toBeVisible();
  const front = card.getByText("MEMBERSHIP CARD");
  const back = card.getByText("SKILLS");
  // which side faces us: the one a click in the middle lands on
  const facing = () =>
    card.evaluate((el) => {
      const side = (words: string) => [...el.querySelectorAll("text")].find((t) => t.textContent === words)?.closest("svg");
      const r = (side("MEMBERSHIP CARD") as SVGElement).getBoundingClientRect();
      const at = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return at.some((e) => side("SKILLS")!.contains(e)) ? "back" : at.some((e) => side("MEMBERSHIP CARD")!.contains(e)) ? "front" : "?";
    });
  await expect(front).toBeAttached();
  await expect(back).toBeAttached();
  const turnIt = async () => {
    const edge = page.viewportSize()!; // a click anywhere around the card turns it (16 Nov)
    if (onPhone()) await page.touchscreen.tap(edge.width / 2, edge.height - 20);
    else await page.mouse.click(edge.width - 60, edge.height - 60);
  };
  await expect.poll(facing).toBe("front");
  await turnIt();
  await expect.poll(facing).toBe("back");
  await turnIt();
  await expect.poll(facing).toBe("front");
  await press(button(page, "Close (Esc)"));
  await expect(card).toHaveCount(0);
  await expect(open).toBeFocused();
  await press(open);
  await expect(card).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("the sketchbook opens, turns and closes", async ({ page }) => {
  test.skip(onPhone(), "big screen only for now (9 Dec)");
  await openDesk(page);
  const closed = button(page, "Sketchbook");
  await press(closed);
  const book = page.getByRole("dialog", { name: "Sketchbook" });
  await expect(book).toBeVisible();
  const drawing = book.locator("img[alt]:not([alt=''])");
  const shown = async () => ((await book.getAttribute("data-moving")) === null ? drawing.first().getAttribute("src") : "turning"); // a page has to land before the next can turn
  await spotOn(button(book, "Next page"));
  await expect(button(book, "Previous page")).toBeDisabled();
  const first = await shown();
  await press(button(book, "Next page"));
  await expect.poll(async () => [first, "turning"].includes((await shown())!)).toBe(false);
  const second = await shown();
  await spotOn(button(book, "Previous page"));
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => [second, "turning"].includes((await shown())!)).toBe(false);
  await page.keyboard.press("ArrowLeft");
  await expect.poll(shown).toBe(second);
  await press(button(book, "Previous page"));
  await expect.poll(shown).toBe(first);
  await press(button(page, "Close sketchbook"));
  await expect(book).toHaveCount(0);
  await press(closed);
  await spotOn(button(book, "Next page"));
  await page.keyboard.press("Escape");
  await expect(book).toHaveCount(0);
  await spotOn(closed); // back on the desk
});

test("the sketchbook turns to its last drawing", async ({ page }) => {
  test.skip(onPhone(), "big screen only for now (9 Dec)");
  await page.emulateMedia({ reducedMotion: "reduce" }); // pages turn at once
  await openDesk(page);
  await press(button(page, "Sketchbook"));
  const book = page.getByRole("dialog", { name: "Sketchbook" });
  await spotOn(button(book, "Next page"));
  const seen = new Set<string>();
  const drawing = book.locator("img[alt]:not([alt=''])");
  for (let k = 0; k < 60; k++) {
    seen.add((await drawing.first().getAttribute("src"))!);
    if (await button(book, "Next page").isDisabled()) break;
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => seen.has((await drawing.first().getAttribute("src"))!)).toBe(false);
  }
  expect(seen.size).toBeGreaterThanOrEqual(DRAWINGS);
});

test("up to the board, a pile spreads, and back to the desk", async ({ page }) => {
  const films: string[] = [];
  page.on("request", (r) => r.url().includes("/film/") && films.push(new URL(r.url()).pathname));
  await openDesk(page);
  await lookUp(page);
  const p = onPhone() ? "-phone" : "";
  expect(films).toContain(`/film/look-up${p}.mp4`);
  await press(pile(page, 0));
  const spread = page.getByRole("dialog", { name: `Notice board, pile 1 of ${PILES.length}` });
  await expect(spread).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(spread).toHaveCount(0);
  await atRest(page, "board"); // Esc closed the pile, not the board
  await press(pile(page, 1));
  await press(button(page, "Close (Esc)"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await press(button(page, "Back to my desk"));
  await atRest(page, "desk");
  expect([...new Set(films)].sort(), "only this screen's films, in this light").toEqual([`/film/look-down${p}.mp4`, `/film/look-up${p}.mp4`]);
  await openFolder(page, "Projects"); // the desk works again
});

test("Esc leaves the board, and the lamp there changes the light", async ({ page }) => {
  await openDesk(page);
  await lookUp(page);
  const board = page.getByRole("region", { name: "Notice board" });
  const lamp = button(board, "Turn lamp on");
  if (onPhone()) {
    // scrolling pans the board sideways: pan until the lamp is in the middle
    const { x, width } = (await lamp.boundingBox())!;
    await page.locator("[data-board-scene]").evaluate((s, by) => s.scrollBy({ top: by }), x + width / 2 - 195);
  }
  await press(lamp);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(button(board, "Turn lamp off")).toBeVisible();
  await page.keyboard.press("Escape");
  await atRest(page, "desk");
  await expect(button(page.locator("main"), "Turn lamp off")).toBeVisible();
});

test("scrolling up looks up, scrolling down comes back", async ({ page }) => {
  test.skip(onPhone(), "a phone has no wheel");
  await openDesk(page);
  await page.mouse.move(640, 20);
  await page.mouse.wheel(0, -200);
  await atRest(page, "board");
  await page.mouse.wheel(0, 200);
  await atRest(page, "desk");
});

test("the page-not-found page leads home", async ({ page }) => {
  await page.route("**/not-here", async (route) => {
    const r = await route.fetch();
    expect(r.status()).toBe(404);
    await route.fulfill({ response: r, status: 200 }); // the same page, without the browser's own 404 message in the log
  });
  await page.goto("/not-here");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hmm, this page isn’t on my desk.");
  await press(page.getByRole("link", { name: "Back to my desk" }));
  await expect(page).toHaveURL("/");
  await landed(page);
  await spotOn(folderButton(page, "Projects"));
});

test("Ananya's layout editor still opens (?edit=1)", async ({ page }) => {
  test.skip(onPhone(), "big screen only");
  await openDesk(page, "/?edit=1");
  await expect(page.getByRole("button", { name: /look up at the board/i })).toBeVisible();
});

test("the board film is the one for the light you are in", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const films: string[] = [];
  page.on("request", (r) => r.url().includes("/film/") && films.push(new URL(r.url()).pathname));
  await openDesk(page);
  await lookUp(page);
  expect(new Set(films)).toContain(`/film/look-up${onPhone() ? "-phone" : ""}-night.mp4`);
  expect(films.filter((f) => !f.includes("-night"))).toEqual([]);
});

// The shapes in the layout file are where things really are, so moving one there moves it here
test("the desk follows the layout file", async ({ page }) => {
  await openDesk(page);
  const { desk, deskPhone } = JSON.parse(readFileSync("lib/layout.json", "utf8"));
  const places = onPhone() ? deskPhone : desk;
  const u = onPhone() ? Math.min(390 / 390, 844 / 750) : Math.min(1280 / 1472, 800 / 920);
  const ox = onPhone() ? (390 - 390 * u) / 2 : (1280 - 1280 * u) / 2;
  const oy = onPhone() ? 0 : (800 - 800 * u) / 2;
  for (const name of ["folders", "idcard", "ipod", "lamp", "about"]) {
    const { x, y, w, h } = places[name];
    const at = await page.locator(`div[data-edit="${name}"]`).evaluate((e) => {
      const r = e.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    expect(Math.abs(at[0] - (ox + (x + w / 2) * u)), `${name}: across`).toBeLessThan(2);
    expect(Math.abs(at[1] - (oy + (y + h / 2) * u)), `${name}: down`).toBeLessThan(2);
  }
});
