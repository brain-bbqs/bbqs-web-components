import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, forEachViewport } from "@brain-bbqs/test-utils/playwright";
import { openStory } from "./stories.js";

interface StoryIndex {
  entries: Record<string, { id: string; type: string }>;
}

// Every story is found through the Storybook's own index, so a new one is covered as it is added.
// The index is read inside the test because listing the tests (`--list`, an editor) starts no server.
forEachViewport(test, "No story scrolls sideways", async ({ page }) => {
  // One page load per story adds up.
  test.slow();
  const response = await page.request.get("/index.json");
  const { entries } = (await response.json()) as StoryIndex;
  const ids = Object.values(entries)
    .filter((entry) => entry.type === "story")
    .map((entry) => entry.id);
  expect(ids).not.toEqual([]);

  for (const id of ids) {
    await test.step(id, async () => {
      await openStory(page, id);
      // A mark sized by its height has no width until it is decoded.
      await page.waitForFunction(() => Array.from(document.images).every((image) => image.complete));
      await expectNoHorizontalOverflow(page);
    });
  }
});
