import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  timeout: 100000,
  expect: { timeout: 8500 },
  workers: 3,
  use: {
    baseURL: process.env.SITE || "http://127.0.0.1:4173/",
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  projects: ["chromium", "firefox", "webkit"].map((name) => ({
    name,
    use: { browserName: name as "chromium" | "firefox" | "webkit" },
  })),
});
