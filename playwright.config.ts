import { defineConfig } from "@playwright/test";
const webkit = process.env.TOUR_BROWSER === "webkit";
export default defineConfig({
  testDir: "tests",
  workers: 1,
  retries: 0,
  timeout: 120000,
  expect: { timeout: 25000 },
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3100",
    viewport: { width: 1366, height: 820 },
    browserName: webkit ? "webkit" : "chromium",
    launchOptions: webkit
      ? {}
      : {
          channel: "chromium",
          args: ["--enable-unsafe-swiftshader"],
        },
    screenshot: "only-on-failure",
  },
});
