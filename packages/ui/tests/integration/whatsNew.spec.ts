import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectNoHorizontalOverflow, forEachViewport } from "@brain-bbqs/test-utils/playwright";
import { openStory } from "./stories.js";

interface WhatsNewPage {
  link: Locator;
  dialog: Locator;
}

/** Opens the modal from its footer link, rather than through a story whose play function does it, so
 * nothing here races that function. */
async function openWhatsNew(page: Page): Promise<WhatsNewPage> {
  await openStory(page, "shell-what-s-new--footer-link");
  const link = page.getByRole("button", { name: "What's New" });
  const dialog = page.getByRole("dialog", { name: "What's New" });
  await expect(dialog).toBeHidden();
  await link.click();
  await expect(dialog).toBeVisible();
  return { link, dialog };
}

test.describe("What's New", () => {
  test("takes the focus when it opens, and gives it back to the link on Escape", async ({ page }) => {
    const { link, dialog } = await openWhatsNew(page);
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("closes from its close button", async ({ page }) => {
    const { dialog } = await openWhatsNew(page);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });

  test("closes on a click on the backdrop, not on one inside it", async ({ page }) => {
    const { dialog } = await openWhatsNew(page);
    await dialog.getByRole("heading", { name: "What's New" }).click();
    await expect(dialog).toBeVisible();

    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });

  test("shows every version on Show more, which then goes away", async ({ page }) => {
    const { dialog } = await openWhatsNew(page);
    const versions = dialog.locator(".changelog-version");
    const showMore = dialog.getByRole("button", { name: "Show more" });
    await expect(versions).toHaveCount(3);

    await showMore.click();
    await expect(versions).toHaveCount(5);
    await expect(showMore).toBeHidden();
  });

  forEachViewport(test, "does not scroll the page sideways while open", async ({ page }) => {
    await openWhatsNew(page);
    await expectNoHorizontalOverflow(page);
  });
});
