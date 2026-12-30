import { defineConfig } from "@playwright/test";

// The site's automatic checks (30 Dec). What they cover and how to run them: PROJECT-MAP.md, Tests.
//
//   npm test                                  builds the site, starts it on port 3100, checks it, stops it
//   BASE_URL=http://localhost:3000 npm test   checks a site that is already running (nothing is built)
//
// The first one rewrites .next, so don't run it while another copy is being served from this folder.
const PORT = 3100;
const running = process.env.BASE_URL;

const desktop = { viewport: { width: 1280, height: 800 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const everyBrowser = { testMatch: /(smoke|on-demand-fixes|lamp-and-close)\.spec\.ts/, grep: /smoke\.spec|in every browser/ };

// The letters come from Fontshare's own server. The checks do without it, so that they never wait
// for, or fail on, someone else's server (Safari's engine: tests/helpers.ts).
const chromium = { browserName: "chromium" as const, launchOptions: { args: ["--host-resolver-rules=MAP *.fontshare.com ~NOTFOUND"] } };
const firefox = { browserName: "firefox" as const, launchOptions: { firefoxUserPrefs: { "network.dns.localDomains": "api.fontshare.com,cdn.fontshare.com" } } };

export default defineConfig({
  testDir: "tests",
  outputDir: "test-results",
  fullyParallel: true,
  workers: 2,
  retries: 0, // a check that only passes the second time is a problem to look at, not to hide
  forbidOnly: true,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: running ?? `http://localhost:${PORT}`,
    colorScheme: "light",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: running
    ? undefined
    : { command: `npm run build && npx next start -p ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: false, timeout: 300_000 },
  projects: [
    { name: "files", testMatch: /(files|routes)\.spec\.ts/ }, // no browser needed
    { name: "desktop", testIgnore: /(files|routes|smoke)\.spec\.ts/, use: { ...chromium, ...desktop } },
    { name: "phone", testIgnore: /(files|routes|smoke)\.spec\.ts/, use: { ...chromium, ...phone } },
    // the main walk only, and the checks named "in every browser"
    { name: "safari-desktop", ...everyBrowser, use: { browserName: "webkit", ...desktop } },
    { name: "safari-phone", ...everyBrowser, use: { browserName: "webkit", ...phone } },
    { name: "firefox-desktop", ...everyBrowser, use: { ...firefox, ...desktop } },
  ],
});
