import { defineConfig, devices } from "@playwright/test";
import { existsSync } from "node:fs";

// Some sandboxed dev environments pre-install a Chromium build that doesn't
// match whatever version this pinned @playwright/test expects, under a fixed
// path outside Playwright's own managed-browser cache. Use it ONLY when it's
// actually present (that sandbox); everywhere else -- CI included -- fall
// back to Playwright's normal managed browser (installed via
// `npx playwright install`), since a hardcoded path from one environment
// won't exist on any other machine.
const sandboxChromiumPath = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
const executablePath = existsSync(sandboxChromiumPath) ? sandboxChromiumPath : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
      },
    },
  ],
});
