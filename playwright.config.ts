import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 260_000,
  use: {
    baseURL: "http://127.0.0.1:3200",
    ...devices["Desktop Chrome"],
    viewport: { width: 1024, height: 768 },
    permissions: ["microphone"],
    launchOptions: { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] },
  },
  webServer: { command: "npm run dev", url: "http://127.0.0.1:3200", reuseExistingServer: true, timeout: 120_000 },
});
