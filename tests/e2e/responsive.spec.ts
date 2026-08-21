import { expect, test } from "@playwright/test";

const viewports = [
  { label: "mobile-360", width: 360, height: 800 },
  { label: "tablet-768", width: 768, height: 1024 },
  { label: "desktop-1440", width: 1440, height: 900 },
  { label: "low-landscape", width: 844, height: 390 },
] as const;

test.describe("responsive smoke", () => {
  for (const viewport of viewports) {
    test(`${viewport.label} renders without horizontal overflow`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/en");

      await expect(page.getByRole("heading", { level: 1, name: "PESH" })).toBeVisible();
      await expect(page.locator("main")).toBeVisible();

      const horizontalOverflow = await page.locator("html").evaluate(
        (element) => element.scrollWidth - element.clientWidth,
      );
      expect(horizontalOverflow).toBeLessThanOrEqual(1);

      if (viewport.width < 1024) {
        const menuButton = page.locator(
          'button[aria-controls="mobile-navigation"]',
        );
        await expect(menuButton).toBeVisible();
        await menuButton.click();
        await expect(menuButton).toHaveAttribute("aria-expanded", "true");
        await expect(
          page.getByRole("navigation", { name: "Mobile navigation" }),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(menuButton).toHaveAttribute("aria-expanded", "false");
      } else {
        await expect(
          page.getByRole("navigation", { name: "Primary navigation" }),
        ).toBeVisible();
      }

      await page.locator("footer").scrollIntoViewIfNeeded();
      await expect(page.locator("footer")).toBeVisible();
      expect(pageErrors).toEqual([]);
    });
  }

  for (const viewport of [viewports[0], viewports[2]]) {
    test(`${viewport.label} keeps full-bleed routes inside the viewport`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });

      for (const path of [
        "/en/downloads",
        "/en/studio",
        "/en/works/ceramic-wall-study-2026",
      ]) {
        await page.goto(path);
        const horizontalOverflow = await page.locator("html").evaluate(
          (element) => element.scrollWidth - element.clientWidth,
        );
        expect(horizontalOverflow, path).toBeLessThanOrEqual(1);
      }
    });
  }
});
