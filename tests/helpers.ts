import { test as base, expect, type Locator, type Page } from "@playwright/test";

// Every check also fails if the page logs an error, throws one, or asks for something that isn't
// there. `troubleExpected` turns that off for the checks that break the network on purpose.
export const test = base.extend<{ troubleExpected: boolean; watch: void }>({
  troubleExpected: [false, { option: true }],
  watch: [
    async ({ page, baseURL, browserName, troubleExpected }, use) => {
      // see playwright.config.ts: the other two are told there
      if (browserName === "webkit") await page.route(/fontshare\.com/, (route) => route.fulfill({ contentType: "text/css", body: "" }));
      const trouble: string[] = [];
      const ours = (url: string) => !/^https?:/.test(url) || url.startsWith(baseURL!); // not Fontshare's font server
      page.on("pageerror", (e) => trouble.push(`page error: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && ours(m.location().url) && !/fontshare\.com/.test(m.text()) && trouble.push(`console: ${m.text()}`));
      page.on("response", (r) => r.status() >= 400 && ours(r.url()) && trouble.push(`${r.status()} ${r.url()}`));
      page.on("requestfailed", (r) => {
        const why = r.failure()?.errorText ?? "";
        if (ours(r.url()) && !/abort|cancel/i.test(why)) trouble.push(`failed: ${r.url()} (${why})`); // the browser drops what it no longer needs
      });
      await use();
      if (!troubleExpected) expect(trouble, "errors while the page was used").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const onPhone = () => Boolean(base.info().project.use.isMobile);

// Open the desk and wait until everything has landed and can be reached. firstVisit: let the
// intro play; otherwise it is skipped, as on a second visit.
export async function openDesk(page: Page, path = "/", { firstVisit = false } = {}) {
  if (!firstVisit)
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("desk-settled", "1");
        localStorage.setItem("phone-note-seen", "1");
      } catch {}
    });
  await page.goto(path, { waitUntil: "domcontentloaded" }); // landed() waits for what matters
  await landed(page);
}
export const landed = (page: Page) =>
  page.waitForFunction(() => {
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-settle]")].filter((e) => e.checkVisibility());
    return document.querySelector("[data-view]") && waiting.length === 0;
  });

// A spot where a click really lands on this thing: it is on screen, still, and nothing covers it.
// (Folders are odd shapes that overlap, so their middle is often another folder.)
export async function spotOn(target: Locator, timeout = 10_000) {
  let spot: { x: number; y: number } | null = null;
  let last = "";
  await expect(async () => {
    const got = await target.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hits: { x: number; y: number }[] = [];
      for (let i = 1; i < 24; i++)
        for (let j = 1; j < 24; j++) {
          const x = r.left + (r.width * i) / 24;
          const y = r.top + (r.height * j) / 24;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
          const at = document.elementFromPoint(x, y);
          if (at && (at === el || el.contains(at))) hits.push({ x, y });
        }
      if (!hits.length) return null;
      const cx = hits.reduce((a, h) => a + h.x, 0) / hits.length;
      const cy = hits.reduce((a, h) => a + h.y, 0) / hits.length;
      hits.sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
      return { spot: hits[0], box: [r.left, r.top, r.width, r.height].map(Math.round).join() };
    }, undefined, { timeout: 2000 });
    const still = got !== null && got.box === last;
    last = got?.box ?? "";
    spot = got?.spot ?? null;
    expect(still, "can be reached by a pointer, and is still").toBe(true);
  }).toPass({ timeout, intervals: [50, 100, 100] });
  return spot!;
}

// Click with the mouse, or tap with a finger on the phone
export async function press(target: Locator) {
  const { x, y } = await spotOn(target);
  if (onPhone()) await target.page().touchscreen.tap(x, y);
  else await target.page().mouse.click(x, y);
}

export const button = (page: Page | Locator, name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" });
export const folderButton = (page: Page, name: string) => button(page.locator("main"), name);
export const folderView = (page: Page, name: string) => page.getByRole("dialog", { name: `${name} folder` });
export const theme = (page: Page) => page.locator("html").getAttribute("data-theme");
export const workInAddress = (page: Page) => new URL(page.url()).searchParams.get("work");

export async function openFolder(page: Page, name: string) {
  await press(folderButton(page, name));
  const view = folderView(page, name);
  await expect(view).toBeVisible();
  await spotOn(button(view, "Close folder"));
  return view;
}
export async function closeFolder(page: Page, name: string) {
  await press(button(page, "Close folder"));
  await expect(folderView(page, name)).toHaveCount(0);
}

// The page being read: full screen on a big screen, inside the folder on the phone
export const readingView = (page: Page, folder: string, title: string) => (onPhone() ? folderView(page, folder) : page.getByRole("dialog", { name: title, exact: true }));

export async function choosePage(page: Page, folder: string, title: string) {
  const view = folderView(page, folder);
  if (onPhone()) {
    await press(button(view, new RegExp(`^${folder} index, showing`)));
    await press(view.locator("ol li button", { hasText: title }));
    await expect(button(view, new RegExp(`^${folder} index, showing`))).toHaveAttribute("aria-expanded", "false");
  } else {
    await press(view.locator("ol li button", { hasText: title }));
    await expect(button(view, `Read the case study: ${title}`)).toBeVisible();
  }
}
export async function readPage(page: Page, folder: string, title: string) {
  await choosePage(page, folder, title);
  if (!onPhone()) await press(button(page, `Read the case study: ${title}`));
  const view = readingView(page, folder, title);
  await expect(view.getByRole("heading", { level: 1, name: title, exact: true })).toBeVisible();
  return view;
}

// Up to the board, by film where one plays, until the view has stopped
export async function lookUp(page: Page) {
  await press(button(page, "About me"));
  await atRest(page, "board");
}
export const atRest = (page: Page, view: "desk" | "board") => expect(page.locator(`[data-view="${view}"]:not([data-film])`)).toBeAttached({ timeout: 20_000 });
export const pile = (page: Page, n: number) => page.locator(`[data-cluster-hit="${n}"]`);

// Wait until the page has asked for nothing new for a while
export function quiet(page: Page) {
  let last = Date.now();
  page.on("request", () => (last = Date.now()));
  return () => expect.poll(() => Date.now() - last, { timeout: 30_000, intervals: [200] }).toBeGreaterThan(2000);
}
