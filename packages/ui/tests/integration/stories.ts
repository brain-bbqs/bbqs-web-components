import { expect, type Page } from "@playwright/test";

/** Opens one story on its own, as Chromatic does, and waits until it is drawn. */
export async function openStory(page: Page, id: string): Promise<void> {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  // Attached rather than visible: a story may draw something the viewport's width hides.
  await expect(page.locator("#storybook-root > *").first()).toBeAttached();
}
