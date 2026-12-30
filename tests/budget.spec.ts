import type { Browser } from "@playwright/test";
import { atRest, button, expect, folderButton, landed, onPhone, openFolder, pile, press, quiet, spotOn, test } from "./helpers";
import { existsSync } from "node:fs";

// The optimisation of 30 Dec, kept: what is fetched, how much, and when. Sizes and files only,
// never seconds, so a busy computer can't fail these.

type Got = { url: string; bytes: number };

// A real first visit on a sharp screen: nothing kept from before, and the desk left alone until
// it asks for nothing more
async function visit(browser: Browser, baseURL: string, colorScheme: "light" | "dark" = "light") {
  const context = await browser.newContext({
    baseURL,
    colorScheme,
    viewport: onPhone() ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: onPhone() ? 3 : 2,
    isMobile: onPhone(),
    hasTouch: onPhone(),
  });
  const page = await context.newPage();
  const reading: Promise<Got>[] = [];
  page.on("requestfinished", (r) => {
    if (r.url().startsWith(baseURL)) reading.push(r.sizes().then((s) => ({ url: r.url().slice(baseURL.length), bytes: s.responseBodySize })));
  });
  const settled = quiet(page);
  await page.goto("/");
  await landed(page);
  await settled();
  return { page, settled, got: () => Promise.all(reading), close: () => context.close() };
}
const kb = (all: Got[]) => Math.round(all.reduce((a, r) => a + r.bytes, 0) / 1024);
const heaviest = (all: Got[]) => [...all].sort((a, b) => b.bytes - a.bytes).slice(0, 8).map((r) => `${kb([r])} KB ${r.url}`).join("\n");

// Fetched only once someone goes for them
const LATER = /^\/(film|audio|content|data|files|sketchbook)\/|^\/o\/content\/|\/render\/(board|spread|badge-hang|page-folder)|-away/;

for (const light of ["light", "dark"] as const)
  test(`a first visit is small, and only what the desk shows (${light})`, async ({ browser, baseURL }) => {
    const { page, settled, got, close } = await visit(browser, baseURL!, light);
    await page.waitForTimeout(4500); // the lamp's few pictures come once the desk is quiet (Scenes)
    await settled();
    const all = await got();
    // soft: every problem is listed, not just the first
    // 31 Dec: 1.6 MB on a big screen, 1.0 MB on the phone, both lights of the resting desk included. A little room for new work; well over means something is wrong.
    test.info().annotations.push({ type: "first visit", description: `${kb(all)} KB in ${all.length} files` });
    expect.soft(kb(all), heaviest(all)).toBeLessThan(onPhone() ? 1200 : 1750);
    expect.soft(all.length, "files").toBeLessThan(70);
    expect.soft(all.filter((r) => r.bytes > 250 * 1024).map((r) => `${kb([r])} KB ${r.url}`), "one file over 250 KB (the desk itself is 198)").toEqual([]);
    expect.soft(all.filter((r) => LATER.test(r.url)).map((r) => r.url), "fetched before anyone asked").toEqual([]);
    expect.soft(all.filter((r) => /^\/(render|assets)\//.test(r.url)).map((r) => r.url), "full-size originals").toEqual([]);

    // only this light's pictures, and the few that let the lamp answer at once: nothing else "-night" by day; by night, no picture that has a night one
    const other = all.filter(({ url }) => {
      const m = url.match(/^\/o\/((?:render|textures)\/[^.]+)\./);
      if (!m) return false;
      if (light === "light") return m[1].endsWith("-night");
      return !m[1].endsWith("-night") && (m[1].endsWith("-day") || existsSync(`public/${m[1]}-night.webp`));
    });
    const forLamp = (url: string) => /\/render\/(rest(?!-open)|lamp)[^/]*$/.test(url);
    expect.soft(other.filter((r) => !forLamp(r.url)).map((r) => r.url), "pictures for the other light").toEqual([]);
    expect.soft(other.filter((r) => forLamp(r.url)).length, "the other light's resting desk, ready for the lamp").toBeGreaterThan(0);
    expect.soft(other.some((r) => /\/lamp[^/]*$/.test(r.url)), "the lamp itself in the other light").toBe(true);
    if (onPhone()) expect.soft(all.filter((r) => /\/render\//.test(r.url) && !/-phone/.test(r.url)).map((r) => r.url), "the big screen's pictures on a phone").toEqual([]);
    else expect.soft(all.filter((r) => /-phone/.test(r.url)).map((r) => r.url), "the phone's pictures on a big screen").toEqual([]);
    await close();
  });

test("each thing is fetched when someone goes for it, and only that", async ({ browser, baseURL }) => {
  const { page, settled, got, close } = await visit(browser, baseURL!);
  let seen = (await got()).length;
  const since = async () => {
    await settled();
    const all = await got();
    const fresh = all.slice(seen).map((r) => r.url.split("?")[0]);
    seen = all.length;
    return fresh;
  };
  await openFolder(page, "Projects");
  const folder = await since();
  expect(folder).toContain("/data/folders/projects");
  expect(folder.filter((u) => u.startsWith("/data/folders/") && !u.endsWith("projects")), "another folder's words").toEqual([]);
  expect(folder.filter((u) => u.startsWith("/data/pages/")), "only the page on top").toEqual(["/data/pages/clinic-queue"]);
  expect(folder.filter((u) => /\/film\/|board/.test(u))).toEqual([]);

  await page.keyboard.press("Escape");
  await spotOn(button(page, "About me"));
  await since();
  await press(button(page, "About me"));
  await atRest(page, "board");
  await spotOn(pile(page, 0));
  const board = await since();
  const p = onPhone() ? "-phone" : "";
  expect([...new Set(board.filter((u) => u.startsWith("/film/")))].sort()).toEqual([`/film/look-down${p}.mp4`, `/film/look-up${p}.mp4`]);
  expect(board.filter((u) => u.includes("/render/board")).length).toBeGreaterThan(3);
  expect(board.filter((u) => /\/render\/.*-night/.test(u)), "night pictures by day").toEqual([]);
  expect(board.filter((u) => /^\/content\/.*\.(mp4|webp)$/.test(u)), "clips and full-size photos wait for the pile").toEqual([]);
  await close();
});

test("a second visit fetches no picture again", async ({ page }) => {
  await page.goto("/");
  await landed(page);
  await expect(page.locator("[data-cue]")).toHaveCount(1);
  await expect(page.locator("[data-cue]")).toHaveCount(0);
  const again: string[] = [];
  const settled = quiet(page);
  await page.goto("about:blank"); // away, then back by a fresh load
  page.on("response", async (r) => {
    if (/\/(o|render|textures)\//.test(r.url())) {
      const s = await r.request().sizes().catch(() => null);
      if (s && s.responseBodySize > 0) again.push(r.url());
    }
  });
  await page.goto("/");
  await landed(page);
  await settled();
  // the desk at rest may be new (the first visit starts from the bare desk), nothing else
  expect(again.filter((u) => !/\/render\/rest/.test(u))).toEqual([]);
  await spotOn(folderButton(page, "Projects"));
});
