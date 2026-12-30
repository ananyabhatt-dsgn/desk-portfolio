import { CASE_STUDIES } from "./expected";
import { button, expect, folderButton, folderView, onPhone, openDesk, openFolder, readPage, spotOn, test, theme } from "./helpers";

// Two things the first optimised build broke (30 Dec): clicks were lost while the light faded,
// and a case study snapped shut instead of shrinking back to its preview.

const lamp = (page: import("@playwright/test").Page) => page.locator("main").getByRole("button", { name: /^Turn lamp (on|off)$/ });

for (const wait of [100, 300, 600])
  test(`a folder clicked ${wait}ms after the lamp still opens, in every browser`, async ({ page }) => {
    await openDesk(page);
    const folder = await spotOn(folderButton(page, "Projects"));
    const at = await spotOn(lamp(page));
    await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(1500); // the night's pictures come as the pointer gets there
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(wait);
    await page.mouse.click(folder.x, folder.y, { delay: 60 }); // a real press lasts a moment
    await expect(folderView(page, "Projects")).toBeVisible();
    expect(await theme(page)).toBe("dark");
  });

for (const wait of [40, 200, 600])
  test(`the lamp pressed twice, ${wait}ms apart, ends as it began, in every browser`, async ({ page }) => {
    await openDesk(page);
    const at = await spotOn(lamp(page));
    await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(1500);
    await page.mouse.click(at.x, at.y, { delay: 40 });
    await page.waitForTimeout(wait);
    await page.mouse.click(at.x, at.y, { delay: 40 });
    await page.waitForTimeout(1500);
    expect(await theme(page)).toBe("light");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
  });

test("a case study shrinks back to its preview when it closes", async ({ page }) => {
  test.skip(onPhone(), "on the phone it is read inside the folder");
  const { folder, title } = CASE_STUDIES[0];
  await openDesk(page);
  await openFolder(page, folder);
  const view = await readPage(page, folder, title);
  await page.waitForTimeout(1000); // fully open
  await view.locator("article").evaluate((sheet) => {
    const seen = ((window as unknown as { seen: string[] }).seen = [] as string[]);
    const look = () => {
      if (!sheet.isConnected) return;
      seen.push(getComputedStyle(sheet).clipPath);
      requestAnimationFrame(look);
    };
    look();
  });
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);
  const steps = await page.evaluate(() => new Set((window as unknown as { seen: string[] }).seen).size);
  expect(steps, "sizes seen on the way down").toBeGreaterThan(5);
  await expect(button(page, "Close folder")).toBeVisible();
});
