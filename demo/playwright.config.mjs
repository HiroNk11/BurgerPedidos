import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./browser",
  workers: 1,
  use: {
    baseURL: process.env.DEMO_URL || "http://127.0.0.1:8094",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 1,
    locale: "es-AR",
  },
  webServer: process.env.DEMO_URL
    ? undefined
    : {
        command: "node scripts/serve.mjs",
        url: "http://127.0.0.1:8094",
        reuseExistingServer: !process.env.CI,
      },
  reporter: "list",
});
