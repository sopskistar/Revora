import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 320_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: process.env.REVORA_BROWSER_URL ?? "http://127.0.0.1:3000",
    launchOptions: { executablePath: process.env.REVORA_CHROMIUM },
    trace: "retain-on-failure",
  },
});
