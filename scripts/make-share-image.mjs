// Makes the share preview (16 Nov, Ananya: a screenshot of the desk): the picture shown
// when the site's link is posted on LinkedIn, WhatsApp, X and the like. 1200 × 630, the
// size those sites expect, taken from the running site in the light theme.
// Usage: start the site (http://localhost:3000), then npm run make:share
import { chromium } from "playwright";
import { copyFileSync } from "node:fs";

const out = new URL("../app/opengraph-image.png", import.meta.url).pathname;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light" });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(4000); // the desk settles and the first-visit cue finishes
await page.screenshot({ path: out });
copyFileSync(out, out.replace("opengraph-image", "twitter-image"));
console.log("app/opengraph-image.png, app/twitter-image.png");
await browser.close();
