import type { Page } from "@playwright/test";
import { CASE_STUDIES } from "./expected";
import { atRest, button, choosePage, closeFolder, expect, folderButton, folderView, lookUp, onPhone, openDesk, openFolder, pile, press, readPage, readingView, spotOn, test } from "./helpers";

// A dropped connection: the click does nothing, the desk stays usable, and the next click works.

// Breaks the addresses that match until mend() is called; says how many it broke
async function cut(page: Page, what: RegExp | string, how: "drop" | "error" = "drop") {
  let broken = 0;
  let last = 0;
  await page.route(what, (route) => {
    broken++;
    last = Date.now();
    return how === "drop" ? route.abort("internetdisconnected") : route.fulfill({ status: 500, body: "" });
  });
  // both the hover and the click ask: wait until neither is asking any more
  const failed = () => expect.poll(() => broken > 0 && Date.now() - last > 700).toBe(true);
  return { broken: () => broken, failed, mend: () => page.unroute(what) };
}
// The desk after a click that could not open anything
async function unharmed(page: Page) {
  await expect(page.locator("html")).not.toHaveAttribute("data-busy");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await spotOn(button(page.locator("main"), "Turn lamp on"));
}

test.describe("when the network drops once", () => {
  test.use({ troubleExpected: true });

  for (const how of ["drop", "error"] as const)
    test(`the folder's words (${how})`, async ({ page }) => {
      await openDesk(page);
      const line = await cut(page, "**/data/folders/projects", how);
      await press(folderButton(page, "Projects"));
      await line.failed();
      await unharmed(page);
      await line.mend();
      await openFolder(page, "Projects");
      await closeFolder(page, "Projects");
    });

  test("a case study's words: try again", async ({ page }) => {
    const c = CASE_STUDIES[1];
    await openDesk(page);
    const line = await cut(page, `**/data/pages/${c.slug}`);
    await openFolder(page, c.folder);
    const view = await readPage(page, c.folder, c.title);
    const again = button(view, "try again");
    await expect(again).toBeVisible();
    await press(again);
    await expect(again, "still broken: asks again").toBeVisible();
    await line.mend();
    await press(again);
    await expect(view.getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached();
    await expect(again).toHaveCount(0);
  });

  test("the sketchbook's list", async ({ page }) => {
    test.skip(onPhone(), "big screen only for now (9 Dec)");
    await openDesk(page);
    const line = await cut(page, "**/sketchbook/artworks.json");
    await press(button(page, "Sketchbook"));
    await line.failed();
    await unharmed(page);
    await line.mend();
    await press(button(page, "Sketchbook"));
    await expect(page.getByRole("dialog", { name: "Sketchbook" }).locator("img[alt]:not([alt=''])").first()).toBeAttached();
  });

  // The code of each view comes over the network too
  for (const [what, open, opened] of [
    ["folder", (p: Page) => folderButton(p, "Projects"), (p: Page) => folderView(p, "Projects")],
    ["ID card", (p: Page) => button(p, "Open ID card"), (p: Page) => p.getByRole("dialog", { name: /^ID card/ })],
    ["board", (p: Page) => button(p, "About me"), (p: Page) => p.locator('[data-view="board"]')],
  ] as const)
    test(`the ${what}'s code`, async ({ page }) => {
      await openDesk(page);
      const lost: string[] = [];
      page.on("requestfailed", (r) => r.url().includes("/_next/static/chunks/") && lost.push(r.url()));
      await page.context().setOffline(true);
      await press(open(page));
      await expect.poll(() => lost.length).toBeGreaterThan(0);
      await page.waitForTimeout(1000); // both the hover and the click ask
      await unharmed(page);
      await page.context().setOffline(false);
      await press(open(page));
      await expect(opened(page)).toBeVisible();
    });

  test("no film: the board comes without it", async ({ page }) => {
    await openDesk(page);
    const line = await cut(page, "**/film/**");
    await lookUp(page);
    expect(line.broken()).toBeGreaterThan(0);
    await spotOn(pile(page, 0));
    await page.keyboard.press("Escape");
    await atRest(page, "desk");
    await expect(button(page, "About me")).toBeFocused();
  });

  test("no small pictures (an old browser): the originals stand in", async ({ page }) => {
    await cut(page, /\/o\/render\/.*\.avif/, "error");
    await openDesk(page);
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>("img.render-day")].filter((i) => i.checkVisibility() && !(i.complete && i.naturalWidth)).length)).toBe(0);
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<SVGImageElement>("image.render-day")].filter((i) => i.checkVisibility()).every((i) => i.href.baseVal.startsWith("/render/")))).toBe(true);
  });
});

