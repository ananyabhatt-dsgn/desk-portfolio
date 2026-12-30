import { CASE_STUDIES } from "./expected";
import { button, closeFolder, expect, folderButton, landed, lookUp, onPhone, openDesk, openFolder, pile, press, readPage, readingView, spotOn, test } from "./helpers";

// The main walk, in Safari's and Firefox's engines

test("the desk opens by day and by night", async ({ page }) => {
  await openDesk(page, "/", { firstVisit: true });
  for (const name of ["Projects", "Resume", "Explorations", "Open ID card", "About me"]) await spotOn(button(page.locator("main"), name));
  await press(button(page.locator("main"), "Turn lamp on"));
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>("img.render-night")].filter((i) => i.checkVisibility() && !(i.complete && i.naturalWidth)).length)).toBe(0);
  await page.reload();
  await landed(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a folder, a case study, a picture", async ({ page }) => {
  await openDesk(page);
  const { folder, title } = CASE_STUDIES[0];
  await openFolder(page, folder);
  const view = await readPage(page, folder, title);
  const zoom = view.getByRole("button", { name: /^Enlarge: / }).nth(1);
  await zoom.scrollIntoViewIfNeeded();
  await press(zoom);
  await expect(page.locator('[role="dialog"][data-shown="true"]')).toBeVisible();
  await page.keyboard.press("Escape");
  if (!onPhone()) {
    await page.keyboard.press("Escape");
    await expect(view).toHaveCount(0);
  }
  await closeFolder(page, folder);
  await expect(folderButton(page, folder)).toBeFocused();
});

test("a direct link", async ({ page }) => {
  const { slug, folder, title } = CASE_STUDIES[4];
  await openDesk(page, `/work/${slug}`);
  await expect(readingView(page, folder, title).getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached({ timeout: 15_000 });
});

test("the ID card, and the sketchbook", async ({ page }) => {
  await openDesk(page);
  await press(button(page, "Open ID card"));
  await expect(page.getByRole("dialog", { name: /^ID card/ })).toBeVisible();
  await press(button(page, "Close (Esc)"));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  if (onPhone()) return;
  await press(button(page, "Sketchbook"));
  await spotOn(button(page, "Next page"));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("up to the board, a pile, and back", async ({ page }) => {
  await openDesk(page);
  await lookUp(page);
  await press(pile(page, 0));
  await expect(page.getByRole("dialog", { name: /^Notice board, pile 1/ })).toBeVisible();
  await press(button(page, "Close (Esc)"));
  await press(button(page, "Back to my desk"));
  await expect(page.locator('[data-view="desk"]:not([data-film])')).toBeAttached({ timeout: 20_000 });
});

// "Open ID card" once timed out for Playwright's tap in Safari's phone engine (30 Dec). The cause:
// the script before it closed the folder with the Esc key, which hands the keyboard back to the
// folder; the folder then peeks and lies over half the card. A phone has no Esc, and closed with
// its own button the card is free, which this checks with that same tap.
test("a tap on the ID card after a folder", async ({ page }) => {
  test.skip(!onPhone(), "a finger's tap");
  await openDesk(page);
  await openFolder(page, "Projects");
  await closeFolder(page, "Projects");
  await page.getByRole("button", { name: "Open ID card" }).tap();
  await expect(page.getByRole("dialog", { name: /^ID card/ })).toBeVisible();
});
