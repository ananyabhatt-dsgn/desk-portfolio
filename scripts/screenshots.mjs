// Takes the step screenshots: desktop and mobile, light and dark.
// Usage: npm run shots -- [name]   (site must be running on port 3000)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const name = process.argv[2] ?? "latest";
const url = process.env.SHOTS_URL ?? "http://localhost:3000";
const sizes = [
  { label: "desktop", width: 1280, height: 800 },
  { label: "mobile", width: 390, height: 844, phone: true }, // a touch phone: no hover
];
const themes = ["light", "dark"];

mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch();
for (const size of sizes) {
  for (const theme of themes) {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
      colorScheme: theme,
      deviceScaleFactor: 2,
      isMobile: !!size.phone,
      hasTouch: !!size.phone,
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500); // let first-load motion finish
    const file = `screenshots/${name}-${size.label}-${theme}.png`;
    await page.screenshot({ path: file });
    console.log(file);
    await page.close();
  }
}
await browser.close();