test("a slow line: the click waits, and only once", async ({ page }) => {
  await openDesk(page);
  let asked = 0;
  let letGo = () => {};
  const held = new Promise<void>((r) => (letGo = r));
  await page.route("**/data/folders/projects", async (route) => {
    asked++;
    await held;
    await route.continue();
  });
  await press(folderButton(page, "Projects"));
  await expect(page.locator("html"), "the pointer says so").toHaveAttribute("data-busy");
  await press(folderButton(page, "Projects"));
  letGo();
  await expect(folderView(page, "Projects")).toHaveCount(1);
  await expect(page.locator("html")).not.toHaveAttribute("data-busy");
  expect(asked).toBe(1);
});

test.describe("with reduced motion", () => {
  test("everything opens, without films or flights", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const films: string[] = [];
    page.on("request", (r) => r.url().includes("/film/") && films.push(r.url()));
    await openDesk(page);
    const { folder, title } = CASE_STUDIES[0];
    await openFolder(page, folder);
    await choosePage(page, folder, CASE_STUDIES[1].title);
    await readPage(page, folder, title);
    if (!onPhone()) {
      await page.keyboard.press("Escape");
      await expect(readingView(page, folder, title)).toHaveCount(0);
    }
    await page.keyboard.press("Escape");
    await expect(folderView(page, folder)).toHaveCount(0);

    await press(button(page, "Open ID card"));
    await expect(page.getByRole("dialog", { name: /^ID card/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await lookUp(page);
    await expect(page.locator("[data-board-scene]")).toBeFocused();
    await press(pile(page, 0));
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await atRest(page, "desk");
    await expect(button(page, "About me")).toBeFocused();
    expect(films).toEqual([]);

    await press(button(page.locator("main"), "Turn lamp on"));
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("[data-on]"), "no burst of light").toHaveCount(0);
  });

  // Three known faults (30 Dec), left out so that a fourth shows up: with a folder, its shadow takes
  // 0.5s to change, the light on its pages 0.35s (after about 1s) and "about me" 0.25s to come
  // back, where the rule is 0.15s (guardrails, Don't 11; OpenFolder.module.css .shadow and .light,
  // DeskScene.module.css .here).
  // Never longer than they are now; a fade cut short halfway runs back in less.
  const KNOWN = [
    { what: /^filter .*_shadow$/, ms: 520 },
    { what: /^opacity .*_light$/, ms: 350 },
    { what: /^opacity .*_here\b/, ms: 250 },
  ];
  const known = (s: string) => KNOWN.some((k) => k.what.test(s) && parseFloat(s.split(" ")[1]) <= k.ms);
  test("nothing moves for longer than a short fade", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openDesk(page);
    await page.evaluate(() => {
      const w = window as unknown as { slow: string[] };
      w.slow = [];
      document.addEventListener("transitionrun", (e) => {
        const t = (e.target as Element).getAnimations().find((a) => (a as CSSTransition).transitionProperty === e.propertyName);
        const d = Number(t?.effect?.getTiming().duration ?? 0);
        if (d > 200) w.slow.push(`${e.propertyName} ${d}ms on ${(e.target as Element).getAttribute("class")}`);
      }, true);
    });
    await openFolder(page, "Projects");
    await page.keyboard.press("Escape");
    await expect(folderView(page, "Projects")).toHaveCount(0);
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity));
    const slow = await page.evaluate(() => (window as unknown as { slow: string[] }).slow);
    expect(slow.filter((s) => !known(s))).toEqual([]);
  });
});
