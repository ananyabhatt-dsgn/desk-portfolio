import { chromium } from "playwright";
const out = "screenshots/bru";
const b = await chromium.launch();
for (const theme of ["light", "dark"]) for (const [w, h, tag] of [[1280, 800, "d"], [390, 844, "m"]]) {
  for (const [folder, pick] of [["Projects", 0], ["Projects", 2], ["Explorations", 1]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: theme });
    await p.goto("http://localhost:3000", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
    await p.$eval(`[aria-label="${folder}"]`, (e) => e.click()); await p.waitForTimeout(1600);
    if (tag === "d") {
      const items = await p.$$('[class*=indexItem]'); await items[pick].evaluate((e) => e.click()); await p.waitForTimeout(900);
      await p.mouse.move(900, 500); await p.mouse.wheel(0, 600); await p.waitForTimeout(700);
    } else {
      for (let k = 0; k < pick; k++) { const n = await p.$('[aria-label="Next case study"]'); if (n) { await n.evaluate((e) => e.click()); await p.waitForTimeout(700); } }
    }
    await p.screenshot({ path: `${out}/pv-${tag}-${theme}-${folder}-${pick}.png` });
    await p.close();
  }
}
await b.close();
