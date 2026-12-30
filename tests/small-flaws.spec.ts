import { button, expect, lookUp, onPhone, openDesk, openFolder, pile, press, readPage, test } from "./helpers";

// Four small flaws Ananya asked to have fixed before V2 (31 Dec)

test("enlarged pictures keep their shape and fit the screen", async ({ page }) => {
  await openDesk(page);
  await openFolder(page, "Projects");
  const view = await readPage(page, "Projects", "Mool Pachaan");
  const all = view.getByRole("button", { name: /^Enlarge: / });
  await expect(all.first()).toBeAttached();
  for (let i = 0; i < (await all.count()); i++) {
    await all.nth(i).evaluate((b: HTMLElement) => b.click());
    const box = page.locator("[data-phones][data-shown]");
    await expect(box).toBeVisible();
    const pictures = await box.locator("img").evaluateAll(async (imgs) => {
      await Promise.all(imgs.map((im) => (im as HTMLImageElement).decode()));
      return imgs.map((im) => {
        const r = im.getBoundingClientRect();
        const n = im as HTMLImageElement;
        return { stretch: r.width / r.height / (n.naturalWidth / n.naturalHeight), wide: r.width, right: r.right };
      });
    });
    for (const p of pictures) {
      expect(Math.abs(p.stretch - 1), `picture ${i}: stretched`).toBeLessThan(0.02);
      expect(p.wide, `picture ${i}: wider than the screen`).toBeLessThanOrEqual(page.viewportSize()!.width);
      if (!onPhone()) expect(p.right, `picture ${i}: off the right edge`).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
  }
});

test("the Resume title stands clear of the buttons", async ({ page }) => {
  test.skip(!onPhone(), "the phone's top bar");
  await openDesk(page);
  const view = await openFolder(page, "Resume");
  const [close, name, music] = await Promise.all([button(view, "Close folder"), view.getByRole("heading", { name: "Resume", exact: true }), button(view, /^Music/)].map((l) => l.boundingBox()));
  expect(name!.x).toBeGreaterThanOrEqual(close!.x + close!.width);
  expect(name!.x + name!.width).toBeLessThanOrEqual(music!.x);
});

test("the arrow stays inside the board's next button after a tap", async ({ page }) => {
  test.skip(!onPhone(), "touch screens show the word and the arrow together");
  await openDesk(page);
  await lookUp(page);
  await press(pile(page, 1));
  const next = button(page, "Next pile on the board");
  await press(next);
  await page.waitForTimeout(700);
  const [b, a] = [await next.boundingBox(), await next.locator("svg").boundingBox()];
  expect(a!.x + a!.width).toBeLessThanOrEqual(b!.x + b!.width);
  expect(a!.x).toBeGreaterThan(b!.x + b!.width / 2);
});
