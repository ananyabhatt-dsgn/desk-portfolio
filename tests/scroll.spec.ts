import { CASE_STUDIES } from "./expected";
import { expect, onPhone, openDesk, readingView, test } from "./helpers";
import type { Page } from "@playwright/test";

// Scrolling a case study as fast as a hand can: no picture on screen is ever an empty box. Each
// is either in, or holding its place with its blurred stand-in.

async function openPage(page: Page, c: (typeof CASE_STUDIES)[number]) {
  await openDesk(page, `/?work=${c.slug}`);
  const view = readingView(page, c.folder, c.title);
  await expect(view.getByRole("button", { name: /^Enlarge: / }).first()).toBeAttached({ timeout: 15_000 });
  await view.evaluate((v) => {
    let el: Element | null = v.querySelector("figure");
    while (el && !/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    el!.setAttribute("data-test-scroller", "");
  });
  if (!onPhone()) await expect(page.locator("[data-settled]"), "the sheet has finished growing").toBeAttached();
  return view;
}

// Scrolls to the end one screen at a time, looking at every frame
const race = (page: Page) =>
  page.evaluate(async () => {
    const s = document.querySelector<HTMLElement>("[data-test-scroller]")!;
    const frame = () => new Promise(requestAnimationFrame);
    const blank = new Set<string>();
    let steps = 0;
    for (let y = 0; ; y += innerHeight * 0.8) {
      s.scrollTo({ top: y, behavior: "instant" });
      await frame();
      await frame();
      steps++;
      for (const i of s.querySelectorAll("img")) {
        const r = i.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const held = getComputedStyle(i).backgroundImage.startsWith("url(") && r.height > 20;
        if (!(i.complete && i.naturalWidth) && !held) blank.add(i.getAttribute("src")!);
      }
      if (y > s.scrollHeight - innerHeight) break;
    }
    return { blank: [...blank], steps };
  });

for (const c of CASE_STUDIES)
  test(`${c.slug}: a fast scroll meets no blank picture`, async ({ page }) => {
    await openPage(page, c);
    const { blank, steps } = await race(page);
    expect(steps).toBeGreaterThan(3);
    expect(blank).toEqual([]);
    // and going back up slowly enough to look, every picture on the page has come
    const images = page.locator("[data-test-scroller] figure img");
    await expect.poll(() => images.evaluateAll((all) => all.filter((i) => !(i as HTMLImageElement).complete || !(i as HTMLImageElement).naturalWidth).map((i) => i.getAttribute("src"))), { timeout: 20_000 }).toEqual([]);
  });

test("on a line so slow that no picture comes, the stand-ins hold every place", async ({ page }) => {
  let held = 0;
  await page.route(/\/(o\/)?content\/projects\/.*\.(avif|webp)/, () => void held++); // never answered
  await openPage(page, CASE_STUDIES[1]);
  const { blank } = await race(page);
  expect(blank).toEqual([]);
  expect(held, "pictures really were held back").toBeGreaterThan(5);
});

test("pictures are fetched before they are reached", async ({ page }) => {
  await openPage(page, CASE_STUDIES[0]);
  // without any scrolling, everything within three screens is in
  await expect
    .poll(() =>
      page.locator("[data-test-scroller] figure img").evaluateAll((all) => {
        const near = all.filter((i) => i.getBoundingClientRect().top < innerHeight * 3.5) as HTMLImageElement[];
        return near.length > 1 && near.every((i) => i.complete && i.naturalWidth > 0);
      }),
    )
    .toBe(true);
});

test("the pictures are really painted", async ({ page }) => {
  // Parts of a tall page once went missing though every picture was in (30 Dec), so this one
  // looks at the screen itself: a picture's place must not be one flat colour.
  await openPage(page, CASE_STUDIES[0]);
  await race(page);
  const images = page.locator("[data-test-scroller] figure img");
  const total = await images.count();
  for (const k of [0, Math.floor(total / 2), total - 1]) {
    const im = images.nth(k);
    await im.evaluate((i) => i.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => im.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    await expect.poll(async () => colours(page, await im.screenshot()), { message: `picture ${k + 1} of ${total}` }).toBeGreaterThan(20);
  }
});

// How many different colours a screenshot holds, on a coarse grid
const colours = (page: Page, png: Buffer) =>
  page.evaluate(async (data) => {
    const i = new Image();
    i.src = `data:image/png;base64,${data}`;
    await i.decode();
    const c = new OffscreenCanvas(i.width, i.height).getContext("2d")!;
    c.drawImage(i, 0, 0);
    const d = c.getImageData(0, 0, i.width, i.height).data;
    const seen = new Set<number>();
    for (let k = 0; k < d.length; k += 4 * 7) seen.add(((d[k] >> 3) << 10) | ((d[k + 1] >> 3) << 5) | (d[k + 2] >> 3));
    return seen.size;
  }, png.toString("base64"));
