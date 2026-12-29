import { expect, test } from "@playwright/test";
import { openStory } from "./stories.js";

// The glyphs swap in CSS alone, keyed on both data-theme and the OS preference, so the choice made
// with the toggle has to win under either preference.
for (const colorScheme of ["light", "dark"] as const) {
  test(`theme toggle swaps its glyph with the theme, on a ${colorScheme} OS`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openStory(page, "shell-header--no-sign-in");
    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: "Toggle light/dark mode" });
    const sun = toggle.locator(".theme-toggle-sun");
    const moon = toggle.locator(".theme-toggle-moon");

    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(moon).toBeVisible();
    await expect(sun).toBeHidden();

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(sun).toBeVisible();
    await expect(moon).toBeHidden();

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(moon).toBeVisible();
    await expect(sun).toBeHidden();

    // With no choice made yet, as on a first visit, the OS decides.
    await html.evaluate((root) => root.removeAttribute("data-theme"));
    await expect(colorScheme === "dark" ? sun : moon).toBeVisible();
    await expect(colorScheme === "dark" ? moon : sun).toBeHidden();
  });
}
