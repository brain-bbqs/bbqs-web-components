import { expect, test } from "@playwright/test";
import { openStory } from "./stories.js";

test.describe("account menu", () => {
  test.beforeEach(async ({ page }) => {
    await openStory(page, "shell-header--signed-in-light");
    await expect(page.locator(".oauth-popover")).toBeHidden();
  });

  test("shows while the pointer is over the avatar or the popover", async ({ page }) => {
    const popover = page.locator(".oauth-popover");

    await page.locator(".oauth-avatar").hover();
    await expect(popover).toBeVisible();
    await expect(popover).toContainText("You are logged in as ada-lovelace.");

    await popover.getByText("Sign out").hover();
    await expect(popover).toBeVisible();

    await page.getByRole("heading", { name: "Companion App" }).hover();
    await expect(popover).toBeHidden();
  });

  test("opens by keyboard, with the sign-out button the next stop", async ({ page }) => {
    const toggle = page.getByRole("button", { name: "Toggle light/dark mode" });
    const popover = page.locator(".oauth-popover");

    await toggle.focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(".oauth-avatar")).toBeFocused();
    await expect(popover).toBeVisible();

    await page.keyboard.press("Tab");
    await expect(popover.getByRole("menuitem", { name: "Sign out" })).toBeFocused();
    await expect(popover).toBeVisible();

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(toggle).toBeFocused();
    await expect(popover).toBeHidden();
  });
});
