import { chromium } from "playwright";
const out = "screenshots/15dec";
const b = await chromium.launch();
const errs = [];
for (const dark of [false, true]) {
  const sfx = dark ? "-dark" : "";
  let p = await b.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: dark ? "dark" : "light" });
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
  await p.goto("http://localhost:3000", { waitUntil: "networkidle" }); await p.waitForTimeout(2000);
  await p.$eval('[aria-label="Projects"]', (e) => e.click()); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/index-projects${sfx}.png` });
  if (!dark) {
    await p.goto("http://localhost:3000", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
    await p.$eval('[aria-label="Explorations"]', (e) => e.click()); await p.waitForTimeout(1800);
    await p.screenshot({ path: `${out}/index-explorations.png` });
  }
  await p.close();
  p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: dark ? "dark" : "light" });
  await p.goto("http://localhost:3000", { waitUntil: "networkidle" }); await p.waitForTimeout(2000);
  await p.$eval('[aria-label="Projects"]', (e) => e.click()); await p.waitForTimeout(1800);
  await p.$eval('[aria-label^="Projects index"]', (e) => e.click()); await p.waitForTimeout(600);
  await p.screenshot({ path: `${out}/index-phone${sfx}.png` });
  await p.close();
}
console.log(errs.join("\n") || "no errors");
await b.close();
