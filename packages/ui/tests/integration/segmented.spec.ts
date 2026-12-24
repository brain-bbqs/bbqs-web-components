import { expect, test } from "@playwright/test";
import { openStory } from "./stories.js";

test.describe("segmented control", () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, "components-wired-controls--segmented");
  });

  test("is chosen from by keyboard, passing over a disabled segment", async ({ page }) => {
    const group = page.getByRole("group", { name: "Source" });
    const local = group.getByRole("button", { name: "Load local file" });
    const url = group.getByRole("button", { name: "Load from a URL" });
    const output = page.getByRole("status");
    await expect(local).toHaveAttribute("aria-pressed", "true");
    await expect(url).toHaveAttribute("aria-pressed", "false");

    await local.focus();
    await page.keyboard.press("Tab");
    await expect(url).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(url).toHaveAttribute("aria-pressed", "true");
    await expect(local).toHaveAttribute("aria-pressed", "false");
    await expect(output).toHaveText("Selected url");

    await page.keyboard.press("Shift+Tab");
    await expect(local).toBeFocused();
    await page.keyboard.press("Space");
    await expect(local).toHaveAttribute("aria-pressed", "true");
    await expect(url).toHaveAttribute("aria-pressed", "false");
    await expect(output).toHaveText("Selected local");
  });

  test("ignores a click on a disabled segment", async ({ page }) => {
    const browse = page.getByRole("button", { name: "Browse EMBER" });
    await expect(browse).toBeDisabled();

    // Forced, since Playwright would otherwise wait for the button to become enabled.
    await browse.click({ force: true });
    await expect(browse).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("button", { name: "Load local file" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toBeEmpty();
  });
});
