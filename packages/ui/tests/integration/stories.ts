import { expect, type Page } from "@playwright/test";
import { PLAY_FUNCTION_THREW_EXCEPTION, STORY_FINISHED } from "storybook/internal/core-events";

declare global {
  interface Window {
    /** Where Storybook's preview reports how a story is getting on. */
    __STORYBOOK_ADDONS_CHANNEL__?: { last(event: string): unknown };
  }
}

/** Opens one story on its own, as the visual snapshots do, and waits until it is drawn and its play
 * function, if it has one, is done. */
export async function openStory(page: Page, id: string): Promise<void> {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  // Attached rather than visible: a story may draw something the viewport's width hides.
  await expect(page.locator("#storybook-root > *").first()).toBeAttached();
  await page.waitForFunction((event) => window.__STORYBOOK_ADDONS_CHANNEL__?.last(event), STORY_FINISHED);
  // Storybook only logs what a play function throws, and leaves the story as first drawn.
  const thrown = await page.evaluate(
    (event) => window.__STORYBOOK_ADDONS_CHANNEL__?.last(event),
    PLAY_FUNCTION_THREW_EXCEPTION,
  );
  expect(thrown, `The play function of ${id} threw`).toBeUndefined();
}
