import type { Page } from "@playwright/test";
import { CASE_STUDIES } from "./expected";
import { atRest, button, closeFolder, expect, folderButton, folderView, landed, lookUp, onPhone, openDesk, openFolder, press, readingView, spotOn, test } from "./helpers";

// The faults the review of 30 Dec found in fetching things on demand, and their fixes. These fail
// on the build before the fixes (commit bdbedaf): that is what they are for.

const note = (page: Page) => page.getByRole("status").filter({ hasText: "That didn’t open. Check your connection and try again." });

// Holds an address back until it is let go
async function hold(page: Page, what: string) {
  let letGo = () => {};
  let asked = 0;
  const held = new Promise<void>((r) => (letGo = r));
  await page.route(what, async (route) => {
    asked++;
    await held;
    await route.continue();
  });
  return { asked: () => asked, letGo };
}

test.describe("when something could not be fetched", () => {
  test.use({ troubleExpected: true });

  for (const [what, address, open, opened] of [
    ["a folder", "**/data/folders/projects", (p: Page) => folderButton(p, "Projects"), (p: Page) => folderView(p, "Projects")],
    ["the sketchbook", "**/sketchbook/artworks.json", (p: Page) => button(p, "Sketchbook"), (p: Page) => p.getByRole("dialog", { name: "Sketchbook" })],
  ] as const)
    test(`${what}: a note says so, and the next click works`, async ({ page }) => {
      test.skip(onPhone() && what === "the sketchbook", "big screen only for now (9 Dec)");
      await openDesk(page);
      await expect(note(page)).toHaveCount(0);
      await page.route(address, (route) => route.abort("internetdisconnected"));
      await press(open(page));
      await expect(note(page)).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.unroute(address);
      await press(open(page));
      await expect(opened(page)).toBeVisible();
    });

  test("the board: a note says so, and the next click works", async ({ page }) => {
    await openDesk(page);
    await page.context().setOffline(true);
    await press(button(page, "About me"));
    await expect(note(page)).toBeVisible();
    await expect(page.locator('[data-view="desk"]')).toBeAttached();
    await page.context().setOffline(false);
    await lookUp(page);
  });

  test("a direct link gets over one dropped request", async ({ page }) => {
    const { slug, folder, title } = CASE_STUDIES[1];
    let broken = 0;
    await page.route("**/data/folders/projects", (route) => (broken++ ? route.continue() : route.abort("internetdisconnected")));
    await openDesk(page, `/work/${slug}`);
    await expect(readingView(page, folder, title).getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached({ timeout: 15_000 });
    expect(broken).toBeGreaterThan(1);
  });

  test("a tab left open while a new version went up loads the page again", async ({ page }) => {
    await openDesk(page);
    // the old code files are gone until the page is asked for afresh
    let again = false;
    page.on("request", (r) => r.isNavigationRequest() && (again = true));
    await page.route(/\/_next\/static\/chunks\//, (route) => (again ? route.continue() : route.fulfill({ status: 404, body: "" })));
    await press(folderButton(page, "Projects"));
    await expect.poll(() => again).toBe(true);
    await landed(page);
    await openFolder(page, "Projects");
  });
});

test("a folder and the board never open together", async ({ page }) => {
  await openDesk(page);
  const words = await hold(page, "**/data/folders/projects");
  await press(folderButton(page, "Projects"));
  await expect.poll(words.asked).toBeGreaterThan(0);
  await press(button(page, "About me"));
  await page.waitForTimeout(3000); // time for the board to come, if it were going to
  words.letGo();
  await page.waitForTimeout(3000); // and for the folder
  const open = (await folderView(page, "Projects").count()) + (await page.locator('[data-view="board"]').count());
  expect(open, "just one of the two").toBe(1);
  await expect(folderView(page, "Projects"), "the one asked for first").toBeVisible();
  await closeFolder(page, "Projects");
});

test("turning the window from big to phone while a folder loads leaves the folders working", async ({ page }) => {
  const [here, there] = onPhone() ? [{ width: 390, height: 844 }, { width: 1280, height: 800 }] : [{ width: 1280, height: 800 }, { width: 390, height: 844 }];
  await openDesk(page);
  const words = await hold(page, "**/data/folders/projects");
  await press(folderButton(page, "Projects"));
  await expect.poll(words.asked).toBeGreaterThan(0);
  await page.setViewportSize(there);
  await page.waitForTimeout(500);
  words.letGo();
  await expect(folderView(page, "Projects")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(folderView(page, "Projects")).toHaveCount(0);
  await page.setViewportSize(here);
  for (const name of ["Projects", "Resume"]) {
    await openFolder(page, name);
    await closeFolder(page, name);
  }
});

test("the keyboard follows the first look up to the board, and back", async ({ page }) => {
  await openDesk(page);
  await lookUp(page);
  await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest("[data-board-scene]")))).toBe(true);
  await page.keyboard.press("Escape");
  await atRest(page, "desk");
  await expect(button(page, "About me")).toBeFocused();
});

test("the keyboard is back on the sketchbook after it closes", async ({ page }) => {
  test.skip(onPhone(), "big screen only for now (9 Dec)");
  await openDesk(page);
  await press(button(page, "Sketchbook"));
  await spotOn(button(page, "Next page"));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Sketchbook" })).toHaveCount(0);
  await expect(button(page, "Sketchbook")).toBeFocused();
});

test("quick presses of the lamp cause no error, in every browser", async ({ page }) => {
  await openDesk(page);
  const lamp = page.locator("main").getByRole("button", { name: /^Turn lamp (on|off)$/ });
  await lamp.focus(); // reaching for it fetches the night's pictures
  await page.waitForTimeout(1500);
  // pressed from inside the page, 20ms apart, so each comes while the last fade is starting
  await lamp.evaluate(async (l: HTMLElement) => {
    for (let k = 0; k < 6; k++) {
      l.click();
      await new Promise((r) => setTimeout(r, 20));
    }
  });
  await page.waitForTimeout(1500); // the last fade; an error would come with it (helpers.ts)
  const [shown, kept] = await page.evaluate(() => [document.documentElement.dataset.theme, localStorage.getItem("theme")]);
  expect(shown, "the light on screen is the one remembered").toBe(kept);
  await press(lamp);
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", shown!);
});

test("the desk shows even while the font server never answers, in every browser", async ({ page }) => {
  await page.route(/api\.fontshare\.com/, () => {}); // held for good
  await page.goto("/", { waitUntil: "commit" });
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName("first-contentful-paint").length), { timeout: 8000 }).toBe(1);
  await landed(page);
});
