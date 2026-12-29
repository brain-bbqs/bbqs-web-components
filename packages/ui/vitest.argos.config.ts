import { fileURLToPath } from "node:url";
import { argosVitestPlugin } from "@argos-ci/storybook/vitest-plugin";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

// Opens every story in Chromium and takes a screenshot of it for Argos. Kept apart from
// vitest.config.ts so the unit tests need no browser.
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [
    storybookTest({ configDir: fileURLToPath(new URL("storybook", import.meta.url)) }),
    argosVitestPlugin({ uploadToArgos: !!process.env.CI, buildName: "storybook", root: "screenshots/storybook" }),
  ],
  test: {
    name: "storybook",
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: {
          // Argos's recommended flags: plain grayscale antialiasing and no hinting, so that text
          // comes out the same on every run.
          args: ["--disable-lcd-text", "--font-render-hinting=none"],
          // Reuses a pre-installed browser, as the shared Playwright config does.
          ...(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {}),
        },
      }),
      instances: [{ browser: "chromium" }],
    },
  },
});
