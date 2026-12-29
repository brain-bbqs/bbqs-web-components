import { expect, test, type JSHandle, type Page } from "@playwright/test";
import { openStory } from "./stories.js";

/** A DataTransfer holding one file, made in the page since only a page can make one. */
async function transferOf(page: Page, name: string): Promise<JSHandle<DataTransfer>> {
  return page.evaluateHandle((fileName) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["frames"], fileName, { type: "video/mp4" }));
    return transfer;
  }, name);
}

test.describe("dropzone", () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, "components-wired-controls--dropzone");
  });

  for (const { target, selector } of [
    { target: "the zone", selector: ".dz-icon" },
    { target: "its browse button", selector: ".dz-browse" },
  ]) {
    test(`a click on ${target} asks for one file picker and reports the pick`, async ({ page }) => {
      // Counted at the input, since Chromium itself drops a second picker asked for by the same click.
      const requests = await page.locator("input[type=file]").evaluateHandle((input) => {
        const seen: Event[] = [];
        input.addEventListener("click", (event) => seen.push(event));
        return seen;
      });

      const picker = page.waitForEvent("filechooser");
      await page.locator(selector).click();
      await (await picker).setFiles({ name: "clip.mp4", mimeType: "video/mp4", buffer: Buffer.from("frames") });
      await expect(page.getByRole("status")).toHaveText("Picked clip.mp4");
      expect(await requests.evaluate((seen) => seen.length)).toBe(1);
    });
  }

  test("is highlighted while a file is over it, and reports the drop", async ({ page }) => {
    const zone = page.locator(".dropzone");
    const dataTransfer = await transferOf(page, "clip.mp4");

    await zone.dispatchEvent("dragover", { dataTransfer });
    await expect(zone).toContainClass("dragover");

    await zone.dispatchEvent("drop", { dataTransfer });
    await expect(zone).not.toContainClass("dragover");
    await expect(page.getByRole("status")).toHaveText("Dropped clip.mp4");
  });
});
