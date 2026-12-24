import { defineConfig } from "@playwright/test";
import { createPlaywrightConfig } from "@brain-bbqs/config/playwright";

// Its own port, so a run never reuses an app's preview (4173) or a Storybook under development (6006).
const PORT = 4809;

// The specs drive the stories in the built Storybook, so there is no second fixture app to keep up.
export default defineConfig(
  createPlaywrightConfig({
    rootDir: new URL(".", import.meta.url),
    testDir: "tests/integration",
    port: PORT,
    webServerCommand:
      "npm run build-storybook -- --output-dir storybook-static && " +
      `npx vite preview --outDir storybook-static --port ${PORT} --strictPort`,
  }),
);
